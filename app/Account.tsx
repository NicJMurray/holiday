"use client";
import {useEffect,useRef,useState} from "react";
import {CloudCheck,CloudOff,Eye,EyeOff,RefreshCw,UserRound,X} from "lucide-react";
import {applyChanges,validChanges} from "@/lib/profile-sync.mjs";

type Answer={question:any,choice:"a"|"b"|"tie"|"neither"|"skip"};
type Profile={id:string,username:string,revision:number,answers:Answer[]};
type Edit={type:"add",rows:Answer[]}|{type:"undo",id:string,choice:string}|{type:"reset",ids:string[]};
type Status="Checking"|"Saved locally"|"Session only"|"Saving"|"Synced"|"Retry sync"|"Sign in again";
const guestKey="weekend-atlas.browser.v1";
const pendingKey=(id:string)=>"atlas.unsent."+id;
const signalKey="atlas.account-change";
const offline="Couldn’t reach Weekend Atlas. Check your connection and try again.";
async function api(action:string,body:Record<string,unknown>={}){
  const res=await fetch("/api/account",{
    method:"POST",credentials:"same-origin",cache:"no-store",
    headers:{"Content-Type":"application/json","X-Atlas":"1"},
    body:JSON.stringify({action,...body}),signal:AbortSignal.timeout(12000)
  }).catch(()=>{throw new Error(offline)});
  const result:any=await res.json().catch(()=>{throw new Error(offline)});
  if(!res.ok)throw Object.assign(new Error(result?.error||offline),{status:res.status});
  return result;
}
function signal(){
  try{localStorage.setItem(signalKey,crypto.randomUUID())}catch{}
}
function readPending(id:string):Edit[]{
  try{
    const edits=JSON.parse(sessionStorage.getItem(pendingKey(id))||"[]");
    if(validChanges(edits))return edits;
  }catch{}
  return [];
}
function persist(id:string,edits:Edit[]){
  try{
    if(edits.length)sessionStorage.setItem(pendingKey(id),JSON.stringify(edits));
    else sessionStorage.removeItem(pendingKey(id));
  }catch{}
}

export function useTraining(notify:(text:string)=>void){
  const [ready,setReady]=useState(false),[answers,setAnswers]=useState<Answer[]>([]);
  const [user,setUser]=useState<Pick<Profile,"id"|"username">|null>(null);
  const [guestCount,setGuestCount]=useState(0),[status,setStatus]=useState<Status>("Checking");
  const [syncError,setSyncError]=useState("");
  const guest=useRef<Answer[]>([]),disk=useRef(true);
  const current=useRef<Profile|null>(null),pending=useRef<Edit[]>([]);
  const serial=useRef(0),busy=useRef(false),sending=useRef(false);
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  function loadGuest(){
    try{
      const data=JSON.parse(localStorage.getItem(guestKey)||'{"answers":[]}');
      if(!Array.isArray(data.answers)||!data.answers.every((r:Answer)=>r?.question?.a?.destination&&["a","b","tie","neither","skip"].includes(r.choice)))throw new Error();
      guest.current=data.answers.slice(0,1000);
    }catch{disk.current=false}
    setGuestCount(guest.current.length);
    if(!current.current)setAnswers(guest.current);
  }
  function saveGuest(rows:Answer[]){
    guest.current=rows;
    setGuestCount(rows.length);
    try{
      if(rows.length)localStorage.setItem(guestKey,JSON.stringify({answers:rows}));
      else localStorage.removeItem(guestKey);
      disk.current=true;
    }catch{disk.current=false;notify("Browser storage unavailable. Guest answers will only last this session.")}
    if(!current.current){setStatus(disk.current?"Saved locally":"Session only");setAnswers(rows)}
  }
  function activate(profile:Profile|null){
    serial.current++;
    current.current=profile;
    pending.current=profile?readPending(profile.id):[];
    setUser(profile?{id:profile.id,username:profile.username}:null);
    setSyncError("");
    setAnswers(profile?applyChanges(profile.answers,pending.current):guest.current);
    setStatus(profile?(pending.current.length?"Saving":"Synced"):disk.current?"Saved locally":"Session only");
    if(pending.current.length)schedule();
    setReady(true);
  }
  function schedule(){
    clearTimeout(timer.current);
    timer.current=setTimeout(()=>void flush(),180);
  }
  async function flush(){
    const profile=current.current;
    if(!profile||!pending.current.length||sending.current||busy.current)return;
    sending.current=true;
    const batch=pending.current.slice(),generation=++serial.current;
    setStatus("Saving");
    try{
      const res=await api("sync",{id:profile.id,revision:profile.revision,changes:batch});
      if(generation!==serial.current)return;
      pending.current.splice(0,batch.length);
      persist(profile.id,pending.current);
      profile.answers=res.merged?res.answers:applyChanges(profile.answers,batch);
      profile.revision=res.revision;
      if(res.merged){
        setAnswers(applyChanges(profile.answers,pending.current));
        notify("Updated with choices from another device.");
      }
      setSyncError("");
      signal();
      if(pending.current.length)schedule();
      else setStatus("Synced");
    }catch(e:any){
      if(generation!==serial.current)return;
      setStatus(e.status===401?"Sign in again":"Retry sync");
      setSyncError(e.message);
    }finally{sending.current=false}
  }
  function update(next:Answer[]){
    const profile=current.current;
    if(!profile)return saveGuest(next);
    const last=answers.at(-1);
    if(!next.length&&last)pending.current.push({type:"reset",ids:answers.map(row=>row.question.id)});
    else if(next.length<answers.length&&last)pending.current.push({type:"undo",id:last.question.id,choice:last.choice});
    else pending.current.push({type:"add",rows:next.slice(answers.length)});
    persist(profile.id,pending.current);
    setAnswers(next);
    setStatus("Saving");
    schedule();
  }
  async function refresh(){
    if(busy.current||sending.current)return;
    if(pending.current.length)return flush();
    const generation=++serial.current,profile=current.current;
    try{
      const result=await api("load",{id:profile?.id,revision:profile?.revision});
      if(generation!==serial.current||pending.current.length)return;
      if(!result?.unchanged)activate(result);
      else{setStatus("Synced");setSyncError("")}
    }catch{
      if(generation!==serial.current||pending.current.length)return;
      if(profile){setStatus("Retry sync");setSyncError(offline)}
      else activate(null);
    }
  }
  useEffect(()=>{
    loadGuest();
    void refresh();
    const resume=()=>{if(!document.hidden)void refresh();else if(pending.current.length)void flush()};
    const sync=(event:StorageEvent)=>{
      if(event.key===guestKey||event.key===null)loadGuest();
      if(event.key===signalKey)void refresh();
    };
    const warn=(event:BeforeUnloadEvent)=>{if(pending.current.length){event.preventDefault();event.returnValue=true}};
    const poll=setInterval(()=>{if(current.current&&!document.hidden)void refresh()},25000);
    window.addEventListener("storage",sync);
    window.addEventListener("online",resume);
    window.addEventListener("focus",resume);
    document.addEventListener("visibilitychange",resume);
    window.addEventListener("beforeunload",warn);
    return ()=>{
      serial.current++;clearInterval(poll);clearTimeout(timer.current);
      window.removeEventListener("storage",sync);
      window.removeEventListener("online",resume);
      window.removeEventListener("focus",resume);
      document.removeEventListener("visibilitychange",resume);
      window.removeEventListener("beforeunload",warn);
    };
  },[]);
  async function account(action:string,username:string,password:string,move:boolean){
    if(sending.current||busy.current)throw new Error("Still saving. Try again in a moment.");
    busy.current=true;
    serial.current++;
    try{
      if(action==="logout"||action==="delete"){
        if(action==="logout"&&pending.current.length)throw new Error("Sync your changes before signing out.");
        await api(action,{id:current.current?.id,password});
        if(current.current)persist(current.current.id,[]);
        activate(null);
        notify(action==="logout"?"Signed out":"Account deleted");
      }else{
        if(action!=="import"){
          const auth=await api(action,{username,password});
          const profile=await api("load");
          if(!profile||profile.id!==auth.id)throw new Error("Allow cookies for this site, then sign in again.");
          activate(profile);
        }
        const profile=current.current;
        if(profile&&move&&guest.current.length){
          const rows=guest.current;
          const changes=[{type:"add",rows}];
          if(!validChanges(changes))throw new Error("Some saved choices couldn’t be imported. They’re still on this device.");
          const res=await api("sync",{id:profile.id,revision:profile.revision,changes});
          activate({...profile,answers:res.merged?res.answers:applyChanges(profile.answers,changes),revision:res.revision});
          if(guest.current===rows)saveGuest([]);
          notify("Browser choices moved to your account.");
        }else notify(action==="register"?"Account created":"Signed in");
      }
    }finally{busy.current=false;signal();if(pending.current.length)schedule()}
  }
  return {answers,ready,user,guestCount,status,syncError,update,refresh,account};
}

export function Account({training}:{training:ReturnType<typeof useTraining>}){
  const {user,status,guestCount,syncError}=training;
  const dialog=useRef<HTMLDialogElement>(null);
  const [mode,setMode]=useState("login"),[error,setError]=useState(""),[working,setWorking]=useState(false);
  const [show,setShow]=useState(false),[move,setMove]=useState(true);
  const reauth=status==="Sign in again",member=!!user&&!reauth;
  const signup=mode==="register",deleting=mode==="delete"&&member;
  const username=user?.username;
  const title=deleting?"Delete account?":member?"Your account":signup?"Create account":"Sign in";
  const waiting=status==="Saving";
  const failed=reauth||status==="Retry sync";
  function change(next:string){
    setMode(next);setError("");setShow(false);
  }
  async function submit(action:string,name="",password=""){
    setWorking(true);setError("");
    try{
      await training.account(action,name,password,action==="import"||(action==="register"&&move));
      dialog.current?.close();
    }catch(e:any){setError(e.message)}
    finally{setWorking(false)}
  }
  const guestLabel=guestCount+" browser "+(guestCount===1?"choice":"choices");
  return <>
    <button className={"account-trigger"+(failed?" failed":"")} disabled={!training.ready} onClick={()=>{change("login");setMove(true);dialog.current?.showModal()}}>
      {failed?<CloudOff size={17}/>:member?(waiting?<RefreshCw size={16}/>:<CloudCheck size={18}/>):<UserRound size={16}/>}
      <span>{failed?status:username||"Sign in"}</span>
    </button>
    <dialog className="account-dialog" ref={dialog} aria-labelledby="account-title" onCancel={e=>{if(working)e.preventDefault()}} onClose={()=>{dialog.current?.querySelector("form")?.reset();setShow(false);setError("")}}>
      <button type="button" className="help close" aria-label="Close account window" disabled={working} onClick={()=>dialog.current?.close()}><X/></button>
      <h2 id="account-title">{title}</h2>
      {member&&!deleting?<div>
        <p className="identity"><b>{username}</b> · {status}</p>
        {syncError&&<p role="alert">{syncError}</p>}
        <p>Your choices sync across signed-in devices. You can close this window and keep training.</p>
        {guestCount>0&&<div className="import"><p>{guestLabel} {guestCount===1?"is":"are"} separate. Moving them adds new answers to this account and clears the guest copy. Existing answers win on duplicates.</p>
          <button className="outline" disabled={working||waiting||failed} onClick={()=>submit("import")}>Move browser choices</button></div>}
        <div className="account-actions">
          <button className="solid" disabled={working||waiting} onClick={()=>{void training.refresh()}}>Sync now</button>
          <button className="outline" disabled={working||waiting} onClick={()=>submit("logout")}>Sign out</button>
        </div>
        <button className="ghost danger" disabled={working||waiting} onClick={()=>change("delete")}>Delete account</button>
      </div>:<>
        <p>{deleting?"This permanently deletes your account and training on every device. Enter your password to confirm.":reauth?"Your session ended. Sign in again to sync your pending choices.":signup?"Use the same username and password on any device. No email needed.":"Pick up your training on any device."}</p>
        <form key={mode+String(member)} onSubmit={e=>{
          e.preventDefault();const data=new FormData(e.currentTarget);
          void submit(deleting?"delete":signup?"register":"login",String(data.get("username")||""),String(data.get("password")));
        }}>
          {!deleting&&<label>Username<input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={32} defaultValue={reauth?username:""} readOnly={reauth} placeholder={signup?"3–32 letters, numbers, _ or -":"Your username"}/></label>}
          <label>Password<span className="pass-field"><input name="password" type={show?"text":"password"} autoComplete={signup?"new-password":"current-password"} required minLength={3} maxLength={128} placeholder={signup?"At least 3 characters":"Your password"}/>
            <button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(!show)}>{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></span></label>
          {signup&&guestCount>0&&<label className="move"><input type="checkbox" checked={move} onChange={e=>setMove(e.target.checked)}/>Move my {guestLabel} into this account</label>}
          {signup&&<p className="small">Use a unique password. Longer passwords are safer. There’s no email reset.</p>}
          {!signup&&!reauth&&!deleting&&guestCount>0&&<p className="small">Your {guestLabel} will stay separate. You can add {guestCount===1?"it":"them"} from your account after signing in.</p>}
          <button type="submit" className={deleting?"solid destructive":"solid"} disabled={working}>{working?"Please wait…":deleting?"Permanently delete":title}</button>
        </form>
        {!reauth&&<button className="ghost switch-account" disabled={working} onClick={()=>change(deleting||signup?"login":"register")}>{deleting?"Cancel":signup?"Already registered? Sign in":"Create account"}</button>}
      </>}
      {error&&<p className="notice" role="alert">{error}</p>}
    </dialog>
  </>;
}
