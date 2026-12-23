"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {Account,useTraining} from "./Account";
import { Postcard } from "./Postcard";
import {ChartNoAxesColumn,CalendarDays,Sun,BriefcaseBusiness,PlaneTakeoff,PlaneLanding,MapPin,Clock3,X,Undo2,SkipForward,Equal,CircleHelp,Layers,TicketsPlane,Bot,Compass} from "lucide-react";
import { SEASONS,deck, fit, learnedProfile, returnContext, weekendDecision, outboundPenaltyGbp, SHORT_DESTINATIONS, LONDON_AIRPORTS } from "@/lib/desire-model.mjs";
import { typicalHighC } from "@/lib/typical-temperature.mjs";
import { agentPrompt, MAX_TRIPS, rankTrips, SCORE_URL, snapshot } from "@/lib/atlas.mjs";


const MODEL_LIMIT = 1000;
const airportNames: Record<string,string> = {LGW:"Gatwick",LHR:"Heathrow",STN:"Stansted",LTN:"Luton",LCY:"London City",SEN:"Southend"};
const pounds = new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP",maximumFractionDigits:0});
const price = (n:number) => pounds.format(n);
const signed = (n:number) => n===0?"£0":(n>0?"+":"−")+price(Math.abs(n));
const formatter=new Intl.DateTimeFormat("en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"});
const date = (d:string) => formatter.format(new Date(d+"T12:00:00Z"));
const outcome:Record<string,string> = {likely_yes:"Likely yes",likely_pass:"Likely pass",review:"Review",outside_scope:"Outside scope",invalid:"Invalid trip"};
type Choice = "a"|"b"|"neither"|"tie"|"skip";
type Tab = "train"|"trips"|"score"|"preferences"|"agent";
type Answer = {question:any,choice:Choice};

const tabs:[Tab,string][] = [["train","Train"],["trips","Trips"],["score","Score trips"],["preferences","My profile"],["agent","For your AI"]];
const navIcons={train:Layers,trips:Compass,score:TicketsPlane,preferences:ChartNoAxesColumn,agent:Bot};
const days=(n:number)=>n+" "+(n===1?"day":"days");
const seasonLabel=(season:string)=>season.charAt(0).toUpperCase()+season.slice(1);
function Temperature({high}:{high:number|null}){
  if(high===null||!Number.isFinite(high))return null;
  return <span className="trip-temperature" title="Approximate daily high for the departure month"> · {high}°C typical high</span>;
}
function prompt(q:any){
  if(!q)return ["Which trip would you take?","Preparing the next comparison…"];
  if(!q.b)return ["Would you book this trip?", "Imagine these flights were available today. Would you take the deal?"];
  const [hi,lo]=q.a.return_airfare_gbp>q.b.return_airfare_gbp?[q.a,q.b]:[q.b,q.a];
  const gap=price(hi.return_airfare_gbp-lo.return_airfare_gbp);
  const extra=hi.return_airfare_gbp!==lo.return_airfare_gbp;
  const base="Would you pay "+gap+" more ";
  switch(q.factor){
    case "city":return [hi.country+" city choice",extra?
      base+"for "+hi.destination+" over "+lo.destination+"?":
      "Same dates and fare. Which city would you visit?"];
    case "late":return [returnContext(lo).beforeWork?"Work the next morning?":"A late night back?",base+"to land at "+hi.return_arrival+" instead of "+lo.return_arrival+"?"];
    case "leave":return ["Keep a day of leave?",base+"to fly after work and save "+days(lo.annual_leave_days-hi.annual_leave_days)+" of leave?"];
    case "length":{
      const longer=q.a.nights>q.b.nights?q.a:q.b;
      const fare=!extra?"the same fare":gap+(longer===hi?" more":" less");
      return ["Stay another night?", "One extra day in "+longer.destination+" for one more day of leave and "+fare+"."];
    }
    case "season":
    case "shoulder":return ["When would you go?",extra?
      base+"for "+hi.destination+" in "+hi.season+" instead of "+lo.season+"?":
      "Same fare. Would you visit "+q.a.destination+" in "+q.a.season+" or "+q.b.season+"?"];
    default:return ["Which trip would you take?",extra?"Same dates. Would you pay "+gap+" more for "+hi.destination+" over "+lo.destination+"?":"Same fare and dates. Which destination wins?"];
  }
}
function localCost(level:string) {
  return <span className={"local "+level.toLowerCase()}>{level} local costs</span>;
}
function Brand() {
  return <a className="brand" href="/" aria-label="Weekend Atlas home"><img width="40" height="40" src="/favicon.svg" alt=""/>Weekend Atlas</a>;
}
function TripCard({trip,side,onChoose,onChoosePass,question}:{trip:any,side:"a"|"b",onChoose:()=>void,onChoosePass:()=>void,question:any}) {
  const peer=question[side==="a"?"b":"a"],f=question.factor;
  const seasonTest=f==="season"||f==="shoulder";
  const high=typicalHighC(trip.destination_id,trip.month);
  const title=seasonTest?seasonLabel(trip.season):
    f==="late"?trip.return_arrival:f==="leave"?days(trip.annual_leave_days)+" off":f==="length"?trip.nights+" nights":trip.destination;
  const minutes=Math.round(trip.flight_duration_hours*60);
  const duration=Math.floor(minutes/60)+"h"+(minutes%60?" "+minutes%60+"m":"");
  const vary=(key:string)=>peer&&trip[key]!==peer[key]?"vary":"";
  const long=trip.destination.length>12;
  const label=!peer?"I’d book it":"Pick "+title;
  return <article className={"ticket "+side}>
    <div className="picture"><Postcard trip={trip}/>{localCost(trip.local_cost)}</div>
    <div className="ticket-body">
      <div className="place"><div><h2 className={long?"long":""}>{trip.destination}</h2><p>{trip.country}</p></div>
        <div className="fare"><strong>{price(trip.return_airfare_gbp)}</strong><span>return</span></div></div>
      <div className="date">
        <CalendarDays/>
        <span>
          <span className="trip-season"><b className={seasonTest?"season-highlight":""}>{seasonLabel(trip.season)}</b><Temperature high={high}/></span>
          <span className="trip-date-range">{date(trip.departure_date)} – {date(trip.return_date)}</span>
        </span>
      </div>
      <div className="facts">
        <div className={vary("annual_leave_days")}><BriefcaseBusiness/><span>{days(trip.annual_leave_days)} leave</span></div>
        <div className={Math.abs((peer?.usable_days??trip.usable_days)-trip.usable_days)>.15?"vary":""}><Sun/><span>{trip.usable_days.toFixed(1)} usable days</span></div>
        <div><MapPin/><span>{airportNames[trip.airport]}</span></div>
        <div className={f==="distance"?"vary":""}><Clock3/><span>{duration}<span className="each"> each way</span></span></div>
        <div className={vary("outbound_departure")}><PlaneTakeoff/><span>Out <b>{trip.outbound_departure}</b></span></div>
        <div className={returnContext(trip).after?"late-home":vary("return_arrival")}><PlaneLanding/><span>Back <b>{trip.return_arrival}</b></span></div>
      </div>
    </div>
    <div className="stub">
      {!peer&&<button className="outline" onClick={()=>onChoosePass()}>I’d pass</button>}
      <button className="solid pick" onClick={onChoose} aria-label={label}><span>{label}</span>{peer&&<kbd>{side.toUpperCase()}</kbd>}</button>
    </div>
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

const fareCities:Record<string,string>={DUB:"Dublin",AMS:"Amsterdam",BCN:"Barcelona",LIS:"Lisbon",OPO:"Porto",PRG:"Prague",VIE:"Vienna",BUD:"Budapest",FCO:"Rome",CIA:"Rome",CPH:"Copenhagen",VNO:"Vilnius",LJU:"Ljubljana",KEF:"Reykjavik",CDG:"Paris",ORY:"Paris",GVA:"Geneva",BER:"Berlin",MAD:"Madrid",AGP:"Malaga",FAO:"Faro",MXP:"Milan",LIN:"Milan",VCE:"Venice",ATH:"Athens",MLA:"Malta",TFS:"Tenerife",ROV:"Rovaniemi",IVL:"Ivalo",EDI:"Edinburgh",BRU:"Brussels",KRK:"Krakow",OSL:"Oslo",ARN:"Stockholm",HEL:"Helsinki",NCE:"Nice",PMI:"Mallorca",NAP:"Naples",ZRH:"Zurich",MUC:"Munich",WAW:"Warsaw",RIX:"Riga",TLL:"Tallinn"};
function csvRows(text:string):Record<string,string>[] {
  const rows:string[][]=[]; let row:string[]=[],field="",quoted=false;
  for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'&&text[i+1]==='"'){field+='"';i++}else if(c==='"')quoted=false;else field+=c}
    else if(c==='"')quoted=true;else if(c===','){row.push(field);field=""}else if(c==='\n'){row.push(field.replace(/\r$/, ""));rows.push(row);row=[];field=""}else field+=c;}
  if(quoted)throw new Error("The CSV contains an unfinished quoted field.");
  if(field||row.length){row.push(field.replace(/\r$/, ""));rows.push(row)}
  const header=rows.shift()?.map(x=>x.replace(/^\uFEFF/,""))||[];
  if(!["origin","destination","departure_at","return_at","round_trip_gbp"].every(k=>header.includes(k)))throw new Error("Choose a fares.csv export from the fare collector.");
  return rows.filter(r=>r.length>1).map(r=>Object.fromEntries(header.map((h,i)=>[h,r[i]||""])));
}
function safeBookingUrl(value:string){try{const u=new URL(value);return u.protocol==="https:"?u.href:null}catch{return null}}
function Trips({profile}:{profile:any}){
  const [fares,setFares]=useState<Record<string,string>[]>([]),[error,setError]=useState(""),[fileName,setFileName]=useState("");
  const ranked=useMemo(()=>{
    const results:any[]=[];
    for(let offset=0;offset<fares.length;offset+=MAX_TRIPS){
      const batch=fares.slice(offset,offset+MAX_TRIPS);
      const holidays=batch.map(f=>({destination:fareCities[f.destination]||f.destination,departure_date:f.departure_at.slice(0,10),return_date:f.return_at.slice(0,10),airport:f.origin,return_airfare_gbp:Number(f.round_trip_gbp),...(Number(f.outbound_minutes)>0?{flight_duration_hours:Number(f.outbound_minutes)/60}:{})}));
      for(const result of rankTrips({profile,holidays}).results)results.push({...result,fare:batch[result.index],index:offset+result.index});
    }
    return results.sort((a,b)=>Number(!!fareCities[b.fare.destination]&&b.eligible)-Number(!!fareCities[a.fare.destination]&&a.eligible)||(b.score_out_of_10||0)-(a.score_out_of_10||0));
  },[fares,profile]);
  async function load(file:File|undefined){if(!file)return;try{const parsed=csvRows(await file.text());setFares(parsed.filter(f=>f.destination&&f.origin&&/^\d{4}-\d{2}-\d{2}/.test(f.departure_at)&&/^\d{4}-\d{2}-\d{2}/.test(f.return_at)&&Number(f.round_trip_gbp)>0));setFileName(file.name);setError("")}catch(e){setError(e instanceof Error?e.message:"Could not read the file.");setFares([])}}
  return <section className="work-area trips-page"><div className="page-intro"><div><p className="eyebrow">YOUR NEXT GETAWAY</p><h1>Trips for you</h1><p>Explore collected return fares, ranked against your travel profile.</p></div><label className="outline import-fares">{fares.length?"Update fares":"Choose fares CSV"}<input type="file" accept=".csv,text/csv" onChange={e=>load(e.target.files?.[0])}/></label></div>
    {error&&<p className="notice" role="alert">{error}</p>}
    {!fares.length?<div className="panel trips-empty"><h3>Your trips will appear here</h3><p>Choose the fare collector’s fares.csv file to see its latest export. Scores use your current profile.</p><p className="small">The fare collector runs separately; choose a fresh export to update this list.</p></div>:<><p className="notice">Scores are provisional: the source does not confirm all flight times or the London return date. The displayed return date is the date the return flight departs. Check the itinerary and price before booking. Cached fares may be out of date.</p><p className="trips-count">{ranked.length} trips · {fileName} · Highest scores first</p><div className="trip-list">{ranked.map(t=>{const f=t.fare,url=safeBookingUrl(f.booking_link);return <article className="panel trip-result" key={t.index}><div className="trip-result-top"><div><p className="eyebrow">{f.origin} → {f.destination}</p><h2>{fareCities[f.destination]||f.destination}</h2><p>{date(f.departure_at.slice(0,10))} – {date(f.return_at.slice(0,10))} · {f.nights||"?"} nights</p></div><div className="trip-score">{!fareCities[f.destination]?<span>Destination not mapped</span>:t.eligible?<><strong>{t.score_out_of_10.toFixed(1)}</strong><span> / 10</span><small>Provisional</small></>:<span>Outside scope</span>}</div></div><div className="trip-result-bottom"><div><b>{price(Number(f.round_trip_gbp))}</b> <span>return per person</span><p className="small">{f.airline||"Airline not supplied"}{f.last_observed?" · Collected "+f.last_observed.slice(0,10):""}</p></div>{url?<a className="solid ticket-link" href={url} target="_blank" rel="noopener noreferrer">View tickets ↗</a>:<span className="small">Ticket link unavailable</span>}</div></article>})}</div></>}
  </section>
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
    <div className="page-intro"><div><p className="eyebrow">REAL FLIGHT DEALS</p><h1>Would you take it?</h1><p>Compare itineraries using your browser’s trained model.</p></div><button className="outline" onClick={loadExample}>Load example</button></div>
    <div className="split">
      <div className="panel">
        <div className="switch"><button className={mode==="single"?"active":""} onClick={()=>{setMode("single");setError("");setResult([])}}>One trip</button><button className={mode==="batch"?"active":""} onClick={()=>{setMode("batch");setError("");setResult([])}}>Rank a shortlist</button></div>
        {mode==="single"?<div className="form-grid" onChange={()=>setResult([])}>{fields.map(([key,label,type,placeholder])=><label key={key}>{label}
          <input type={type} list={key==="destination"?"destinations":undefined} min={type==="number"?0:undefined} step={type==="number"?"any":undefined}
           value={form[key]} placeholder={placeholder} onChange={event=>setForm({...form,[key]:event.target.value})}/>
        </label>)}<label>London airport<select value={form.airport} onChange={event=>setForm({...form,airport:event.target.value})}><option value="">Choose an airport</option>
          {LONDON_AIRPORTS.map(code=><option key={code} value={code}>{airportNames[code]} ({code})</option>)}
        </select></label><datalist id="destinations">{SHORT_DESTINATIONS.map(place=><option key={place.id} value={place.name}>{place.country}</option>)}</datalist></div>:
          <label>JSON array of up to {MAX_TRIPS} itineraries<textarea rows={14} value={json} placeholder='[{"destination":"Lisbon","return_airfare_gbp":58}]' onChange={event=>{setResult([]);setJson(event.target.value)}}/></label>}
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
            <p>{seasonLabel(trip.season)}<Temperature high={trip.typical_high_c}/> · {price(trip.return_airfare_gbp)} return · {trip.annual_leave_days} leave days · {trip.usable_days.toFixed(1)} usable days</p>
            {localCost(trip.local_cost)}
            {trip.return_arrival&&<p className="small">London landing <b>{trip.return_arrival}</b>{trip.late_before_work?" · Work the next morning":""}</p>}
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

function Preferences({summary,profile,answers}:{summary:any,profile:any,answers:Answer[]}) {
  const [season,setSeason]=useState("");
  const [rankBy,setRankBy]=useState<"country"|"city">("country");
  const [country,setCountry]=useState("");
  const premium=(row:any)=>season?row.seasonal_gbp[season]:row.preference_gbp;
  const cityMode=rankBy==="city";
  const cityCountries=Array.from(new Set<string>(summary.cityRankings.map((row:any)=>row.country))).sort();
  const rows=cityMode?summary.cityRankings.filter((row:any)=>!country||row.country===country):summary.rankings;
  const rankings=rows.slice().sort((a:any,b:any)=>premium(b)-premium(a));
  const w=profile.weights;

  const checks=answers.filter(r=>r.question.kind==="anchor"&&["a","b"].includes(r.choice));
  const correct=checks.filter(r=>r.question.forecast===r.choice).length;
  const examples=["2027-05-13","2027-05-12","2027-05-11"].map(departure_date=>
    weekendDecision({...sample,departure_date,return_date:"2027-05-17",outbound_departure:"19:15",outbound_arrival:"22:00",return_departure:"16:00",return_arrival:"18:45",annual_leave_days:null,usable_days:null,return_airfare_gbp:60,flight_duration_hours:2.75},w));
  const lengthChecks=answers.filter(r=>r.question.factor==="length"&&["a","b","tie"].includes(r.choice));
  const landing=(return_date:string)=>weekendDecision({destination:"Lisbon",return_date,return_arrival:"23:50"},w).factors
    .filter(f=>["London landing","Work next morning"].includes(String(f.label))).reduce((sum,f)=>sum+Number(f.gbp),0);
  return <section className="work-area">
    <div className="page-intro"><div><p className="eyebrow">{summary.choices} choices · {summary.bookings} booking {summary.bookings===1?"decision":"decisions"}</p><h1>Your travel profile</h1><p>These estimates show what you might pay in extra airfare, all else equal. They’ll change as you decide.</p></div></div>
    <div className="split">
      <div className="panel"><h3>Destination rankings</h3>
        <div className="switch" aria-label="Rank destinations by">
          <button className={!cityMode?"active":""} aria-pressed={!cityMode} onClick={()=>setRankBy("country")}>Countries</button>
          <button className={cityMode?"active":""} aria-pressed={cityMode} onClick={()=>setRankBy("city")}>Cities</button>
        </div>
        {cityMode&&<label className="season-filter">Country<select value={country} onChange={e=>setCountry(e.target.value)}>
          <option value="">All countries</option>
          {cityCountries.map(name=><option key={name}>{name}</option>)}
        </select></label>}
        <label className="season-filter">Rank by season<select value={season} onChange={e=>setSeason(e.target.value)}>
          <option value="">All seasons</option>
          {SEASONS.map(s=><option key={s} value={s}>{seasonLabel(s)}</option>)}
        </select></label>
        <p className="small">Estimated airfare premium over a neutral destination. Rankings with few answers are provisional.</p>
        {!rankings.length&&<p>Your rankings develop as you train.</p>}
        {rankings.map((row:any)=><div className="mini-row" key={row.id??row.country}>
          <span>{cityMode?row.destination:row.country} {cityMode&&!country&&<small>{row.country}</small>}
            <small>{row.choices===0?"Starting preference":row.choices+" "+(row.choices===1?"answer":"answers")}</small></span>
          <b>{signed(premium(row))}</b>
        </div>)}
      </div>
      <div>
        <div className="panel"><h3>Time and convenience</h3>
          <p className="small">The departure preference peaks at 11:00–11:30. Weekday flights after 19:00 get an evening boost and can save a day of leave.</p>
          <div className="mini-row"><span>09:00 departure vs 11:15</span><b>{signed(-outboundPenaltyGbp({outbound_departure:"09:00"}))}</b></div>
          <div className="mini-row"><span>08:00 departure vs 11:15</span><b>{signed(-outboundPenaltyGbp({outbound_departure:"08:00"}))}</b></div>
          <div className="mini-row"><span>Saturday 23:50 vs 22:00</span><b>{signed(landing("2027-05-15"))}</b></div>
          <div className="mini-row"><span>Monday 23:50 vs 22:00</span><b>{signed(landing("2027-05-17"))}</b></div>
          <p className="small">Late London landings cost more when you have work the next morning. We assume a Monday to Friday week.</p>
        </div>
        <div className="panel follow"><h3>How long would you stay?</h3>
          <p className="small">A Lisbon example, flying out at 19:15 and back on Monday afternoon. Each figure compares the extra time away and leave used with leaving on Thursday.</p>
          {examples.map((e,i)=><div key={i} className="mini-row"><span>{["Thu","Wed","Tue"][i]} to Mon · {e.annual_leave_days} days off</span><b>{i?signed(Math.round((e.model_utility-examples[0].model_utility)*100/w.fare)):"Baseline"}</b></div>)}
          <p className="small">{lengthChecks.length} direct length comparisons. Estimates start with a shared baseline and adapt to your choices.</p>
        </div>
        <div className="panel follow"><h3>Would you book it?</h3>
          {checks.length?<p>The model predicted {correct} of your {checks.length} single-trip answers correctly before you chose.</p>:<p>Single-trip questions test whether the model can predict a yes or a no.</p>}
          <p className="small">{checks.length<10?"Too few checks to judge accuracy yet. ":""}The scorer asks for review until you’ve made 15 choices, including 4 booking decisions and 2 answers about that country.</p>
        </div>
      </div>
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
    <div className="page-intro"><div><p className="eyebrow">SHARE YOUR PREFERENCES</p><h1>Rank trips with your AI</h1><p>Export what you’ve taught the model. Your agent can find flights, send the real details to Weekend Atlas and rank the results.</p></div></div>
    <div className="split">
      <div className="panel"><h3>Copy a prompt for your AI</h3><p>It includes your current profile and the instructions to rank up to {MAX_TRIPS} trips per request. Export again after more training.</p>
        <div className="actions"><button className="solid" onClick={()=>copy(agentPrompt(profile),"Agent prompt copied")}>Copy agent prompt</button><button className="outline" onClick={download}>Download profile</button></div>
        <p className="small">Your export contains learned preferences and coverage counts. Share it only with an agent you want to use it.</p>
      </div>
      <div className="panel"><h3>For an agent with HTTP access</h3><p>Send a JSON POST with <code>profile</code> and <code>holidays</code> to this scoring endpoint.</p>
        <a className="api-link" href="/api/score" target="_blank" rel="noreferrer">{SCORE_URL}</a>
        <p className="small">If your agent cannot make a POST request, paste its trip JSON into <b>Rank a shortlist in Score trips</b>.</p>
      </div>
    </div>
    <details className="panel export-box" open={show} onToggle={event=>setShow(event.currentTarget.open)}><summary>View prompt and profile</summary><textarea aria-label="Agent prompt and profile" readOnly rows={9} value={agentPrompt(profile)}/></details>
  </section>;
}

export default function Page() {
  const [tab,setTab]=useState<Tab>("train");
  const [notice,setNotice]=useState("");
  const training=useTraining(setNotice);
  const {ready,user,answers,update}=training;
  const [confirmReset,setConfirmReset]=useState(false);
  const start=useRef<{x:number,y:number}|null>(null);
  useEffect(()=>{setConfirmReset(false)},[user?.id]);
  useEffect(()=>{if(!notice)return;const id=setTimeout(()=>setNotice(""),4200);return ()=>clearTimeout(id)},[notice]);

  const model=useMemo(()=>fit(answers),[answers]);
  const profile=useMemo(()=>snapshot(answers,model),[answers,model]);
  const summary=useMemo(()=>learnedProfile(answers,model),[answers,model]);
  const round=useMemo(()=>ready&&tab==="train"&&answers.length<MODEL_LIMIT?deck(answers):null,[answers,ready,tab]);
  const question=round?.cards[0];
  function choose(choice:Choice) {
    if(!question||answers.length>=MODEL_LIMIT)return;
    update([...answers,{question,choice}]);
    if(choice!=="skip"&&(summary.choices+1)%10===0)setNotice("Round complete. Your next 10 questions are ready.");
  }
  function go(next:Tab) {setTab(next);setConfirmReset(false);}
  const [title,subtitle]=answers.length>=MODEL_LIMIT?["Training complete","Your profile is ready to score real trips."]:prompt(question);
  const help=useRef<HTMLDialogElement>(null);
  const disabled=!question||answers.length>=MODEL_LIMIT;
  const index=(round?.stats.index??0);
  const chooseRef=useRef(choose);
  useEffect(()=>{chooseRef.current=choose});
  useEffect(()=>{
    if(tab!=="train"||disabled)return;
    function key(e:KeyboardEvent){
      if(e.repeat||e.metaKey||e.altKey||e.ctrlKey||document.querySelector("dialog[open]")||confirmReset)return;
      const k=e.key.toLowerCase();
      const c=({arrowright:"a",arrowleft:"b",a:"a",b:"b",n:"neither",e:"tie",s:"skip"} as Record<string,Choice>)[k];
      if(!c||(!question?.b&&(c==="neither"||c==="tie")))return;
      e.preventDefault();chooseRef.current(c);
    }
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  },[tab,disabled,question,confirmReset]);
  return <div className="site">
    <header><div className="wrap masthead"><Brand/>
      <nav className="tabs" aria-label="Weekend Atlas">{tabs.map(([id,label])=>{
        const Icon=navIcons[id];
        return <button key={id} aria-current={tab===id?"page":undefined} onClick={()=>go(id)}><Icon size={18}/>{label}</button>;
      })}</nav>
      <div className="tools"><Account training={training}/><button className="help" aria-label="How it works" onClick={()=>help.current?.showModal()}><CircleHelp size={22}/></button></div>
    </div></header>
    <main className="wrap">
      {tab==="train"&&<section className="training" aria-label="Training">
        {answers.length<MODEL_LIMIT&&<div className="progress"><span>Round {(round?.stats.batch??0)+1}</span>
          <div className="steps" aria-hidden="true">{Array.from({length:10},(_,i)=><i key={i} className={i===index?"current":i<index?"done":""}/>)}</div>
          <span>{index+1} of 10</span></div>}
        <div className="question" aria-live="polite"><h1>{title}</h1><p>{subtitle}</p></div>
        {!disabled&&<div className="choice-zone"
          onPointerDown={event=>{if(event.target instanceof Element&&event.target.closest("button"))return;start.current={x:event.clientX,y:event.clientY};event.currentTarget.setPointerCapture(event.pointerId)}}
          onPointerCancel={()=>{start.current=null}}
          onPointerUp={event=>{const prev=start.current;start.current=null;if(!prev)return;
            const dx=event.clientX-prev.x,dy=event.clientY-prev.y;
            if(Math.abs(dx)>56&&Math.abs(dx)>Math.abs(dy)*1.5)choose(dx>0?"a":"b");
            else if(Math.max(Math.abs(dx),Math.abs(dy))<8&&question.b){
              const card=document.elementFromPoint(prev.x,prev.y)?.closest(".ticket");
              if(card)choose(card.classList.contains("a")?"a":"b");
            }
          }}>
          <div className={"tickets"+(question.b?"":" solo")} key={question.id}>
            {question.b&&<><TripCard trip={question.b} side="b" question={question} onChoose={()=>choose("b")} onChoosePass={()=>choose("b")}/><span className="versus" aria-hidden="true">vs</span></>}
            <TripCard trip={question.a} side="a" question={question} onChoose={()=>choose("a")} onChoosePass={()=>choose("b")}/>
          </div>
        </div>}
        {answers.length>=MODEL_LIMIT&&<p className="notice">You’ve reached {MODEL_LIMIT} responses. Your model is ready to score trips and export.</p>}
        <div className="controls">
          {!!question?.b&&!disabled&&<><button className="outline" onClick={()=>choose("neither")}><X/>Neither</button><button className="outline" onClick={()=>choose("tie")}><Equal/>Equal</button></>}
          <button className="ghost" disabled={disabled} onClick={()=>choose("skip")}><SkipForward/>Skip</button>
          <button className="ghost" disabled={!answers.length} onClick={()=>update(answers.slice(0,-1))}><Undo2/>Undo</button>
        </div>
        <p className="training-note"><span className="desktop-tip">Use the left and right keys or {question?.b?"tap a trip":"tap pass or book"}.</span><span className="mobile-tip">Swipe left or right{question?.b?" or tap a trip":" to pass or book"}.</span> Each round adapts to your choices.</p>
        <p className="fine">Illustrative return flights from London · Per person · Up to 4 days of leave</p>
      </section>}
      {tab==="trips"&&<Trips profile={profile}/>}
      {tab==="score"&&<Scorer key={user?.id||"guest"} profile={profile}/>}
      {tab==="preferences"&&<Preferences summary={summary} profile={profile} answers={answers}/>}
      {tab==="agent"&&<Agent profile={profile} notify={setNotice}/>}
    </main>
    <dialog ref={help} aria-labelledby="how"><button className="help close" onClick={()=>help.current?.close()} aria-label="Close"><X/></button>
      <h2 id="how">How it works</h2>
      <p>Choose the London weekend you’d prefer. Every ten answers, the next round tests where your preferences are still unclear. Try a few rounds before scoring real deals.</p>
      <p><b>Neither</b> means you’d decline both offers. <b>Equal</b> means you have no preference. <b>Skip</b> leaves your model unchanged.</p>
      <p>Swipe left for the left trip (B), right for the right trip (A). For a single offer, left means pass and right means book. You can also use the arrow keys.</p>
      <p>These trips and illustrations are fictional. Fares cover return flights only. Local costs are a guide. Out and back are London departure and arrival times. Usable days estimate time from 9am to 9pm after transfers.</p>
      <p>Guest answers stay in this browser. Sign in to sync training across devices. Share a snapshot from <b>For your AI</b> to let an agent rank real deals. Clearing browser data removes guest training.</p>
    </dialog>
    <footer className="wrap footer"><span>Weekend Atlas · <a href="https://njmurray.com/#travel">Nic Murray</a></span>
      {confirmReset?<span>{"Clear choices "+(user?"on all signed-in devices?":"in this browser?")} <button className="ghost" onClick={()=>{update([]);setConfirmReset(false);setNotice(user?"Cleared account choices.":"Browser profile cleared.")}}>Clear choices</button> <button className="ghost" onClick={()=>setConfirmReset(false)}>Cancel</button></span>:
        <button className="ghost" disabled={!answers.length} onClick={()=>setConfirmReset(true)}>Reset profile</button>}
    </footer>
    {notice&&<div className="toast" role="status">{notice}</div>}
  </div>;
}

