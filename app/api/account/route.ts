import {env} from "cloudflare:workers";
import {createHash,randomBytes,scryptSync,timingSafeEqual} from "node:crypto";
import {applyChanges,validChanges} from "@/lib/profile-sync.mjs";

const sessionName="__Host-atlas";
const lifetime=30*86400;
const maxBytes=1_800_000;
const digest=(s:string)=>createHash("sha256").update(s).digest("hex");
const random=()=>randomBytes(32).toString("hex");
const derive=(password:string,salt:string)=>scryptSync(password,salt,32,{N:32768,r:8,p:3,maxmem:48*1024*1024});
function reply(data:unknown,status=200,token?:string){
  const headers=new Headers({"Cache-Control":"private, no-store","Vary":"Cookie"});
  if(token!==undefined)headers.set("Set-Cookie",sessionName+"="+token+"; HttpOnly; Secure; Path=/; SameSite=Strict; Max-Age="+(token?lifetime:0));
  return Response.json(data,{status,headers});
}
const error=(message:string,status=400)=>reply({error:message},status);

async function read(request:Request){
  const reader=request.body?.getReader();
  if(!reader)return null;
  const decoder=new TextDecoder();
  let size=0,body="";
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    size+=value.byteLength;
    if(size>maxBytes){await reader.cancel();return null;}
    body+=decoder.decode(value,{stream:true});
  }
  try{return JSON.parse(body+decoder.decode())}catch{return null}
}

type Profile={id:string,username:string,revision:number,history:string};
const account=(p:Profile)=>({id:p.id,username:p.username,revision:p.revision,answers:JSON.parse(p.history)});

async function allowed(db:D1Database,bucket:string,max:number){
  const now=Date.now();
  const row=await db.prepare(`INSERT INTO atlas_limits (key,attempts,expires) VALUES (?,1,?)
    ON CONFLICT(key) DO UPDATE SET
    attempts=CASE WHEN expires<=? THEN 1 ELSE attempts+1 END,
    expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END
    RETURNING attempts`).bind(digest(bucket),now+600000,now,now).first<{attempts:number}>();
  return !!row&&row.attempts<=max;
}

export async function POST(request:Request){
  const db=env.DB;
  if(!db)return error("Sync is unavailable right now.",503);
  const origin=request.headers.get("origin");
  // Requests use JSON and a non-simple header. No cross-origin preflights.
  if(request.headers.get("x-atlas")!=="1"||
    !request.headers.get("content-type")?.startsWith("application/json")||
    (origin&&origin!==new URL(request.url).origin)||
    request.headers.get("sec-fetch-site")==="cross-site")return error("Open Weekend Atlas to sign in.",403);
  const data=await read(request);
  if(!data||typeof data.action!=="string")return error("Invalid sync request.");
  const {action}=data;
  const token=request.headers.get("cookie")?.match(/(?:^|;\s*)__Host-atlas=([0-9a-f]{64})(?:;|$)/)?.[1];
  const key=token?digest(token):"";
  try{
    if(action==="register"||action==="login"){
      const username=typeof data.username==="string"?data.username.trim().toLowerCase():"";
      const password=data.password;
      if(!/^[a-z0-9_-]{3,32}$/.test(username))return error("Use 3–32 letters, numbers, underscores or hyphens.");
      if(typeof password!=="string"||password.length<10||password.length>128)return error("Use a password with 10–128 characters.");
      const ip=request.headers.get("cf-connecting-ip");
      if((ip&&!await allowed(db,"network:"+ip,40))||!await allowed(db,"user:"+username,10))
        return error("Too many attempts. Try again in 10 minutes.",429);
      const newToken=random(),now=Date.now();
      let profile:Profile;
      if(action==="register"){
        const salt=random(), hash=derive(password,salt).toString("hex");
        const id=crypto.randomUUID();
        const created=await db.prepare("INSERT INTO atlas_profiles(id,username,password) VALUES(?,?,?) ON CONFLICT(username) DO NOTHING RETURNING id,username,revision,history")
          .bind(id,username,"s1:"+salt+":"+hash).first<Profile>();
        if(!created)return error("That username is taken. Try another or sign in.",409);
        profile=created;
      }else{
        const row=await db.prepare("SELECT id,username,password,revision,history FROM atlas_profiles WHERE username=?")
          .bind(username).first<Profile&{password:string}>();
        const [,salt,hash]=row?.password.split(":")??["s1",random(),random()];
        const valid=timingSafeEqual(derive(password,salt),Buffer.from(hash,"hex"));
        if(!valid||!row)return error("Username or password incorrect.",401);
        profile=row;
      }
      await db.batch([
        db.prepare("DELETE FROM atlas_sessions WHERE digest=? OR expires<=?").bind(key,now),
        db.prepare("DELETE FROM atlas_limits WHERE expires<=? OR key=?").bind(now,digest("user:"+username)),
        db.prepare("INSERT INTO atlas_sessions (digest,owner,expires) VALUES(?,?,?)").bind(digest(newToken),profile.id,now+lifetime*1000)
      ]);
      return reply({id:profile.id},200,newToken);
    }
    if(action==="logout"){
      if(key)await db.prepare("DELETE FROM atlas_sessions WHERE digest=?").bind(key).run();
      return reply({ok:true},200,"");
    }
    if(!key)return action==="load"?reply(null):error("Sign in again.",401);
    const session=await db.prepare(`SELECT p.id,p.username,p.revision FROM atlas_profiles p
      JOIN atlas_sessions s ON s.owner=p.id WHERE s.digest=? AND s.expires>?`)
      .bind(key,Date.now()).first<Pick<Profile,"id"|"username"|"revision">>();
    if(!session)return action==="load"?reply(null):error("Sign in again.",401);
    if(action==="load"&&session.id===data.id&&session.revision===data.revision)return reply({unchanged:true});
    if(action!=="load"&&data.id!==session.id)return error("Your account changed. Sign in again.",401);
    if(action==="delete"){
      if(typeof data.password!=="string"||data.password.length>128)return error("Enter your password.");
      if(!await allowed(db,"delete:"+session.id,8))return error("Try again in 10 minutes.",429);
      const stored=await db.prepare("SELECT password FROM atlas_profiles WHERE id=?").bind(session.id).first<string>("password");
      if(!stored)return error("Sign in again.",401);
      const [,salt,hash]=stored.split(":");
      if(!timingSafeEqual(derive(data.password,salt),Buffer.from(hash,"hex")))return error("Incorrect password.");
      await db.prepare("DELETE FROM atlas_profiles WHERE id=?").bind(session.id).run();
      return reply({ok:true},200,"");
    }
    if(action!=="load"&&(action!=="sync"||!validChanges(data.changes)))return error("Invalid training data.");
    // Rebase only the submitted edits if another device saves concurrently.
    for(let i=0;i<4;i++){
      const profile=await db.prepare("SELECT id,username,history,revision FROM atlas_profiles WHERE id=?").bind(session.id).first<Profile>();
      if(!profile)return error("Sign in again.",401);
      if(action==="load")return reply(account(profile));
      const answers=applyChanges(JSON.parse(profile.history),data.changes);
      const history=JSON.stringify(answers);
      if(answers.length>1000||new TextEncoder().encode(history).length>maxBytes)return error("This profile would exceed the training limit.",413);
      const changed=await db.prepare(`UPDATE atlas_profiles SET history=?,revision=revision+1
        WHERE id=? AND revision=? AND EXISTS(SELECT 1 FROM atlas_sessions WHERE digest=? AND owner=? AND expires>?)`)
        .bind(history,profile.id,profile.revision,key,session.id,Date.now()).run();
      if(changed.meta.changes){
        if(profile.revision===data.revision)return reply({revision:profile.revision+1});
        return reply({...account({...profile,history,revision:profile.revision+1}),merged:true});
      }
    }
    return error("Another device is saving. Please retry.",409);
  }catch{
    return error("Couldn't reach your saved profile. Please retry.",503);
  }
}
