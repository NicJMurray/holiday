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
