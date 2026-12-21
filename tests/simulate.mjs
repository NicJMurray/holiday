// Deterministic model sanity check. The simulated travellers use the same
// utility family as the fit, so these results cannot estimate human accuracy.
import { deck, fit, PRACTICAL, features, utility, slug, SHORT_DESTINATIONS } from "../lib/desire-model.mjs";

let seed = 54321;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
}

// Generate separate evaluation scenarios without looking at the training deck.
const offers = Array.from({length:600}, () => {
  const d = SHORT_DESTINATIONS[Math.floor(random()*SHORT_DESTINATIONS.length)];
  const leave = 1 + Math.floor(3*random());
  return features({
    destination_id:d.id, destination:d.name, country:d.country, region:d.region, type:d.type,
    month:Math.ceil(random()*12), airport:"LGW", annual_leave_days:leave,
    usable_days:2.5+.5*(leave-1)+random()*.6, flight_duration_hours:d.hours,
    return_airfare_gbp:Math.round(38+random()*75),
    outbound_departure:random()<.2?"08:00":"10:00", return_arrival:random()<.2?"23:30":"20:00"
  });
});

const countries = new Set(SHORT_DESTINATIONS.map(d=>d.country));
const travellers = 12;
let bookings = 0, rankings = 0, rejections = 0, otherAirports = 0;
for(let person=0; person<travellers; person++){
  const truth = {...PRACTICAL, intercept:.6+random(), leave:.16+random()*.64,
    fare:1+random()*1.2, early:random()*.7, late:random()*.65};
  for(const c of countries) truth["country:"+slug(c)] = (random()+random()-1)*1.6;
  const answers = [];
  for(let round=0; round<10; round++){
    for(const question of deck(answers).cards){
      const a = utility(features(question.a),truth);
      const b = question.b ? utility(features(question.b),truth) : -Infinity;
      const choice = Math.max(a,b)<0 ? (question.b?"neither":"b") : a>b?"a":"b";
      if(choice==="neither") rejections++;
      if([question.a,question.b].some(t=>t&&!["LGW","LHR"].includes(t.airport))) otherAirports++;
      answers.push({question,choice});
    }
  }
  const {weights} = fit(answers);
  offers.forEach((x,i)=>{
    const y = offers[(i+69)%offers.length];
    if((utility(x,weights)>=0)===(utility(x,truth)>=0)) bookings++;
    if((utility(x,weights)>utility(y,weights))===(utility(x,truth)>utility(y,truth))) rankings++;
  });
}
const percent = n => (100*n/(travellers*offers.length)).toFixed(2)+"%";
console.log({travellers,offersPerTraveller:offers.length,bookingAgreement:percent(bookings),
  rankingAgreement:percent(rankings),neitherPerTraveller:rejections/travellers,otherAirports});
