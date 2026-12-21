import test from "node:test";
import assert from "node:assert/strict";
import { calculateTime, deck, DESTINATIONS, fit, learnedProfile, outboundPenaltyGbp, weekendDecision } from "../lib/desire-model.mjs";
import { rankTrips, snapshot } from "../lib/atlas.mjs";
import { typicalHighC } from "../lib/typical-temperature.mjs";
import { fareBand } from "../lib/travel-calendar.mjs";

const holiday = {
  destination:"Lisbon", departure_date:"2027-05-12", return_date:"2027-05-16",
  airport:"LGW", return_airfare_gbp:46, flight_duration_hours:2.75,
  outbound_departure:"10:00", outbound_arrival:"12:45", return_departure:"17:00", return_arrival:"19:45"
};
const profile = snapshot([]);
test("scores a Wednesday–Sunday with three weekdays and a weekend", () => {
  const result=rankTrips({profile,holidays:[holiday]}).results[0];
  assert.equal(result.annual_leave_days,3);
  assert.equal(result.eligible,true);
  assert.ok(result.usable_days>3);
  assert.equal(result.recommendation,"review");
});
test("scope flags, missing facts and per-trip validation", () => {
  const result=rankTrips({profile,holidays:[
    {...holiday,annual_leave_days:5},
    {...holiday,departure_date:"2027-05-10",return_date:"2027-05-13",annual_leave_days:3},
    {...holiday,outbound_departure:"06:50"},
    {...holiday,return_airfare_gbp:undefined},
    {destination:""},
    {...holiday,return_airfare_gbp:35}
  ]}).results;
  assert.equal(result[0].index,5);
  assert.equal(result.find(row=>row.index===0).recommendation,"outside_scope");
  assert.match(result.find(row=>row.index===1).flags[0],/Saturday or Sunday/);
  assert.match(result.find(row=>row.index===2).flags[0],/07:00/);
  assert.ok(result.find(row=>row.index===3).missing.includes("Return airfare per person"));
  assert.equal(result.find(row=>row.index===4).recommendation,"invalid");
  assert.throws(()=>rankTrips({profile:{...profile,weights:{fare:0}},holidays:[holiday]}),/fare weights/);
});
test("training favours visited countries and exports a compact, stateless profile", () => {
  const initial=deck([]);
  const a=initial.cards[0].a,b=initial.cards[0].b;
  assert.ok(a&&b&&a.country!==b.country);
  const answers=Array.from({length:20},(_,i)=>({question:{kind:"holiday",batchVersion:9,a,b},choice:i?"a":"neither"}));
  const model=fit(answers);
  const exported=snapshot(answers,model);
  assert.equal(exported.choices,20);
  assert.equal(exported.booking_checks,1);
  assert.ok(exported.weights["country:"+a.country.toLowerCase()]>0);
  assert.equal(JSON.stringify(exported).includes("outbound_departure"),false);
  assert.equal(rankTrips({profile:exported,holidays:[holiday]}).training_choices,20);
});
test("generated deals respect weekend scope, route bands and ten-answer updates", () => {
  const answers=[];
  const counts={};
  const distinctCountries=new Set();
  for(let i=0;i<60;i++){
    const round=deck(answers);
    assert.equal(round.cards.length,10-i%10);
    const question=round.cards[0];
    counts[question.factor]=(counts[question.factor]||0)+1;
    for(const trip of [question.a,question.b].filter(Boolean)){
      assert.ok(["LGW","LHR"].includes(trip.airport));
      const facts=weekendDecision(trip,profile.weights);
      assert.ok(facts.eligible,JSON.stringify([trip.destination, facts.flags,trip]));
      assert.equal(facts.missing.length,0);
      const [lo,hi]=fareBand(trip);
      assert.ok(trip.return_airfare_gbp>=lo&&trip.return_airfare_gbp<=hi);
      distinctCountries.add(trip.country);
    }
    answers.push({question,choice:question.b?(i%5===0?"neither":i%2?"a":"b"):i%3?"a":"b"});
  }
  assert.ok(distinctCountries.size>=15);
  assert.ok(!counts.airport && !counts.early && counts.city===6 && counts.distance>=5 && counts.anchor+counts.audit>=10);
  console.log({countries:distinctCountries.size,questionTypes:counts});
});

test("controlled comparisons measure the change shown, with no price-only duplicates",()=>{
  const history=[];
  const types=new Set();
  for(let n=0;n<80;n++){
    const q=deck(history).cards[0];
    const {a,b,factor}=q;
    types.add(factor);
    for(const t of [a,b].filter(Boolean)){
      assert.ok(t.outbound_departure>="10:00");
      assert.ok(t.usable_days>=2.5);
      assert.ok(t.annual_leave_days<=4);
    }
    assert.notEqual(factor,"airport");
    if(b)assert.equal(a.airport,b.airport);
    if(b&&a.destination!==b.destination){
      assert.equal(a.departure_date,b.departure_date);
      assert.equal(a.return_date,b.return_date);
      if(factor==="city"){
        assert.equal(a.country,b.country);
        assert.equal(a.annual_leave_days,b.annual_leave_days);
        assert.equal(a.outbound_departure,b.outbound_departure);
      }
    }else if(b){
      const [high,low]=a.return_airfare_gbp>b.return_airfare_gbp?[a,b]:[b,a];
      if(!["season","shoulder","length"].includes(factor))assert.ok(high.return_airfare_gbp-low.return_airfare_gbp>=10);
      switch(factor){
        case "season":
        case "shoulder":
          assert.notEqual(a.season,b.season);
          assert.equal(a.annual_leave_days,b.annual_leave_days);
          assert.equal(a.outbound_departure,b.outbound_departure);
          assert.equal(a.return_arrival,b.return_arrival);
          assert.ok(Math.abs(a.usable_days-b.usable_days)<=.1);
          break;
        case "late":assert.ok(high.return_arrival<low.return_arrival);break;
        case "leave":assert.equal(low.annual_leave_days-high.annual_leave_days,1);break;
        case "length": {
          const [long,short]=a.nights>b.nights?[a,b]:[b,a];
          assert.equal(long.nights-short.nights,1);assert.equal(long.annual_leave_days-short.annual_leave_days,1);
          assert.equal(long.return_date,short.return_date);assert.ok(long.usable_days>short.usable_days);break;}
        default:assert.fail("Unexplained price contrast");
      }
    }
    history.push({question:q,choice:n%3?"a":"b"});
  }
  for(const type of ["length","city","late","leave","season","shoulder"])assert.ok(types.has(type));
});

test("legacy airport decisions are ignored, and skip and undo preserve training",()=>{
  const a=deck([]).cards[0].a;
  const q={kind:"holiday",factor:"airport",batchVersion:10,scale:4,a,b:{...a,airport:"STN",return_airfare_gbp:a.return_airfare_gbp-28}};
  const rows=[{question:q,choice:"a"}];
  const p=snapshot(rows);
  assert.equal(p.choices,0);
  assert.deepEqual(p,snapshot([]));
  assert.deepEqual(p.country_coverage,{});
  const next=deck(rows).cards[0];
  const skipped=[...rows,{question:next,choice:"skip"}];
  assert.deepEqual(snapshot(skipped),p);
  assert.notEqual(deck(skipped).cards[0].id,next.id);
  assert.deepEqual(deck(rows).cards[0],next);
});

test("single-trip rejection changes the booking boundary and midnight arrival carries a penalty",()=>{
  const q=deck([]).cards.find(q=>q.factor==="anchor");
  const score=choice=>rankTrips({profile:snapshot([{question:q,choice}]),holidays:[q.a]}).results[0];
  assert.ok(score("a").score_out_of_10>score("b").score_out_of_10);
  const fact=t=>weekendDecision({...holiday,return_arrival:t,annual_leave_days:2,usable_days:3},profile.weights);
  assert.ok(fact("00:15").score_out_of_10<fact("21:45").score_out_of_10);
});

test("recovers a synthetic traveller’s favourite countries despite flight trade-offs", async()=>{
  const {PRACTICAL,features,utility,learnedProfile}=await import("../lib/desire-model.mjs");
  const truth={...PRACTICAL,"country:italy":1,"country:spain":1,"country:portugal":1,
    "country:germany":-1,fare:1.6};
  const value=t=>t?utility(features(t),truth):-Infinity;
  const answers=[];
  for(let i=0;i<100;i++){
    const question=deck(answers).cards[0];
    const a=value(question.a),b=value(question.b);
    const choice=Math.max(a,b)<0?(question.b?"neither":"b"):a>b?"a":"b";
    answers.push({question,choice});
  }
  const {rankings}=learnedProfile(answers);
  assert.deepEqual(rankings.slice(0,3).map(r=>r.country).sort(),["Italy","Portugal","Spain"]);

});

test("Gatwick and Heathrow have the same fixed £28 advantage over all other London airports",()=>{
  for(const fare of [25,180,220,300]){
    for(const sensitivity of [.8,1.25,2.5]){
      const weights={...profile.weights,fare:sensitivity,"airport:STN":5,"airport:LGW":-5};
      const payload={...profile,weights};
      const baseline=rankTrips({profile:payload,holidays:[{...holiday,return_airfare_gbp:fare+28}]}).results[0];
      for(const code of ["STN","LTN","LCY","SEN"]){
        const other=rankTrips({profile:payload,holidays:[{...holiday,airport:code,return_airfare_gbp:fare}]}).results[0];
        assert.equal(other.score_out_of_10,baseline.score_out_of_10);
        assert.equal(other.return_airfare_gbp,fare);
        assert.equal(other.factors.find(f=>f.label==="London airport").gbp,-28);
      }
      const heathrow=rankTrips({profile:payload,holidays:[{...holiday,airport:"LHR",return_airfare_gbp:fare+28}]}).results[0];
      assert.equal(heathrow.score_out_of_10,baseline.score_out_of_10);
      assert.equal(heathrow.estimated_max_return_gbp,baseline.estimated_max_return_gbp);
      const at=(airport,price)=>weekendDecision({...holiday,airport,return_airfare_gbp:price},weights);
      assert.equal(at("STN",fare).model_utility,at("LGW",fare+28).model_utility);
    }
  }
  const at=airport=>weekendDecision({...holiday,airport},profile.weights);
  assert.equal(at("LGW").estimated_max_return_gbp-at("STN").estimated_max_return_gbp,28);
});

test("training holds Heathrow or Gatwick fixed, including skips and older histories",()=>{
  const first=deck([]).cards[0];
  const old={...first,batchVersion:11,a:{...first.a,airport:"LTN"},b:{...first.b,airport:"LTN"}};
  const previous=[{question:old,choice:"a"},{question:first,choice:"skip"}];
  const allowed=["LGW","LHR"];
  for(const [mode,excluded] of [["mixed",[]],["airport",["LGW"]],["holiday",["LHR"]],["mixed",allowed]]){
    const round=deck(previous,mode,"",excluded);
    assert.equal(round.cards.length,9);
    for(const q of round.cards){
      assert.notEqual(q.factor,"airport");
      assert.ok(allowed.includes(q.a.airport));
      if(excluded.length===1)assert.notEqual(q.a.airport,excluded[0]);
      if(q.b)assert.equal(q.a.airport,q.b.airport);
    }
  }
  assert.equal(snapshot(previous).choices,1);
});

test("same ten offers, different answers change the next questions and booking threshold",()=>{
  const cards=deck([]).cards;
  const rejects=cards.map(question=>({question,choice:question.b?"neither":"b"}));
  const accepts=cards.map(question=>({question,choice:"a"}));
  const partial=deck(rejects.slice(0,9));
  assert.deepEqual(partial.cards,[cards[9]]);
  const cautious=deck(rejects),keen=deck(accepts);
  assert.equal(cautious.stats.batch,1);
  assert.ok(cautious.stats.ceiling<keen.stats.ceiling);
  const boundary=round=>round.cards.find(q=>q.factor==="anchor").a.return_airfare_gbp;
  assert.ok(boundary(cautious)<boundary(keen));
  const pairs=round=>round.cards.filter(q=>q.b).map(q=>[q.a.destination_id,q.b.destination_id]);
  assert.notDeepEqual(pairs(cautious),pairs(keen));
  assert.deepEqual(deck(rejects).cards,cautious.cards);
});

test("dates within one season have the same desirability when the itinerary matches",()=>{
  const weekends=[["03-05","03-08"],["04-02","04-05"],["05-07","05-10"]];
  const current=snapshot([{question:{...deck([]).cards.find(q=>q.factor==="season")},choice:"b"}]);
  const older={...current,weights:{...profile.weights,"pattern:city:0":.4,"month:lisbon:1":1.9}};
  for(const input of [current,older]){
    const {results}=rankTrips({profile:input,holidays:weekends.map(([depart,back])=>({
      ...holiday,departure_date:"2027-"+depart,return_date:"2027-"+back,
      usable_days:3.5,annual_leave_days:2
    }))});
    assert.ok(results.every(row=>row.season==="spring"));
    assert.equal(new Set(results.map(row=>row.score_out_of_10)).size,1);
    assert.equal(new Set(results.map(row=>row.estimated_max_return_gbp)).size,1);
  }
});

test("seasonal priors allow warm winter trips, shoulder seasons and equal northern peaks",()=>{
  const value=(destination,month,weights=profile.weights)=>weekendDecision({
    ...holiday,departure_date:undefined,return_date:undefined,destination,month,
    annual_leave_days:2,usable_days:3.5,flight_duration_hours:3
  },weights).model_utility;
  for(const d of ["Madeira","Marrakech","Tenerife"]){
    assert.ok(value(d,1)>value(d,7));
    assert.ok(value(d,4)>value(d,7));
    assert.ok(value(d,10)>value(d,7));
  }
  for(const d of ["Reykjavík","Copenhagen"])assert.equal(value(d,1),value(d,7));
  assert.ok(value("Rome",7)>value("Rome",1));
  const winter={...deck([]).cards.find(q=>q.factor==="season").a,
    destination:"Copenhagen",destination_id:"copenhagen",country:"Denmark",month:1,season:"winter"};
  const summer={...winter,month:7,season:"summer"};
  const question={a:winter,b:summer,kind:"season",factor:"season",batchVersion:13,scale:4};
  const fitted=fit(Array.from({length:3},()=>({question,choice:"a"}))).weights;
  assert.ok(value("Copenhagen",1,fitted)>value("Copenhagen",7,fitted));
});


test("typical highs cover the destination catalogue and use the travel month",()=>{
  for(const {id} of DESTINATIONS){
    for(let month=1;month<=12;month++){
      assert.ok(Number.isFinite(typicalHighC(id,month)),[id,month].join(" "));
    }
  }
  assert.equal(typicalHighC("unknown",6),null);
  assert.equal(typicalHighC("madeira",13),null);
  assert.ok(typicalHighC("madeira",1)>typicalHighC("reykjavik",1));
  const dates=[["2027-03-05","2027-03-08"],["2027-05-07","2027-05-10"]];
  const results=rankTrips({profile,holidays:dates.map(([departure_date,return_date])=>({
    ...holiday,departure_date,return_date,annual_leave_days:2,usable_days:3
  }))}).results;
  assert.ok(results[0].typical_high_c<results[1].typical_high_c);
  assert.equal(results[0].score_out_of_10,results[1].score_out_of_10);
});

test("the fixed departure curve favours late morning and weekday after-work trips",()=>{
  const penalty=(time,date=holiday.departure_date)=>outboundPenaltyGbp({outbound_departure:time,departure_date:date});
  for(const time of ["11:00","11:15","11:30"])assert.equal(penalty(time),0);
  assert.equal(penalty("09:00"),25);
  assert.ok(penalty("08:00")>2*penalty("09:00"));
  assert.ok(penalty("14:00")<penalty("16:00"));
  assert.ok(penalty("20:00")<penalty("16:00"));
  assert.ok(penalty("20:00","2027-05-15")>penalty("16:00","2027-05-15"));
  const leave=out=>calculateTime("2027-05-13","2027-05-16","15:00","17:00",out,"20:00").leave;
  assert.equal(leave("18:59")-leave("19:00"),1);
  const score=(time,fare)=>weekendDecision({...holiday,outbound_departure:time,annual_leave_days:2,usable_days:3.5,return_airfare_gbp:fare},profile.weights);
  assert.equal(score("09:00",35).model_utility,score("11:15",60).model_utility);
  assert.equal(score("09:00",35).factors.find(f=>f.label==="Outbound departure").gbp,-25);
  const legacy={...profile,weights:{...profile.weights,early:.26,dawn:.3,awkwardStart:.08}};
  assert.equal(rankTrips({profile:legacy,holidays:[holiday]}).results[0].score_out_of_10,rankTrips({profile,holidays:[holiday]}).results[0].score_out_of_10);
});

test("a same-country preference updates city premiums independently",()=>{
  const initial=learnedProfile([]).cityRankings;
  const baseline=id=>initial.find(row=>row.id===id);
  assert.ok(baseline("rome").preference_gbp>baseline("milan").preference_gbp);
  assert.equal(baseline("ljubljana").choices,0);
  const question=deck([]).cards.find(q=>q.factor==="city");
  const rows=[{question,choice:"a"}];
  const summary=learnedProfile(rows);
  const city=id=>summary.cityRankings.find(r=>r.id===id);
  assert.equal(city(question.a.destination_id).choices,1);
  assert.equal(city(question.b.destination_id).choices,1);
  assert.deepEqual(summary.coverage,{});
  const a=city(question.a.destination_id),b=city(question.b.destination_id);
  assert.ok(a.preference_gbp>b.preference_gbp);
  assert.equal(a.country,b.country);
});

test("late landing curve steepens after 23:00 and handles the work morning after midnight",()=>{
 const score=(time,date="2027-05-17")=>weekendDecision({...holiday,return_date:date,return_arrival:time,annual_leave_days:2,usable_days:3},profile.weights);
 const at=t=>score(t).model_utility;
 assert.ok(at("23:00")-at("23:50")>at("22:00")-at("23:00"));
 assert.ok(score("23:50").model_utility<score("23:50","2027-05-15").model_utility);
 assert.equal(score("00:10","2027-05-18").late_before_work,true);
 assert.equal(score("00:10","2027-05-16").late_before_work,false);
 assert.ok(score("00:10","2027-05-18").model_utility<at("23:50"));
 assert.equal(score("01:10").eligible,false);
});

test("three and four leave days can win independently on separate profiles",()=>{
 const pair=deck([]).cards.find(q=>q.factor==="length");
 const [short,long]=pair.a.nights<pair.b.nights?[pair.a,pair.b]:[pair.b,pair.a];
 assert.equal(short.annual_leave_days,3);
 assert.equal(long.annual_leave_days,4);
 assert.equal(long.nights,6);
 assert.equal(short.return_airfare_gbp,long.return_airfare_gbp);
 const holidays=["2027-05-12","2027-05-11"].map(departure_date=>({...holiday,departure_date,return_date:"2027-05-17",outbound_departure:"19:15",outbound_arrival:"22:00"}));
 for(const preferred of [short,long]){
   const rows=Array.from({length:6},()=>({question:pair,choice:pair.a===preferred?"a":"b"}));
   const results=rankTrips({profile:snapshot(rows),holidays}).results;
   assert.ok(results.every(r=>r.eligible));
   assert.equal(results[0].annual_leave_days,preferred.annual_leave_days);
   assert.ok(results[0].score_out_of_10>results[1].score_out_of_10);
 }
});

test("farther routes rotate with five nights and London weekday leave calculated from dates",()=>{
 const rows=[],seen=new Set(),routes=new Set();
 for(let n=0;n<10;n++){
   const cards=deck(rows).cards;
   for(const q of cards){
     for(const t of [q.a,q.b].filter(Boolean)){
       seen.add(t.destination);
       const {annual_leave_days,usable_days,...raw}=t;
       const scored=weekendDecision(raw,profile.weights);
       assert.equal(scored.annual_leave_days,annual_leave_days);
       assert.equal(scored.usable_days,usable_days);
       assert.ok(scored.eligible);
       if(t.flight_duration_hours>=4.5)assert.ok(t.nights>=5);
       if(q.factor==="distance"&&t.flight_duration_hours>=4){
          assert.ok(t.nights>=5);routes.add(t.destination);
       }
     }
     rows.push({question:q,choice:"a"});
   }
 }
 assert.ok(routes.size>=9);
 assert.ok(seen.size>=90);
});
