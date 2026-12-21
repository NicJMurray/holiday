import test from "node:test";
import assert from "node:assert/strict";
import { deck, fit, weekendDecision } from "../lib/desire-model.mjs";
import { rankTrips, snapshot } from "../lib/atlas.mjs";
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
    {...holiday,annual_leave_days:4},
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
  assert.ok(counts.airport>=5 && counts.distance>=5 && counts.anchor+counts.audit>=10);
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
      assert.ok(t.outbound_departure>="08:00");
      assert.ok(t.usable_days>=2.5);
      assert.ok(t.annual_leave_days<=3);
    }
    if(b&&a.destination!==b.destination){
      assert.equal(a.airport,b.airport);
      assert.equal(a.departure_date,b.departure_date);
      assert.equal(a.return_date,b.return_date);
    }else if(b){
      const [high,low]=a.return_airfare_gbp>b.return_airfare_gbp?[a,b]:[b,a];
      assert.ok(high.return_airfare_gbp-low.return_airfare_gbp>=10);
      switch(factor){
        case "airport":assert.notEqual(a.airport,b.airport);break;
        case "season":assert.ok(Math.abs(a.month-b.month)>=3);break;
        case "early":assert.ok(high.outbound_departure>low.outbound_departure);break;
        case "late":assert.ok(high.return_arrival<low.return_arrival);break;
        case "leave":assert.equal(low.annual_leave_days-high.annual_leave_days,1);break;
        case "length":
          assert.equal(high.nights-low.nights,1);
          assert.equal(high.annual_leave_days-low.annual_leave_days,1);
          assert.ok(high.usable_days>low.usable_days);break;
        default:assert.fail("Unexplained price contrast");
      }
    }
    history.push({question:q,choice:n%3?"a":"b"});
  }
  for(const type of ["length","early","late","leave","season","airport"])assert.ok(types.has(type));
});

test("one-airport decision cannot qualify a country, and skip and undo preserve training",()=>{
  const q=deck([]).cards.find(q=>q.factor==="airport");
  const rows=[{question:q,choice:"a"}];
  const p=snapshot(rows);
  assert.equal(p.choices,1);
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

test("recovers a synthetic traveller’s favourite countries despite flight and airport trade-offs", async()=>{
  const {PRACTICAL,features,utility,learnedProfile}=await import("../lib/desire-model.mjs");
  const truth={...PRACTICAL,"country:italy":1,"country:spain":1,"country:portugal":1,
    "country:germany":-1,"airport:STN":-.5,"airport:LTN":-.6,"airport:LHR":.3,"airport:LGW":.35,fare:1.6};
  const value=t=>t?utility(features(t),truth):-Infinity;
  const answers=[];
  for(let i=0;i<100;i++){
    const question=deck(answers).cards[0];
    const a=value(question.a),b=value(question.b);
    const choice=Math.max(a,b)<0?(question.b?"neither":"b"):a>b?"a":"b";
    answers.push({question,choice});
  }
  const {rankings,airports}=learnedProfile(answers);
  assert.deepEqual(rankings.slice(0,3).map(r=>r.country).sort(),["Italy","Portugal","Spain"]);
  assert.deepEqual(airports.slice(0,2).map(r=>r.code).sort(),["LGW","LHR"]);
});
