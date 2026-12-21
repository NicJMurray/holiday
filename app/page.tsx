"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { deck, fit, learnedProfile, SHORT_DESTINATIONS, LONDON_AIRPORTS } from "@/lib/desire-model.mjs";
import { agentPrompt, MAX_TRIPS, rankTrips, SCORE_URL, snapshot } from "@/lib/atlas.mjs";

const STORAGE = "weekend-atlas.browser.v1";
const MODEL_LIMIT = 1000;
const airportNames: Record<string,string> = {LGW:"Gatwick",LHR:"Heathrow",STN:"Stansted",LTN:"Luton",LCY:"London City",SEN:"Southend"};
const price = (n:number) => new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP",maximumFractionDigits:0}).format(n);
const signed = (n:number) => n===0?"£0":(n>0?"+":"−")+price(Math.abs(n));
const date = (d:string) => new Intl.DateTimeFormat("en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(d+"T12:00:00Z"));
const outcome:Record<string,string> = {likely_yes:"Likely yes",likely_pass:"Likely pass",review:"Review",outside_scope:"Outside scope",invalid:"Invalid trip"};
type Choice = "a"|"b"|"neither"|"tie"|"skip";
type Tab = "train"|"score"|"preferences"|"agent";
type Answer = {question:any,choice:Choice};
type Saved = {answers:Answer[]};
const tabs:[Tab,string][] = [["train","Train"],["score","Score trips"],["preferences","Your preferences"],["agent","For your AI"]];
const questions:Record<string,string> = {
  destination:"Which place would you pick?", rival:"Which destination edges it?",
  distance:"Is the longer flight worth it?", airport:"Which London airport works better?",
  early:"How early would you fly?", late:"How late would you land back?",
  leave:"Would you pay to save annual leave?", length:"Is more time away worth it?",
  season:"When would you rather go?", audit:"Would you take this trip?", anchor:"Would you book this trip?"
};

function localCost(level:string) {
  return <span className={"local "+level.toLowerCase()}>{level} local costs</span>;
}
function Brand() {
  return <a className="brand" href="/" aria-label="Weekend Atlas home"><span className="brand-mark" aria-hidden="true">✈</span>Weekend Atlas</a>;
}
function TripCard({trip,side,onChoose,question}:{trip:any,side:"a"|"b",onChoose:()=>void,question:any}) {
  const peer=question[side==="a"?"b":"a"];
  const contrast=trip&&peer?trip.return_airfare_gbp-peer.return_airfare_gbp:null;
  const same=peer?.destination===trip?.destination;
  return <article className={"ticket "+side}>
    {trip?<><div className="ticket-top"><span className="side">{side.toUpperCase()}</span>{localCost(trip.local_cost)}</div>
    <p className="country">{trip.country}</p>
    <h3>{trip.destination}</h3>
    <p className="dates">{date(trip.departure_date)} – {date(trip.return_date)}</p>
    <div className="fare"><div><strong>{price(trip.return_airfare_gbp)}</strong><span> return</span></div>{contrast!==null&&contrast>0&&<span className="premium">+{price(contrast)}</span>}</div>
    <dl className="details-pairs">
      <div><dt>Usable time</dt><dd>{trip.usable_days.toFixed(1)} days</dd></div>
      <div><dt>Annual leave</dt><dd>{trip.annual_leave_days} {trip.annual_leave_days===1?"day":"days"}</dd></div>
      <div><dt>London airport</dt><dd className={same&&peer.airport!==trip.airport?"emphasis":""}>{airportNames[trip.airport]||trip.airport}</dd></div>
      <div><dt>Each way</dt><dd>{Math.floor(trip.flight_duration_hours)}h {Math.round(trip.flight_duration_hours%1*60)}m</dd></div>
      <div><dt>Fly out</dt><dd className={same&&peer.outbound_departure!==trip.outbound_departure?"emphasis":""}>{trip.outbound_departure}</dd></div>
      <div><dt>Land in London</dt><dd className={same&&peer.return_arrival!==trip.return_arrival?"emphasis":""}>{trip.return_arrival}</dd></div>
    </dl>
    </>:<div className="pass-card"><span className="side">B</span><p className="country">Keep your weekend</p><h3>Stay home</h3><p>Keep {price(peer.return_airfare_gbp)} and {peer.annual_leave_days} days of leave for another trip.</p></div>}
    <button className={side==="a"?"solid":"outline"} onClick={onChoose}>{!question.b ? side==="a"?"I’d take it":"I’d pass" : "Choose "+side.toUpperCase()}</button>
  </article>;
}

const blank = {destination:"",country:"",departure_date:"",return_date:"",airport:"",return_airfare_gbp:"",
  outbound_departure:"",outbound_arrival:"",return_departure:"",return_arrival:"",flight_duration_hours:"",
  annual_leave_days:"",usable_days:""};
const sample = {destination:"Lisbon",country:"Portugal",departure_date:"2027-05-13",return_date:"2027-05-17",airport:"LGW",
  return_airfare_gbp:"58",outbound_departure:"19:00",outbound_arrival:"21:45",return_departure:"17:00",return_arrival:"19:45",
  flight_duration_hours:"2.75",annual_leave_days:"2",usable_days:"3.6"};
const numberKeys=new Set(["return_airfare_gbp","flight_duration_hours","annual_leave_days","usable_days"]);
function cleanForm(values:Record<string,string>) {
  return Object.fromEntries(Object.entries(values).filter(([,v])=>v!=="").map(([k,v])=>[k,numberKeys.has(k)?Number(v):v]));
}

function Scorer({profile}:{profile:any}) {
  const [form,setForm]=useState(blank), [mode,setMode]=useState("single"), [json,setJson]=useState("");
  const [result,setResult]=useState<any[]>([]),[error,setError]=useState("");
  const fields:[keyof typeof blank,string,string,string?][]=[
    ["destination","Destination","text","e.g. Lisbon"],["country","Country","text","For a city outside the list"],
    ["departure_date","Depart London","date"],["return_date","Arrive back in London","date"],
    ["outbound_departure","Fly out, UK time","time"],["outbound_arrival","Land abroad, local time","time"],
    ["return_departure","Fly back, local time","time"],["return_arrival","Land in London, UK time","time"],
    ["return_airfare_gbp","Return fare per person (£)","number","e.g. 58"],
    ["flight_duration_hours","Flight hours each way","number","Optional for known cities"],
    ["annual_leave_days","Annual leave days","number","Optional override"],
    ["usable_days","Usable days away","number","Optional override"]
  ];
  function score() {
    setError("");
    try {
      const response=rankTrips({profile,holidays:mode==="single"?[cleanForm(form)]:JSON.parse(json)});
      setResult(response.results);
    } catch (error) {
      setResult([]);
      setError(error instanceof Error?error.message:"Could not score these trips.");
    }
  }
  function loadExample() {
    setForm(sample);
    setJson(JSON.stringify([cleanForm(sample),{...cleanForm(sample),destination:"Porto",return_airfare_gbp:42}],null,2));
    setResult([]);setError("");
  }
  return <section className="work-area">
    <div className="page-intro"><div><p className="eyebrow">REAL FLIGHT DEALS</p><h2>Would you take it?</h2><p>Compare itineraries using your browser’s trained model.</p></div><button className="outline" onClick={loadExample}>Load example</button></div>
    <div className="split">
      <div className="panel">
        <div className="switch"><button className={mode==="single"?"active":""} onClick={()=>{setMode("single");setError("");setResult([])}}>One trip</button><button className={mode==="batch"?"active":""} onClick={()=>{setMode("batch");setError("");setResult([])}}>Rank a shortlist</button></div>
        {mode==="single"?<div className="form-grid">{fields.map(([key,label,type,placeholder])=><label key={key}>{label}
          <input type={type} list={key==="destination"?"destinations":undefined} min={type==="number"?0:undefined} step={type==="number"?"any":undefined}
           value={form[key]} placeholder={placeholder} onChange={event=>setForm({...form,[key]:event.target.value})}/>
        </label>)}<label>London airport<select value={form.airport} onChange={event=>setForm({...form,airport:event.target.value})}><option value="">Choose an airport</option>
          {LONDON_AIRPORTS.map(code=><option key={code} value={code}>{airportNames[code]} ({code})</option>)}
        </select></label><datalist id="destinations">{SHORT_DESTINATIONS.map(place=><option key={place.id} value={place.name}>{place.country}</option>)}</datalist></div>:
          <label>JSON array of up to {MAX_TRIPS} itineraries<textarea rows={14} value={json} placeholder='[{"destination":"Lisbon","return_airfare_gbp":58}]' onChange={event=>setJson(event.target.value)}/></label>}
        <p className="small">Leave estimates use a Monday–Friday workweek. Override them for bank holidays or your work pattern.</p>
        <button className="solid" onClick={score}>{mode==="single"?"Score trip":"Rank trips"}</button>
        {error&&<p className="notice" role="alert">{error}</p>}
      </div>
      <div className="panel results" aria-live="polite">
        <h3>{result.length?"Results":"Your shortlist"}</h3>
        {!result.length&&<p>Eligible trips appear first, ranked by your predicted preference.</p>}
        {result.map((trip:any)=><article className="result" key={trip.index}>
          <div className="result-head"><div><h4>{trip.destination||"Trip "+(trip.index+1)}</h4><span className={"verdict "+trip.recommendation}>{outcome[trip.recommendation]}</span></div>
            {trip.eligible&&<strong>{trip.score_out_of_10.toFixed(1)}<small>/10</small></strong>}</div>
          {trip.error?<p>{trip.error}</p>:<>
            <p>{price(trip.return_airfare_gbp)} return · {trip.annual_leave_days} leave days · {trip.usable_days.toFixed(1)} usable days</p>
            {localCost(trip.local_cost)}
            {trip.estimated_max_return_gbp!==null&&<p className="small">Estimated break-even fare <b>{price(trip.estimated_max_return_gbp)}</b></p>}
            {trip.flags?.length>0&&<ul>{trip.flags.map((x:string)=><li key={x}>{x}</li>)}</ul>}
            {trip.missing?.length>0&&<p className="small">Still needed · {trip.missing.join(", ")}</p>}
            {trip.eligible&&trip.recommendation==="review"&&trip.country_choices<2&&<p className="small">Limited training for {trip.country}.</p>}
            <details><summary>Score details</summary>{trip.factors.map((x:any)=><div className="mini-row" key={x.label}><span>{x.label}</span><b>{signed(x.gbp)}</b></div>)}
            {trip.assumptions?.map((x:string)=><p className="small" key={x}>{x}</p>)}</details>
          </>}
        </article>)}
      </div>
    </div>
  </section>;
}

function Preferences({summary}:{summary:any}) {
  return <section className="work-area">
    <div className="page-intro"><div><p className="eyebrow">LEARNED FROM YOUR PICKS</p><h2>Where you’d go</h2><p>Estimates show the extra return fare you might pay, holding dates and flight details fixed.</p></div></div>
    <div className="split">
      <div className="panel"><h3>Countries</h3>{!summary.rankings.length&&<p>Your country rankings appear as you train.</p>}
      {summary.rankings.map((row:any)=><div className="mini-row" key={row.country}><span>{row.country} <small>{row.choices} picks</small></span><b>{signed(row.preference_gbp)}</b></div>)}</div>
      <div className="panel"><h3>London airports</h3><p className="small">Relative airport value. A larger amount means you’re willing to pay more to fly from there.</p>
      {summary.airports.map((row:any)=><div className="mini-row" key={row.code}><span>{airportNames[row.code]} <small>{row.choices} picks</small></span><b>{row.choices?signed(row.preference_gbp):"Unrated"}</b></div>)}
      <h3 className="subhead">Booking decisions</h3><p>{summary.bookings} decisions to take a trip, stay home or reject both options. These help estimate where your yes starts.</p></div>
    </div>
  </section>;
}

function Agent({profile,notify}:{profile:any,notify:(message:string)=>void}) {
  const [show,setShow]=useState(false);
  async function copy(content:string,message:string) {
    try {await navigator.clipboard.writeText(content);notify(message);}
    catch {setShow(true);notify("Select and copy the text below.");}
  }
  function download() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(profile,null,2)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;link.download="weekend-atlas-profile.json";link.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section className="work-area">
    <div className="page-intro"><div><p className="eyebrow">SHARE YOUR PREFERENCES</p><h2>Give your AI a shortlist test</h2><p>Export what you’ve taught the model. Your agent can find flights, send the real details to Weekend Atlas and rank the results.</p></div></div>
    <div className="split">
      <div className="panel"><h3>Copy a prompt for your AI</h3><p>It includes your current profile and the instructions to rank up to {MAX_TRIPS} trips per request. Export again after more training.</p>
        <div className="actions"><button className="solid" onClick={()=>copy(agentPrompt(profile),"Agent prompt copied")}>Copy agent prompt</button><button className="outline" onClick={download}>Download profile</button></div>
        <p className="small">Your export contains learned preferences and coverage counts. Share it only with an agent you want to use it.</p>
      </div>
      <div className="panel"><h3>For an agent with HTTP access</h3><p>Send a JSON POST with <code>profile</code> and <code>holidays</code> to this scoring endpoint.</p>
        <a className="api-link" href="/api/score" target="_blank" rel="noreferrer">{SCORE_URL}</a>
        <p className="small">If your agent cannot make a POST request, paste its trip JSON into <b>Score trips → Rank a shortlist</b>.</p>
      </div>
    </div>
    <details className="panel export-box" open={show} onToggle={event=>setShow(event.currentTarget.open)}><summary>View prompt and profile</summary><textarea aria-label="Agent prompt and profile" readOnly rows={9} value={agentPrompt(profile)}/></details>
  </section>;
}

export default function Page() {
  const [tab,setTab]=useState<Tab>("train"),[saved,setSaved]=useState<Saved>({answers:[]});
  const [ready,setReady]=useState(false),[notice,setNotice]=useState(""),[persistent,setPersistent]=useState(true);
  const [confirmReset,setConfirmReset]=useState(false);
  const start=useRef<{x:number,y:number}|null>(null);
  useEffect(()=>{
    function load(raw:string|null) {
      try {
        const data=raw?JSON.parse(raw):{answers:[]};
        if (Array.isArray(data?.answers)&&data.answers.every((entry:any)=>entry?.question?.a?.destination&&
            ["a","b","tie","neither","skip"].includes(entry.choice))) {
          setSaved({answers:data.answers.slice(0,MODEL_LIMIT)});
        }
      } catch {setNotice("Saved browser data could not be read.");}
    }
    try {load(localStorage.getItem(STORAGE));} catch {setPersistent(false);}
    setReady(true);
    const sync=(event:StorageEvent)=>{if(event.key===STORAGE)load(event.newValue)};
    window.addEventListener("storage",sync);
    return ()=>window.removeEventListener("storage",sync);
  },[]);
  useEffect(()=>{if(!notice)return;const id=setTimeout(()=>setNotice(""),4200);return ()=>clearTimeout(id)},[notice]);
  const {answers}=saved;
  const model=useMemo(()=>fit(answers),[answers]);
  const profile=useMemo(()=>snapshot(answers,model),[answers,model]);
  const summary=useMemo(()=>learnedProfile(answers,model),[answers,model]);
  const round=useMemo(()=>ready&&tab==="train"?deck(answers):null,[answers,ready,tab]);
  const question=round?.cards[0];
  function update(next:Answer[]) {
    const data={answers:next};
    try {localStorage.setItem(STORAGE,JSON.stringify(data));}
    catch {setPersistent(false);setNotice("Browser storage is unavailable. Export your profile before leaving.");}
    setSaved(data);
  }
  function choose(choice:Choice) {
    if(!question||answers.length>=MODEL_LIMIT)return;
    update([...answers,{question,choice}]);
    if(choice!=="skip"&&(summary.choices+1)%10===0)setNotice("Next round tuned to your choices.");
  }
  function go(next:Tab) {setTab(next);setConfirmReset(false);}
  return <div className="site">
    <header><div className="wrap masthead"><Brand/><span className="storage">{ready?(persistent?"Saved in this browser":"Session only"):"Loading profile"}</span></div></header>
    <main className="wrap">
      <div className="hero">
        <div className="hero-copy"><p className="eyebrow">LONDON LONG WEEKENDS</p><h1>Find the trip<br/>you’d actually take.</h1>
          <p>Pick between weekend escapes. Weekend Atlas learns where you’d go, how much you’d pay and which flights are worth the hassle.</p></div>
        <aside className="hero-summary"><p className="eyebrow">THE TRIPS</p><strong>Weekend included.<br/> Three days of leave max.</strong><p>Budget return flights from London, with enough time on the ground.</p></aside>
      </div>
      <nav className="tabs" aria-label="Weekend Atlas">{tabs.map(([id,label])=><button key={id} aria-current={tab===id?"page":undefined} onClick={()=>go(id)}>{label}</button>)}</nav>
      {tab==="train"&&<section className="work-area" aria-label="Training">
        <div className="page-intro training-intro"><div><p className="eyebrow">ROUND {(round?.stats.batch??0)+1} · {summary.choices} CHOICES</p><h2>{question?questions[question.factor]||"Which trip would you take?":"Preparing your trips"}</h2>
          <p>{question?.b?"Choose the trip you’d actually prefer. Pick Neither if you’d pass on both.":"Decide whether this deal would get you to book."}</p></div>
          <div className="progress"><span>{(round?.stats.index??0)+1} / 10</span><progress value={(round?.stats.index??0)+1} max={10} aria-label="Progress in round"/></div>
        </div>
        {question&&answers.length<MODEL_LIMIT&&<div tabIndex={0} className="choice-zone" aria-label="Choose a trip with the buttons or the left and right arrow keys"
          onKeyDown={event=>{if(event.target!==event.currentTarget)return;if(event.key==="ArrowRight"||event.key==="ArrowLeft"){event.preventDefault();choose(event.key==="ArrowRight"?"a":"b")}}}
          onPointerDown={event=>{if(event.target instanceof Element&&event.target.closest("button"))return;start.current={x:event.clientX,y:event.clientY}}}
          onPointerCancel={()=>{start.current=null}}
          onPointerUp={event=>{const previous=start.current;start.current=null;if(!previous)return;const dx=event.clientX-previous.x,dy=event.clientY-previous.y;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)choose(dx>0?"a":"b")}}>
          <div className="tickets" key={question.id}><TripCard trip={question.b} side="b" question={question} onChoose={()=>choose("b")}/>
            <TripCard trip={question.a} side="a" question={question} onChoose={()=>choose("a")}/></div>
        </div>}
        {answers.length>=MODEL_LIMIT&&<p className="notice">You’ve reached {MODEL_LIMIT} responses. Your model is ready to score trips and export.</p>}
        <div className="controls">
          {!!question?.b&&<><button className="outline" onClick={()=>choose("neither")}>Neither</button><button className="ghost" onClick={()=>choose("tie")}>Equal</button></>}
          <button className="ghost" disabled={!question} onClick={()=>choose("skip")}>Skip</button>
          <button className="ghost" disabled={!answers.length} onClick={()=>update(answers.slice(0,-1))}>Undo</button>
        </div>
        <p className="small training-note">Fictional trips with plausible low London return fares per person. Swipe left for B or right for A. Every ten answers tune the next round.</p>
      </section>}
      {tab==="score"&&<Scorer profile={profile}/>}
      {tab==="preferences"&&<Preferences summary={summary}/>}
      {tab==="agent"&&<Agent profile={profile} notify={setNotice}/>}
    </main>
    <footer className="wrap footer"><span>Weekend Atlas · <a href="https://njmurray.com/#travel">Nic Murray</a></span>
      {confirmReset?<span>Clear the choices saved here? <button className="ghost" onClick={()=>{update([]);setConfirmReset(false);setNotice("Browser profile cleared.")}}>Clear choices</button> <button className="ghost" onClick={()=>setConfirmReset(false)}>Cancel</button></span>:
        <button className="ghost" disabled={!answers.length} onClick={()=>setConfirmReset(true)}>Reset profile</button>}
    </footer>
    {notice&&<div className="toast" role="status">{notice}</div>}
  </div>;
}
