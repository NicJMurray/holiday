import {typicalHighC} from './typical-temperature.mjs';
import {costTier,knownCostCountry} from './local-cost.mjs';
import {timing,fareBand,SEASONS,SEASON_MONTHS,seasonOf,monthForSeason} from './travel-calendar.mjs';
/* Weekend Atlas: regularised revealed-preference model. No live travel data. */
export const VERSION='1.6', TARGET=100;
export const DEFAULT_SETTINGS={min_usable_days:2.5,max_airfare_gbp:300,enforce_limits:true,score_threshold:8};
export const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
export {SEASONS,seasonOf};
export const slug=x=>String(x||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const raw=[
['Milan','Italy','capital','Northern Italy',2],['Florence','Italy','capital','Central Italy',2.2],['Rome','Italy','capital','Central Italy',2.5],['Venice','Italy','small','Northern Italy',2.2],['Bologna','Italy','small','Northern Italy',2.1],['Naples','Italy','capital','Southern Italy',2.8],['Palermo','Italy','capital','Sicily',3],['Catania','Italy','small','Sicily',3],['Bari','Italy','small','Southern Italy',2.8],['Sardinia','Italy','beach','Italian islands',2.7],['Kotor','Montenegro','small','Montenegrin coast',2.8],['Budva','Montenegro','beach','Montenegrin coast',2.8],['Podgorica','Montenegro','small','Montenegro inland',2.8],['Athens','Greece','capital','Mainland Greece',3.8],['Corfu','Greece','beach','Greek islands',3.2],['Crete','Greece','beach','Greek islands',4],['Rhodes','Greece','beach','Greek islands',4],['Santorini','Greece','beach','Greek islands',4],['Thessaloniki','Greece','capital','Mainland Greece',3.4],['Lisbon','Portugal','capital','Portugal mainland',2.8],['Porto','Portugal','small','Portugal mainland',2.4],['Faro','Portugal','beach','Algarve',2.8],['Madeira','Portugal','beach','Atlantic islands',3.8],['Barcelona','Spain','capital','Spain mainland',2.2],['Madrid','Spain','capital','Spain mainland',2.3],['Seville','Spain','small','Andalusia',2.8],['Valencia','Spain','capital','Spain mainland',2.4],['Málaga','Spain','beach','Andalusia',2.7],['Granada','Spain','small','Andalusia',2.7],['Mallorca','Spain','beach','Balearic islands',2.5],['Tenerife','Spain','beach','Canary islands',4.4],['Paris','France','capital','France',1.3],['Lyon','France','capital','France',1.7],['Nice','France','beach','French Riviera',2],['Marseille','France','capital','French Riviera',2],['Bordeaux','France','small','France',1.7],['Amsterdam','Netherlands','capital','Benelux',1.2],['Brussels','Belgium','capital','Benelux',1.2],['Bruges','Belgium','small','Benelux',1.2],['Ghent','Belgium','small','Benelux',1.2],['Berlin','Germany','metro','Germany',1.8],['Munich','Germany','capital','Germany',1.9],['Hamburg','Germany','capital','Germany',1.7],['Vienna','Austria','capital','Central Europe',2.2],['Salzburg','Austria','small','Alps',2],['Prague','Czechia','capital','Central Europe',2],['Budapest','Hungary','capital','Central Europe',2.4],['Kraków','Poland','small','Central Europe',2.3],['Warsaw','Poland','capital','Central Europe',2.5],['Gdańsk','Poland','small','Baltic coast',2.2],['Copenhagen','Denmark','capital','Scandinavia',1.8],['Stockholm','Sweden','capital','Scandinavia',2.4],['Oslo','Norway','capital','Scandinavia',2.1],['Bergen','Norway','small','Norwegian fjords',2],['Reykjavík','Iceland','small','Iceland',3.2],['Helsinki','Finland','capital','Nordic cities',2.9],['Tallinn','Estonia','small','Baltics',2.8],['Riga','Latvia','small','Baltics',2.7],['Vilnius','Lithuania','small','Baltics',2.8],['Dubrovnik','Croatia','small','Adriatic coast',2.6],['Split','Croatia','small','Adriatic coast',2.5],['Zagreb','Croatia','capital','Balkans inland',2.3],['Ljubljana','Slovenia','small','Balkans inland',2.2],['Lake Bled','Slovenia','small','Alps',2.2],['Sarajevo','Bosnia and Herzegovina','capital','Balkans inland',2.6],['Mostar','Bosnia and Herzegovina','small','Balkans inland',2.8],['Belgrade','Serbia','capital','Balkans inland',2.7],['Tirana','Albania','capital','Balkans inland',3],['Sarandë','Albania','beach','Albanian coast',3],['Skopje','North Macedonia','small','Balkans inland',3],['Sofia','Bulgaria','capital','Balkans inland',3],['Plovdiv','Bulgaria','small','Balkans inland',3],['Bucharest','Romania','capital','Balkans inland',3],['Brașov','Romania','small','Carpathians',3],['Istanbul','Türkiye','metro','Marmara',4],['Izmir','Türkiye','capital','Turkish coast',4],['Antalya','Türkiye','beach','Turkish coast',4.2],['Cappadocia','Türkiye','small','Anatolia',4.5],['Tbilisi','Georgia','capital','Caucasus',5],['Batumi','Georgia','beach','Caucasus',5],['Kutaisi','Georgia','small','Caucasus',4.8],['Yerevan','Armenia','capital','Caucasus',5],['Baku','Azerbaijan','capital','Caucasus',5.5],['Marrakech','Morocco','capital','Morocco',3.6],['Essaouira','Morocco','beach','Morocco Atlantic coast',3.6],['Tangier','Morocco','small','Morocco',3.2],['Tunis','Tunisia','capital','North Africa',3],['Cairo','Egypt','metro','Egypt',5],['Paphos','Cyprus','beach','Cyprus',4.5],['Larnaca','Cyprus','beach','Cyprus',4.5],['Valletta','Malta','small','Malta',3.2],['Dublin','Ireland','capital','Ireland',1.3],['Galway','Ireland','small','Ireland',1.4],['Edinburgh','United Kingdom','small','Scotland',1.4],['Zurich','Switzerland','capital','Alps',1.8],['Geneva','Switzerland','small','Alps',1.7],['Luxembourg','Luxembourg','small','Benelux',1.2],['Chamonix','France','small','Alps',1.7],['All Greek islands','Greece','beach','Greek islands',3.6],['Montenegrin coast','Montenegro','beach','Montenegrin coast',2.8]
];
raw.push(...[["Sydney", "Australia", "metro", "", 23.0], ["Melbourne", "Australia", "metro", "", 23.0], ["New York", "United States", "metro", "", 9.0], ["Boston", "United States", "metro", "", 9.0], ["Chicago", "United States", "metro", "", 9.0], ["Miami", "United States", "metro", "", 9.0], ["San Francisco", "United States", "metro", "", 9.0], ["Los Angeles", "United States", "metro", "", 9.0], ["New Orleans", "United States", "metro", "", 9.0], ["Washington DC", "United States", "metro", "", 9.0], ["Vancouver", "Canada", "metro", "", 9.0], ["Toronto", "Canada", "metro", "", 9.0], ["Montr\u00e9al", "Canada", "metro", "", 9.0], ["Rio de Janeiro", "Brazil", "metro", "", 12.0], ["S\u00e3o Paulo", "Brazil", "metro", "", 12.0], ["Salvador", "Brazil", "metro", "", 12.0], ["Buenos Aires", "Argentina", "metro", "", 14.0], ["Santiago", "Chile", "metro", "", 15.0], ["Lima", "Peru", "metro", "", 13.0], ["Cusco", "Peru", "metro", "", 13.0], ["Bogot\u00e1", "Colombia", "metro", "", 11.0], ["Cartagena", "Colombia", "metro", "", 11.0], ["Medell\u00edn", "Colombia", "metro", "", 11.0], ["Mexico City", "Mexico", "metro", "", 12.0], ["Oaxaca", "Mexico", "metro", "", 12.0], ["Cape Town", "South Africa", "metro", "", 11.0], ["Johannesburg", "South Africa", "metro", "", 11.0], ["Nairobi", "Kenya", "metro", "", 9.0], ["Mombasa", "Kenya", "metro", "", 9.0], ["Dakar", "Senegal", "small", "", 6.0], ["Accra", "Ghana", "metro", "", 7.0], ["Tokyo", "Japan", "metro", "", 14.0], ["Kyoto", "Japan", "metro", "", 14.0], ["Osaka", "Japan", "metro", "", 14.0], ["Delhi", "India", "metro", "", 9.0], ["Mumbai", "India", "metro", "", 9.0], ["Goa", "India", "metro", "", 9.0], ["Bangkok", "Thailand", "metro", "", 12.0], ["Chiang Mai", "Thailand", "metro", "", 12.0], ["Hanoi", "Vietnam", "metro", "", 13.0], ["Ho Chi Minh City", "Vietnam", "metro", "", 13.0], ["Seoul", "South Korea", "metro", "", 12.0], ["Auckland", "New Zealand", "metro", "", 25.0], ["Bali", "Indonesia", "metro", "", 16.0], ["Singapore", "Singapore", "metro", "", 13.0], ["Colombo", "Sri Lanka", "metro", "", 11.0], ["Taipei", "Taiwan", "metro", "", 14.0], ["Turin", "Italy", "small", "", 2.3], ["Verona", "Italy", "small", "", 2.3], ["Pisa", "Italy", "small", "", 2.3], ["Trieste", "Italy", "small", "", 2.3], ["Cagliari", "Italy", "small", "", 2.3], ["Genoa", "Italy", "small", "", 2.3], ["Parma", "Italy", "small", "", 2.3], ["Lecce", "Italy", "small", "", 2.3], ["Bergamo", "Italy", "small", "", 2.3], ["Bilbao", "Spain", "small", "", 2.5], ["San Sebasti\u00e1n", "Spain", "small", "", 2.5], ["Alicante", "Spain", "small", "", 2.5], ["Ibiza", "Spain", "small", "", 2.5], ["C\u00f3rdoba", "Spain", "small", "", 2.5], ["Santiago de Compostela", "Spain", "small", "", 2.5], ["Zaragoza", "Spain", "small", "", 2.5], ["Menorca", "Spain", "small", "", 2.5], ["Strasbourg", "France", "small", "", 1.8], ["Nantes", "France", "small", "", 1.8], ["Toulouse", "France", "small", "", 1.8], ["Lille", "France", "small", "", 1.8], ["Carcassonne", "France", "small", "", 1.8], ["Montpellier", "France", "small", "", 1.8], ["Biarritz", "France", "small", "", 1.8], ["Cologne", "Germany", "small", "", 1.6], ["Dresden", "Germany", "small", "", 1.6], ["Leipzig", "Germany", "small", "", 1.6], ["Nuremberg", "Germany", "small", "", 1.6], ["Frankfurt", "Germany", "small", "", 1.6], ["Wroc\u0142aw", "Poland", "small", "", 2.1], ["Pozna\u0144", "Poland", "small", "", 2.1], ["\u0141\u00f3d\u017a", "Poland", "small", "", 2.1], ["Katowice", "Poland", "small", "", 2.1], ["Kos", "Greece", "small", "Greek islands", 3.6], ["Naxos", "Greece", "small", "Greek islands", 3.6], ["Mykonos", "Greece", "small", "Greek islands", 3.6], ["Chania", "Greece", "small", "Greek islands", 3.6], ["Kefalonia", "Greece", "small", "Greek islands", 3.6], ["Zakynthos", "Greece", "small", "Greek islands", 3.6], ["Varna", "Bulgaria", "small", "", 3.3], ["Burgas", "Bulgaria", "small", "", 3.3], ["Bratislava", "Slovakia", "small", "", 2.3], ["Ko\u0161ice", "Slovakia", "small", "", 2.3], ["Cluj-Napoca", "Romania", "small", "", 2.6], ["Sibiu", "Romania", "small", "", 2.6], ["Timi\u0219oara", "Romania", "small", "", 2.6], ["Chi\u0219in\u0103u", "Moldova", "small", "", 3.1], ["Pristina", "Kosovo", "small", "", 3.0], ["Pula", "Croatia", "small", "", 2.4], ["Zadar", "Croatia", "small", "", 2.4], ["Rotterdam", "Netherlands", "small", "", 1.1], ["Eindhoven", "Netherlands", "small", "", 1.1], ["Utrecht", "Netherlands", "small", "", 1.1], ["Gothenburg", "Sweden", "small", "", 2.0], ["Malm\u00f6", "Sweden", "small", "", 2.0], ["Troms\u00f8", "Norway", "small", "", 2.7], ["Stavanger", "Norway", "small", "", 2.7], ["Rovaniemi", "Finland", "small", "", 3.4], ["Aarhus", "Denmark", "small", "", 1.7], ["Billund", "Denmark", "small", "", 1.7], ["Agadir", "Morocco", "small", "", 3.5], ["Fes", "Morocco", "small", "", 3.5], ["Rabat", "Morocco", "small", "", 3.5]]);
raw.push(
 ['Amman','Jordan','capital','Levant',5.3],['Sal','Cape Verde','beach','Atlantic islands',6.2],
 ['Hurghada','Egypt','beach','Red Sea',5.5],['Sharm el-Sheikh','Egypt','beach','Red Sea',5.5],['Luxor','Egypt','small','Nile',5.6],
 ['Ponta Delgada','Portugal','small','Azores',4.1],['Lanzarote','Spain','beach','Canary islands',4.2],
 ['Gran Canaria','Spain','beach','Canary islands',4.4],['Fuerteventura','Spain','beach','Canary islands',4.3],
 ['Dalaman','Türkiye','beach','Turkish coast',4.1],['Bodrum','Türkiye','beach','Turkish coast',4],
 ['Casablanca','Morocco','capital','Atlantic coast',3.4],['Djerba','Tunisia','beach','Tunisia',3.3],
 ['Algiers','Algeria','capital','North Africa',2.9],['Gibraltar','Gibraltar','small','Iberia',2.9],
 ['Cork','Ireland','small','Ireland',1.4],
 ['Innsbruck','Austria','small','Alps',2],['Basel','Switzerland','small','Switzerland',1.6],
 ['Düsseldorf','Germany','capital','Rhineland',1.4],['Stuttgart','Germany','small','Germany',1.7],
 ['Bremen','Germany','small','Germany',1.4],
 ['Kaunas','Lithuania','small','Baltics',2.6],['Brno','Czechia','small','Moravia',2],
 ['Iași','Romania','small','Moldavia',3.1],['Ohrid','North Macedonia','small','Lake Ohrid',3],
 ['Rijeka','Croatia','small','Adriatic coast',2.3],['Olbia','Italy','beach','Sardinia',2.6],
 ['Brindisi','Italy','small','Puglia',2.9],['Alghero','Italy','beach','Sardinia',2.5],
 ['Girona','Spain','small','Catalonia',2],['Santander','Spain','small','Cantabria',2],
 ['La Rochelle','France','small','Atlantic coast',1.5],['Brest','France','small','Brittany',1.3],
);
export const DESTINATIONS=raw.map(([name,country,type,region,hours])=>({id:slug(name),name,country,type,region,hours}));
const byId=new Map(DESTINATIONS.map(d=>[d.id,d]));
const aliases={'turkey':'turkiye','krakow':'krakow','reykjavik':'reykjavik','malaga':'malaga','zurich':'zurich','greek-islands':'all-greek-islands','tivat':'kotor','santorini-island':'santorini'};
export function destination(name,country='',region='',type=''){
 const id=slug(name);const found=byId.get(aliases[id]||id);
 if(found)return found;
 let c=String(country||'').trim();if(slug(c)==='turkey')c='Türkiye';
 return {id:id||'unknown',name:String(name||'Unknown').trim(),country:c||'Unknown',region:String(region||'').trim(),type:['small','capital','metro','beach'].includes(type)?type:'capital',hours:null,unknown:true};
}
const peaks={small:4,capital:6,metro:8,beach:5},drops={small:.36,capital:.13,metro:.09,beach:.56};
const sigmoid=x=>x>=0?1/(1+Math.exp(-x)):Math.exp(x)/(1+Math.exp(x));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=(v,f=0)=>typeof v==='number'&&Number.isFinite(v)?v:f;
const clean=v=>typeof v==='string'?v.trim().slice(0,120):'';
const money=v=>Math.round(v*100)/100;
const isDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const hour=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?Number(v.slice(0,2))+Number(v.slice(3))/60:null;
const daysBetween=(start,end)=>Math.round((Date.parse(end+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/86400000);
const TRAINING_AIRPORTS=['LGW','LHR'];
export const LONDON_AIRPORTS=[...TRAINING_AIRPORTS,'STN','LTN','LCY','SEN'];
export const AIRPORT_PREMIUM_GBP=28;
// An extra £28 of equivalent inconvenience for the other London airports.
// Putting it on the fare axis also preserves the premium under nonlinear
// fare sensitivity and when the learned price coefficient changes.
export const airportPenalty=code=>LONDON_AIRPORTS.includes(code)&&!TRAINING_AIRPORTS.includes(code)?AIRPORT_PREMIUM_GBP:0;
const relevant=r=>r.question?.factor!=='airport';
const AFTER_WORK_HOUR=19;
const IDEAL_OUTBOUND_HOUR=11.25;
const outboundPenaltyCurve=[
 [0,150],[7,105],[8,70],[9,25],[10,8],[11,0],[11.5,0],
 [12.5,5],[14,19],[15.5,33],[17,44],[18.5,52],[23.99,84]
];
const workdayEveningCurve=[
 [17,44],[18.5,39],[19,20],[19.5,10],[20,8],[21,17],[22,36],[23.99,82]
];
function isWorkday(date){
 if(!isDate(date))return false;
 const day=new Date(date).getUTCDay();
 return day>=1&&day<=5;
}
export function outboundPenaltyGbp(trip){
 const time=hour(trip.outbound_departure);
 if(time===null)return 0;
 const curve=time>=17&&isWorkday(trip.departure_date)?workdayEveningCurve:outboundPenaltyCurve;
 for(let i=1;i<curve.length;i++){
  const [right,cost]=curve[i];
  if(time>right)continue;
  const [left,previous]=curve[i-1];
  return previous+(cost-previous)*(time-left)/(right-left);
 }
 return curve.at(-1)[1];
}
// Clock times before 06:00 belong to the preceding travel evening.
// return_date is always the date the flight actually lands in London.
function lateHours(time){
 const h=hour(time);
 return h===null?0:Math.max(0,(h<6?h+24:h)-23);
}
export function returnContext(t){
 const after=lateHours(t.return_arrival);
 const overnight=(hour(t.return_arrival)??12)<6;
 const beforeWork=isDate(t.return_date)&&isWorkday(plusDate(t.return_date,overnight?0:1));
 return {after,beforeWork};
}
function arrivalCosts(t){
 const {after,beforeWork}=returnContext(t);
 // Keep a modest minimum cost even for profiles with few or no late flights.
 // The learned evening slope and recovery term can change independently.
 return {home:20*after,away:20*lateHours(t.outbound_arrival),recovery:beforeWork?Math.min(1.5,after):0};
}
export function calculateTime(dep,ret,arrival,departure,out,back){
 if(!isDate(dep)||!isDate(ret))return {nights:null,days:null,leave:null};
 let n=daysBetween(dep,ret);if(n<0||n>90)return {nights:null,days:null,leave:null};
 const a=hour(arrival),d=hour(departure),o=hour(out),r=hour(back);
 let usable=null;
 if(a!==null&&d!==null){
  const overlap=(start,end)=>Math.max(0,Math.min(21,end)-Math.max(9,start))/12;
  usable=n===0?overlap(a+1.5,d-1.5):overlap(a+1.5,21)+Math.max(0,n-1)+overlap(9,d-1.5);
  usable=Math.round(usable*100)/100;
 }
 let leave=0;for(let i=0;i<=n;i++){let dt=new Date(Date.parse(dep+'T00:00:00Z')+i*86400000),wd=dt.getUTCDay();
  if(wd!==0&&wd!==6&&!(i===0&&o!==null&&o>=AFTER_WORK_HOUR)&&!(i===n&&r!==null&&r<=8))leave++;}
 return {nights:n,days:usable,leave};
}
export function normaliseTrip(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Provide a holiday object.');
 const name=clean(raw.destination);if(!name)throw new Error('Destination is required.');
 const d=destination(name,clean(raw.country),clean(raw.region),clean(raw.destination_type));
 const assumptions=[],warnings=[];
 const dep=clean(raw.departure_date),ret=clean(raw.return_date);
 if(dep&&!isDate(dep))throw new Error('Departure date must be a valid YYYY-MM-DD date.');
 if(ret&&!isDate(ret))throw new Error('Return date must be a valid YYYY-MM-DD date.');
 if(dep&&ret&&(daysBetween(dep,ret)<0||daysBetween(dep,ret)>90))throw new Error('Return date must be within 90 days after departure.');
 if(!dep&&!raw.month&&!SEASONS.includes(raw.season))assumptions.push('Season missing — summer assumed.');
 let month=dep?Number(dep.slice(5,7)):num(raw.month,monthForSeason(raw.season));if(!Number.isInteger(month)||month<1||month>12){month=6;assumptions.push('Month missing — June assumed for seasonal estimates.');}
 const times={};for(const k of ['outbound_departure','outbound_arrival','return_departure','return_arrival']){
   const v=clean(raw[k]);if(v&&hour(v)===null)throw new Error(k+' must be HH:MM (24-hour local time).');times[k]=v||null;
 }
 const est=calculateTime(dep,ret,times.outbound_arrival,times.return_departure,times.outbound_departure,times.return_arrival);
 if(est.nights>0&&times.outbound_arrival&&times.return_departure){
  const overnightOut=times.outbound_departure&&times.outbound_arrival<times.outbound_departure?1:0;
  const overnightBack=times.return_arrival&&times.return_arrival<times.return_departure?1:0;
  if(overnightOut||overnightBack){
   const corrected=calculateTime(plusDate(dep,overnightOut),plusDate(ret,-overnightBack),times.outbound_arrival,times.return_departure,null,null);
   est.days=corrected.days;est.nights=corrected.nights;assumptions.push('Overnight flight inferred from clock times. Check usable days for time zone changes.');
  }
 }
 function number(k,f,min,max,missingNote){
  let v=raw[k];if(v!==undefined&&v!==null&&v!==''){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw new Error(k+' must be a number between '+min+' and '+max+'.');return v;}
  if(missingNote)assumptions.push(missingNote);return f;
 }
 if(d.unknown&&d.country==='Unknown')assumptions.push('Unrecognised destination; supply country for country-level learning. Default city duration curve used.');
 let days=number('usable_days',est.days??4,0,90,est.days!==null?'Usable days estimated from arrival/return departure (09:00–21:00 sightseeing window, 90min transfer at both ends).':'Usable days missing — assumed 4.');
 let nights=est.nights??number('nights',Math.max(0,Math.ceil(days)-1),0,90,!dep||!ret?'Nights estimated from usable days.':'');
 let leave=number('annual_leave_days',est.leave??2,0,90,est.leave!==null?'Leave estimated from London weekdays; bank holidays/work schedule not included.':'Leave missing — assumed 2 days.');
 const band=clean(raw.airport).toUpperCase()==='EUROSTAR'?null:fareBand({...d,month:monthForSeason(seasonOf(month)),airport:clean(raw.airport).toUpperCase()||'LGW'});
 const assumed=band?Math.round(band[0]+.12*(band[1]-band[0])):80;
 let airfare=number('return_airfare_gbp',assumed,0,10000,'Airfare missing — assumed £'+assumed+' for a budget return. Verify before booking.');
 if(d.unknown&&!knownCostCountry(d.country))assumptions.push('No local price band available. Medium used as a neutral starting point.');
 let duration=number('flight_duration_hours',d.hours??2.5,0,30,'Flight duration missing — illustrative estimate used.');
 let airport=clean(raw.airport).toUpperCase()||'LGW';if(!raw.airport)assumptions.push('Airport missing — Gatwick assumed.');
 if(!times.outbound_departure||!times.return_arrival)assumptions.push('Outbound departure or UK return arrival missing — no timing penalty for missing fields.');
 if(raw.bad_flight_times)warnings.push('Flight times marked unacceptable.');
 const trip={destination:d.name,destination_id:d.id,country:d.country,region:d.region,type:d.type,month,season:seasonOf(month),departure_date:dep||null,return_date:ret||null,...times,
  usable_days:days,nights,annual_leave_days:leave,return_airfare_gbp:airfare,local_cost:costTier({...d,month}),airport,flight_duration_hours:duration,bad_flight_times:!!raw.bad_flight_times,unknown_destination:!!d.unknown};
 return {trip,assumptions,warnings};
}
function durationFit(days,type){const p=peaks[type]||6,drop=drops[type]||.2;return days<=p?Math.sin(Math.PI/2*days/p)**1.25:1-drop*(1-Math.exp(-(days-p)/(type==='beach'?5:8)));}
export const PRACTICAL={
 intercept:1.10, shortfall:.36,nightArrival:.18, duration:1.65, fare:1.25, fare_cliff:1.2,
 leave:.45, thirdLeave:.36, fourthLeave:.32, extraTime:.18, recovery:.20, zero_leave:.15, distance:0, flight_base:.055, flight_3:.16, flight_6:.35, late:.24,timing:.65, overseas_value:5.6, short_travel:.22
};
// Starting city preferences supplied by the traveller. New answers
// update these just like the rest of the destination hierarchy.
const cityPriors={rome:.34,ljubljana:.37,milan:-.24};
const prior=k=>{
 if(k.startsWith('destination:'))return cityPriors[k.slice(12)]??0;
 if(k in PRACTICAL)return PRACTICAL[k];
 if(k==='legacy_offset')return .75;
 if(k==='calendar')return .33;
 return 0;
};
const ridge=k=>['thirdLeave','fourthLeave','extraTime','recovery'].includes(k)?4:k==='legacy_offset'?4:k==='calendar'?1e6:k.startsWith('season-place:')?26:k.startsWith('season-country:')?18:k.startsWith('season-group:')?12:k==='fare'?12:k.startsWith('stay:')?9:k==='intercept'?2.8:k in PRACTICAL?5:k.startsWith('destination:')?7:k.startsWith('country:')?1.35:k.startsWith('region:')?12:4.5;
function seasonFeatures(t,id,country){
 const {group,index,prior}=timing(t,id);
 const x={calendar:prior};
 for(let j=0;j<4;j++){
   // Sum to zero, keeping the seasonal curve separate from baseline appeal.
   const indicator=Number(j===index)-.25;
   x['season-group:'+group+':'+j]=indicator*.65;
   if(country&&country!=='unknown')x['season-country:'+country+':'+group+':'+j]=indicator*.75;
   x['season-place:'+id+':'+j]=indicator;
 }
 return x;
}
function geo(t){
 const id=t.destination_id||slug(t.destination),country=slug(t.country),region=slug(t.region);
 const x=seasonFeatures(t,id,country);
 x['destination:'+id]=1;
 if(country&&country!=='unknown')x['country:'+country]=1;
 if(region&&region!==country)x['region:'+region]=1;
 return x;
}
export function features(t,geoOnly=false){
 let x=geo(t);if(geoOnly)return x;
 let p=peaks[t.type]||6,days=t.usable_days,h=t.flight_duration_hours, f=t.return_airfare_gbp+airportPenalty(t.airport);
 const long=overseas.has(t.country);
 let ex=Math.max(0,f-(long?300:200))/100;
 const arrival=hour(t.return_arrival)??18,ra=arrival<6?arrival+24:arrival;
 // The marginal value of hours rises on a short break. A late arrival or
 // difficult transfer can matter even with the same amount of usable time.
 x.shortfall=-(Math.max(0,3.5-days)**1.45);
 const outArrival=hour(t.outbound_arrival)??12;
 x.nightArrival=-clamp(((outArrival<6?outArrival+24:outArrival)-21)/2,0,1);
 const costs=arrivalCosts(t);
 x.recovery=-costs.recovery;
 // Learn the benefit of another usable day separately from the sacrifice
 // of a third or fourth working day. Support fractional leave overrides.
 const leave=t.annual_leave_days;
 x.thirdLeave=-clamp(leave-2,0,1);
 x.fourthLeave=-Math.max(0,leave-3)*(long?.45:1);
 x.extraTime=clamp(days-3.5,0,2);
 x['stay:'+t.type]=clamp((days-p)/2,-1,1);
 Object.assign(x,{late:-clamp(ra-22,0,3),overseas_value:long?clamp((h/10)*(1-f/850),0,1.5):0,intercept:1,duration:durationFit(days,t.type),fare:-(f+outboundPenaltyGbp(t)+costs.home+costs.away)/100,fare_cliff:-(ex+ex*ex/2),leave:-Math.min(leave,2),zero_leave:t.annual_leave_days===0?1:0,distance:Math.min(5,h)/3,flight_base:-Math.min(h,8),flight_3:-Math.min(4,Math.max(0,h-3)),flight_6:-Math.min(2,Math.max(0,h-6)),timing:t.bad_flight_times?-2:0,short_travel:-Math.min(5,Math.max(0,h-2))*Math.max(0,1-days/p)});
 return x;
}
const diff=(a,b)=>{let x={...a};for(const[k,v]of Object.entries(b))x[k]=(x[k]||0)-v;return x;};
export const utility=(x,w)=>Object.entries(x).reduce((n,[k,v])=>n+v*(w[k]??prior(k)),0);
function observations(records){
 // Keep yes/no and neither on the same utility scale. A winner is
 // only weak evidence of acceptance. A rejected pair shares one vote.
 const obs=[];
 function booking(features,y,weight=1){
   const x={};
   for(const k in features)x[k]=2.2*features[k];
   obs.push({x,y,weight});
 }
 for(const r of records){const q=r.question,c=r.choice;if(c==='skip'||!relevant(r))continue;
 if(q.kind==='anchor'){
   if(c==='a'||c==='b'){
    // A rejection that trips a known hard limit is weak evidence against
    // a city, its monthly appeal, or willingness to pay on an eligible trip.
    const blocked=q.a.usable_days<2||(hour(q.a.outbound_departure)??12)<7;
    if(blocked&&c==='b')continue;
    booking(features(q.a),c==='a'?1:0);
   }
   continue;
 }
 // A cost-only pair cannot identify a new destination or booking threshold.
 if(q.factor==='value'&&c!=='neither')continue;
 if(q.batchVersion>=4&&q.b){
  const a=features(q.a),b=features(q.b);
  // Pairwise contrasts have a sharper choice scale than absolute booking decisions.
  // Separate acceptability from preference. Equal alone says nothing about booking.
  if(c==='neither'){booking(a,0,.5);booking(b,0,.5);continue}
  const x=diff(a,b);
  for(const k in x)x[k]*=(q.scale||1);
  obs.push({x,y:c==='a'?1:c==='b'?0:.5});
  // Winning a comparison is much weaker than choosing to book.
  if(c!=='tie'&&!['city','length','late','leave'].includes(q.factor))booking(c==='a'?a:b,1,.08);
  continue;
 }
 const geoOnly=q.kind==='destination'||q.kind==='season'||q.kind==='region';
 const a=features(q.a,geoOnly),b=q.b?features(q.b,geoOnly):null;

 if(c==='neither'&&geoOnly){obs.push({x:a,y:0},{x:b,y:0});continue;}
 if(c==='neither'&&!geoOnly){obs.push({x:a,y:0},{x:b,y:0});continue;}
 if(c==='a'||c==='b'||c==='tie')obs.push({x:diff(a,b),y:c==='a'?1:c==='b'?0:.5});
 }
 return obs;
}
export function fit(records){
 const obs=observations(records), weights={...PRACTICAL},cols=new Map(),z=new Float64Array(obs.length);
 obs.forEach(({x},i)=>{
  for(const [k,v] of Object.entries(x)){
   if(!v)continue;
   if(!cols.has(k)){cols.set(k,[]);weights[k]=prior(k)}
   cols.get(k).push([i,v]);z[i]+=v*weights[k];
  }
 });
 // Penalised Bradley–Terry fit. A small lapse mixture limits the effect of
 // accidental swipes. Refit the history to remove ordering bias and support undo.
 const precision={};
 for(let pass=0;pass<16;pass++){
  let movement=0;
  for(const [k,col] of cols){
   const reg=ridge(k);let g=reg*(prior(k)-weights[k]),h=reg;
   for(const [i,v] of col){
    const s=sigmoid(z[i]),p=.025+.95*s,d=.95*s*(1-s);
    const influence=d/(p*(1-p)),age=(obs[i].weight??1)*(.6+.4*Math.pow(.5,(obs.length-1-i)/150));
    g+=age*v*(obs[i].y-p)*influence;
    h+=age*v*v*d*influence;
   }
   precision[k]=h;
   const low=k==='fare'?.65:k in PRACTICAL&&!['intercept','distance'].includes(k)?0:-6;
   const step=clamp(weights[k]+clamp(g/h,-.7,.7),low,12)-weights[k];
   weights[k]+=step;movement=Math.max(movement,Math.abs(step));
   for(const [i,v] of col)z[i]+=step*v;
  }
  if(movement<.0001)break;
 }

 return {weights,precision,sample:()=>posterior(cols,obs,z,weights),n:records.filter(r=>r.choice!=='skip'&&relevant(r)).length,observations:obs.length};
}
function evidence(trip,records){
 let dest=0,country=0,season=0;for(const r of records){
 if(r.choice==='skip')continue;let list=[r.question.a,r.question.b].filter(Boolean);
 if(list.some(t=>t.destination_id===trip.destination_id))dest++;
 if(list.some(t=>slug(t.country)===slug(trip.country)))country++;
 if(list.some(t=>t.destination_id===trip.destination_id&&t.season===trip.season))season++;
 }
 return {destination_choices:dest,country_choices:country,same_season_choices:season,label:dest>=8?'More observed':dest>=3?'Some evidence':dest?'Limited evidence':country?'Country-level evidence only':'Not yet trained'};
}
// Approximate joint posterior around the regularised fit. Coordinate Gibbs
// sweeps on the local Gaussian keep the correlations between (for example)
// leave and price. Use matched perturbations for counterfactual differences.
function posterior(cols,obs,z,weights) {
 const random=seeded(781013);
 const normal=()=>Math.sqrt(-2*Math.log(Math.max(1e-10,random())))*Math.cos(2*Math.PI*random());
 const curvature=obs.map((o,i)=>{
   const s=sigmoid(z[i]),p=.025+.95*s;
   return (o.weight??1)*(.6+.4*Math.pow(.5,(obs.length-1-i)/150))*(.95*s*(1-s))**2/(p*(1-p));
 });
 const keys=Object.keys(weights), slopes=keys.map(k=>cols.get(k)||[]);
 const h=keys.map((k,j)=>ridge(k)+slopes[j].reduce((sum,[i,v])=>sum+v*v*curvature[i],0));
 const delta=new Float64Array(keys.length),projected=new Float64Array(obs.length);
 const draws=[];
 for(let pass=0;pass<80;pass++){
  for(let j=0;j<keys.length;j++){
   const col=slopes[j];let g=0;
   for(let l=0;l<col.length;l++){const [i,v]=col[l];g+=v*curvature[i]*(projected[i]-v*delta[j])}
   const next=normal()/Math.sqrt(h[j])-g/h[j];
   for(let l=0;l<col.length;l++){const [i,v]=col[l];projected[i]+=v*(next-delta[j])}
   delta[j]=next;
  }
  if(pass>=16&&pass%2===1){
   const w={};keys.forEach((k,j)=>w[k]=Math.max(k==='fare'?.65:k in PRACTICAL&&!['intercept','distance'].includes(k)?0:-Infinity,weights[k]+delta[j]));
   draws.push(w);
  }
 }
 return draws;
}
function estimates(model){
 if(!model.draws)model.draws=model.sample();
 return model.draws;
}
// Unseen locations retain prior uncertainty. Keyed random streams keep the
// same hypothetical traveller across all candidates and scoring batches.
function samplesFor(model,x){
 const draws=estimates(model);
 for(const k of Object.keys(x)){
   if(k in draws[0])continue;
   let key=501;for(const ch of k)key=(Math.imul(key,31)+ch.charCodeAt(0))|0;
   const r=seeded(key||1);
   for(const d of draws)d[k]=prior(k)+Math.sqrt(-2*Math.log(Math.max(1e-10,r()))/ridge(k))*Math.cos(2*Math.PI*r());
 }
 return draws;
}
function bounds(values){
 const a=values.slice().sort((a,b)=>a-b);
 return [Math.round(a[Math.floor(.1*a.length)]),Math.round(a[Math.floor(.9*a.length)])];
}
export function weekendDecision(raw,weights){
 const {trip,assumptions}=normaliseTrip(raw);
 const flags=[],missing=[];
 const {departure_date:dep,return_date:ret}=trip;
 if(dep&&ret){
  const span=daysBetween(dep,ret);
  if(span>6)flags.push('More than six nights away');
  let weekend=false;
  for(let i=0;i<=Math.min(6,span);i++){
   const day=new Date(plusDate(dep,i)).getUTCDay();
   if(day===0||day===6)weekend=true;
  }
  if(!weekend)flags.push('No Saturday or Sunday in the trip');
 }else missing.push('Departure and UK return dates');
 if(trip.annual_leave_days>4)flags.push('More than four days of annual leave');
 if(trip.usable_days<2)flags.push('Less than two usable days away');
 if(trip.bad_flight_times)flags.push('Flight times marked unacceptable');
 if(hour(trip.outbound_departure)!==null&&hour(trip.outbound_departure)<7)flags.push('Departure before 07:00');
 if(hour(trip.return_arrival)!==null&&hour(trip.return_arrival)>=1&&hour(trip.return_arrival)<6)flags.push('Return into London between 01:00 and 06:00');
 if(trip.flight_duration_hours>6.5)flags.push('Flight exceeds six and a half hours each way');
 if(!Number.isFinite(raw.return_airfare_gbp))missing.push('Return airfare per person');
 if(!raw.airport)missing.push('London airport');
 else if(!LONDON_AIRPORTS.includes(trip.airport))flags.push('Departure airport is outside the London flight scope');
 if(!Number.isFinite(raw.flight_duration_hours)&&trip.unknown_destination)missing.push('Flight duration for this destination');
 if(!trip.outbound_departure||!trip.return_arrival)missing.push('Outbound departure and UK arrival times');
 if(!Number.isFinite(raw.usable_days)&&!(trip.outbound_arrival&&trip.return_departure))missing.push('Usable days or destination arrival and departure times');
 if(trip.country==='Unknown')missing.push('Country for unrecognised destination');
 const tripFeatures=features(trip);
 const u=utility(tripFeatures,weights);
 const fare=trip.return_airfare_gbp;
 const gbp=v=>Math.round(v*100/weights.fare);
 let upper=0;
 if(!flags.length){
  const at=f=>utility(features({...trip,return_airfare_gbp:f}),weights);
  if(at(0)>=0){
   let lo=0,hi=10000;
   for(let i=0;i<28;i++){const mid=(lo+hi)/2;if(at(mid)>=0)lo=mid;else hi=mid}
   upper=Math.floor(lo);
  }else upper=null;
 }else upper=null;
 const costs=arrivalCosts(trip);
 const parts=[
  ['Destination and season',utility(geo(trip),weights)],
  ['Base and time away',utility(Object.fromEntries(['intercept','shortfall','duration','extraTime','stay:'+trip.type].map(k=>[k,tripFeatures[k]])),weights)],
  ['Flight length and distance',utility(Object.fromEntries(['distance','flight_base','flight_3','flight_6','short_travel','overseas_value'].map(k=>[k,tripFeatures[k]])),weights)],
  ['Annual leave',utility(Object.fromEntries(['leave','thirdLeave','fourthLeave','zero_leave'].map(k=>[k,tripFeatures[k]])),weights)],
  ['Return fare',-fare*weights.fare/100],
  ['High fare penalty',tripFeatures.fare_cliff*weights.fare_cliff],
  ['London airport',-airportPenalty(trip.airport)*weights.fare/100],
  ['Outbound departure',-outboundPenaltyGbp(trip)*weights.fare/100],
  ['Arrival at destination',tripFeatures.nightArrival*weights.nightArrival-costs.away*weights.fare/100],
  ['London landing',tripFeatures.late*weights.late-costs.home*weights.fare/100],
  ['Work next morning',utility({recovery:tripFeatures.recovery},weights)],
  ...(trip.bad_flight_times?[['Other flight timing',tripFeatures.timing*weights.timing]]:[]),
 ].map(([label,value])=>({label,gbp:gbp(value)}));
 return {destination:trip.destination,country:trip.country,
  dates:[dep,ret],return_arrival:trip.return_arrival,late_before_work:costs.recovery>0,season:trip.season,typical_high_c:trip.unknown_destination?null:typicalHighC(trip.destination_id,trip.month),annual_leave_days:trip.annual_leave_days,usable_days:trip.usable_days,
  local_cost:trip.local_cost,airport:trip.airport,return_airfare_gbp:fare,
  score_out_of_10:Math.round(sigmoid(u)*100)/10,
  eligible:!flags.length,missing,flags,assumptions,model_utility:u,
  estimated_max_return_gbp:upper,fare_headroom_gbp:upper===null?null:upper-fare,
  factors:parts};
}
function seeded(seed){let x=(seed>>>0)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
const pick=(a,r)=>a[Math.floor(r()*a.length)];
const pad=x=>String(x).padStart(2,'0');
function dateFor(month,day,dow){const soon=new Date(Date.now()+15*86400000);let d=new Date(Date.UTC(soon.getUTCFullYear(),month-1,day));if(d<soon)d.setUTCFullYear(d.getUTCFullYear()+1);while(d.getUTCDay()!==dow)d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10);}
const plusDate=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
// Approximate offsets against London for fictional direct flights. Never
// extrapolate these to actual fares or arrival times supplied to the API.
function offset(d,m){
 const summer=m>=4&&m<=10;
 if(['Georgia','Armenia','Azerbaijan'].includes(d.country))return summer?3:4;
 if(d.country==='Cape Verde')return summer?-2:-1;
 if(d.id==='ponta-delgada')return -1;
 if(d.country==='Algeria')return summer?0:1;
 if(d.country==='Jordan'||d.country==='Türkiye')return summer?2:3;
 if(d.country==='Iceland')return summer?-1:0;
 if(d.country==='Morocco'||d.country==='Tunisia')return summer?0:1;
 if(d.region==='Canary islands'||['Portugal','Ireland','United Kingdom'].includes(d.country))return 0;
 return ['Greece','Egypt','Cyprus','Finland','Estonia','Latvia','Lithuania','Bulgaria','Romania','Moldova'].includes(d.country)?2:1;
}
const fmtHour=h=>{let m=Math.round(h*60)%1440;if(m<0)m+=1440;return pad(Math.floor(m/60))+':'+pad(m%60);};
function geoCard(d,m){return {destination:d.name,destination_id:d.id,country:d.country,region:d.region,type:d.type,local_cost:costTier({...d,month:m}),month:m,season:seasonOf(m)};}
function fakeTrip(d,m,r,o={}){
 const nights=o.nights??pick([3,3,4,4,5,6,7],r),dow=o.dow??pick([3,4,5,6],r),date=o.date??dateFor(m,5+Math.floor(r()*7),dow);
 const h=o.hours??Math.round((d.hours??2.5)*12)/12, out=o.out??IDEAL_OUTBOUND_HOUR,arr=out+h+offset(d,m), returnHour=o.returnHour??pick([11,14,16,18,19.5],r),back=returnHour+h-offset(d,m);
 let dateArrival=plusDate(date,arr>=24?1:0);const retDeparture=plusDate(date,nights),ret=plusDate(retDeparture,back>=24?1:0);
 // Overnight local arrivals use the following day; actual UK leave uses departure/arrival dates.
 let est=calculateTime(dateArrival,retDeparture,fmtHour(arr),fmtHour(returnHour),fmtHour(out),fmtHour(back));
 let leave=calculateTime(date,ret,null,null,fmtHour(out),fmtHour(back)).leave;const hotelNights=Math.max(0,daysBetween(dateArrival,retDeparture));
 return {...geoCard(d,m),departure_date:date,return_date:ret,outbound_departure:fmtHour(out),outbound_arrival:fmtHour(arr),return_departure:fmtHour(returnHour),return_arrival:fmtHour(back),flight_duration_hours:h,airport:o.airport??pick(TRAINING_AIRPORTS,r),
  usable_days:est.days??Math.max(0,nights-.4),nights:hotelNights,annual_leave_days:leave??2,return_airfare_gbp:0,bad_flight_times:false};
}
function counts(records){let c={};for(const r of records){if(r.choice==='skip')continue;for(const id of new Set([r.question.a?.destination_id,r.question.b?.destination_id].filter(Boolean)))c[id]=(c[id]||0)+1;}return c;}
const overseas=new Set(['Australia','Japan','Thailand','Brazil','Argentina','Peru','Colombia','Mexico','United States','Canada','South Africa','Kenya','Ghana','Senegal','India','South Korea','Vietnam','Singapore','Sri Lanka','Indonesia','Chile','New Zealand','Malaysia','Jordan','Oman','United Arab Emirates','Taiwan']);
const nearWorld=['Morocco','Tunisia','Egypt','Georgia','Armenia','Azerbaijan','Algeria','Jordan','Cape Verde'];
const far=d=>overseas.has(d.country);
export const SHORT_DESTINATIONS=DESTINATIONS.filter(d=>!far(d)&&d.hours<=6.5&&!d.name.startsWith('All ')&&!['United Kingdom'].includes(d.country));
// Exclude generic regions and places requiring lengthy additional ground
// transfers from the training pool. They remain available in the scorer.
const indirect=new Set('parma lecce bruges ghent galway sarande mostar brasov naxos lille chamonix granada malmo san-sebastian cordoba lake-bled montenegrin-coast cappadocia batumi utrecht'.split(' '));
const euro=SHORT_DESTINATIONS.filter(d=>!nearWorld.includes(d.country)&&!indirect.has(d.id));
const mainRoutes=new Set('rome dublin milan venice amsterdam barcelona madrid lisbon athens prague budapest copenhagen warsaw krakow nice malaga istanbul vienna paris berlin munich frankfurt zurich geneva stockholm dubrovnik split brussels naples oslo porto'.split(' '));
const gatewayPool=euro.filter(d=>mainRoutes.has(d.id));
const countryRoutes=Map.groupBy([...euro,...SHORT_DESTINATIONS.filter(d=>nearWorld.includes(d.country)&&!indirect.has(d.id))],d=>d.country);
const topCountryCount=5;
function countryContrast(country,season){
 const key=slug(country), base={['country:'+key]:1};
 const places=countryRoutes.get(country);
 if(!season||!places?.length)return base;
 const month=monthForSeason(season);
 for(const d of places){
   for(const [term,value] of Object.entries(seasonFeatures({...d,month},d.id,key))){
     base[term]=(base[term]||0)+value/places.length;
   }
 }
 return base;
}
function countryPosterior(model,season){
 const units=Array.from(countryRoutes.keys(),name=>({name,x:countryContrast(name,season),top:[],upper:[]}));
 const draws=estimates(model);
 for(const row of units)row.values=samplesFor(model,row.x).map(w=>utility(row.x,w));
 for(let i=0;i<draws.length;i++){
   const ranked=units.slice().sort((a,b)=>b.values[i]-a.values[i]);
   ranked.forEach((row,rank)=>{
     row.top[i]=Number(rank<topCountryCount);
     row.upper[i]=Number(rank<Math.ceil(units.length/2));
   });
 }
 return new Map(units.map(row=>{
   const chance=row.top.reduce((sum,v)=>sum+v,0)/draws.length;
   const upper=row.upper.reduce((sum,v)=>sum+v,0)/draws.length;
   return [row.name,{chance,upper,centered:row.top.map(v=>v-chance)}];
 }));
}
const summerRoutes=new Set('rijeka olbia alghero bodrum dalaman la-rochelle brest corfu rhodes santorini kos zakynthos kefalonia mykonos chania zadar pula dubrovnik split kotor budva ibiza menorca'.split(' '));
const destinationsSeen=rows=>rows.flatMap(r=>[r.question.a,r.question.b].filter(Boolean));
const signature=q=>[q.kind,...[q.a,q.b].filter(Boolean).map(x=>x.destination_id).sort(),q.factor].join('|');
let lastRound;
export function deck(records,mode='mixed',focus='',excludedAirports=[]){
 // Airport-only answers are retained in storage but no longer used.
 records=records.filter(relevant);
 if(mode==='airport'||mode==='early')mode='mixed';
 const fresh=records.filter(x=>x.question?.batchVersion>=4&&x.choice!=='skip');
 // Keep every old answer, but start the new price format on a full round.
 const modern=fresh.filter(x=>x.question.batchVersion>=8).length;
 const index=modern%10,batch=Math.ceil((fresh.length-modern)/10)+Math.floor(modern/10);
 const cut=index?records.indexOf(fresh.at(-index)):records.length;
 const history=records.slice(0,cut).filter(x=>x.choice!=='skip');
 const cacheKey=JSON.stringify([mode,focus,excludedAirports,records.length-index,history.map(r=>[r.question,r.choice]),records.filter(r=>r.choice==='skip').slice(-3).map(r=>r.question.id)]);
 if(lastRound?.key===cacheKey)return {cards:lastRound.cards.slice(index),stats:{...lastRound.stats,index}};
 const model=fit(history);
 const recent=history.filter(x=>x.question.factor!=='value'&&(x.question.batchVersion>=4||['holiday','anchor'].includes(x.question.kind))).slice(-25);
 let rejected=0,priceLoss=0,priceTotal=0;
 for(const x of recent){
  const no=x.choice==='neither'||(x.question.kind==='anchor'&&x.choice==='b');
  rejected+=+no;
  for(const k of ['a','b']){
   const t=x.question[k];if(!t||x.choice==='tie'||overseas.has(t.country))continue;
   if(t.return_airfare_gbp>=(fareBand(t)?.[0]??30)+25){priceTotal++;priceLoss+=+(no||x.choice!==k)}
  }
 }
 const pressure=(rejected+1)/(recent.length+5),price=(priceLoss+2)/(priceTotal+4);
 const ceiling=clamp(Math.round((87-36*pressure-24*(price-.5)-7*(model.weights.fare-1.25))/5)*5,35,90);
 const stats={index,batch,ceiling,rejected,sample:recent.length,priceLoss,priceTotal};
 const skip=records.filter(x=>x.choice==='skip').length;
 const rng=seeded(319853+batch*9719+skip*2791+history.length*53);
 const used=new Set(destinationsSeen([...history.slice(-15),...records.filter(r=>r.choice==='skip').slice(-3)]).map(t=>t.destination_id)),freq=counts(history);
 const past=new Set(history.slice(-100).map(x=>signature(x.question)));
 const cards=[],fd=SHORT_DESTINATIONS.find(place=>place.id===focus);
 const seenCountries=new Map();
 const exposure=learnedProfile(history,model).coverage;
 const learned=t=>utility(geo(t),model.weights);
 const overallRanks=countryPosterior(model);
 const raceMonth=[7,4,10,1][batch%4];
 const seasonalRanks=countryPosterior(model,seasonOf(raceMonth));
 const rareCountries=new Set([...overallRanks].filter(([name,r])=>
    exposure[name]>=3&&r.upper<.10&&(seasonalRanks.get(name)?.upper??0)<.15).map(([name])=>name));
 stats.cooling=[...rareCountries];
 const origins=TRAINING_AIRPORTS.filter(x=>!excludedAirports.includes(x));
 if(!origins.length)origins.push('LGW');
 const routeAirports=d=>{
  // Restrict airport swaps to plausible London gateways. Individual dates
  // are illustrative and don't assert an airline's exact timetable.
  const typical=origins.filter(code=>code!=='LHR'||mainRoutes.has(d.id));
  return typical.length?typical:origins;
 };
 const month=()=>pick([1,2,3,4,5,6,7,8,9,10,11,12],rng);
 // Model the bottom of the market. Rejections shrink the sampled spread
 // within each route's range, never the route's underlying price floor.
 function boundsFor(t){
   const [lo,hi]=fareBand(t);
   return [lo,Math.min(300,hi)];
 }
 function deal(t,seed){
   const [lo,hi]=boundsFor(t);
   const u=seeded(seed+73521)();
   t.return_airfare_gbp=lo+Math.round(Math.max(0,hi-lo)*u**(2.35+pressure)*ceiling/135);
   return t;
 }
 function make(d,m,seed,options={}){
  let r=seeded(seed);
  return deal(fakeTrip(d,m,r,{out:pick([10.5,11,11.25,11.5,12,19,19.5],r),returnHour:pick([15,17,18,19],r),dow:pick([3,4,4,5,5],r),nights:pick([3,4,4,5,5,6],r),airport:pick(routeAirports(d),r),...options}),seed)
 }
 const w=model.weights, unit=w.fare/100;
 const money=t=>t.return_airfare_gbp;
 const U=t=>utility(features(t),w);
 const totals={};
 for(const {question:t} of history)if(t.batchVersion>=4)totals[t.factor]=(totals[t.factor]||0)+1;
 const count=f=>totals[f]||0;
 const known=euro.filter(t=>freq[t.id]&&!rareCountries.has(t.country));
 const farther=SHORT_DESTINATIONS.filter(d=>d.hours>=4&&!indirect.has(d.id));
 const pool=euro.filter(t=>t.hours<=4);

 const recentTypes=history.slice(-10).map(x=>x.question.factor);
 const volume={};
 const preferred=d=>!rareCountries.has(d.country)||learned(geoCard(d,7))>.3;
 function draw(list,explore=false){
  let candidates=list.filter(t=>!used.has(t.id)&&(explore||preferred(t)));
  if(!candidates.length)candidates=list;
  return pick(candidates,rng);
 }
 const samplePlace=(explore=false)=>draw(!explore&&known.length>4&&rng()<.42?known:euro,explore);
 
 // Compete complete itineraries for most slots. Reserve space for exploration
 // and binary booking decisions so the scale remains identifiable.
 const raceScore=d=>utility(geo(geoCard(d,raceMonth)),w);
 const top=known.slice().sort((a,b)=>raceScore(b)-raceScore(a)).slice(0,20);
 const rivalPlaces=[...countryRoutes.values()].flat().filter(d=>exposure[d.country]&&!rareCountries.has(d.country));
 const likelyCountries=new Set([...seasonalRanks].filter(([name,r])=>r.chance>=.15&&exposure[name]).map(([name])=>name));
 const rivalryPool=rivalPlaces.filter(d=>likelyCountries.has(d.country));
 const rivals=new Set(rivalPlaces.map(d=>d.country)).size>=3&&!fd;
 const rankSlot=rivals?'rival':'destination';
 const selected=[];
 const draws=estimates(model);
 const dot=(a,b)=>{let v=0;for(let i=0;i<a.length;i++)v+=a[i]*b[i];return v/a.length};
 // Measure a question against the decisions an agent will actually
 // face. Use an independent, reproducible mix of plausible deals in
 // familiar and less-tested destinations, without consuming the deck RNG.
 const referenceRng=seeded(721091+batch);
 const targets=[];
 for(let i=0;i<56;i++){
   const d=pick(i%2&&top.length?top:euro,referenceRng);
   const m=pick(summerRoutes.has(d.id)?[5,6,7,8,9]:[1,2,3,4,5,6,7,8,9,10,11,12],referenceRng);
   const t=make(d,m,Math.floor(referenceRng()*1e7));
   if(t.annual_leave_days>4||t.usable_days<2.5||hour(t.outbound_arrival)<6)continue;
   const x=features(t);
   const predictions=samplesFor(model,x).map(w=>sigmoid(2.2*utility(x,w)));
   const mean=predictions.reduce((s,v)=>s+v,0)/draws.length;
   targets.push(predictions.map(p=>p-mean));
 }
 // For a binary answer Y and a future booking probability B, the
 // expected reduction in Var(B) is Cov(B,Y)^2 / Var(Y). The same
 // posterior samples must be used for the question and every target.
 const varianceOf=list=>list.reduce((s,t)=>s+dot(t,t),0);
 const targetVariance=varianceOf(targets);
 // Expected top-five overlap is the sum of the selected countries' top-five
 // probabilities. Reweight the same draws by P(A) or P(B) to see how many
 // more correct shortlist entries this answer would yield in expectation.
 const topFive=values=>values.sort((a,b)=>b-a).slice(0,topCountryCount).reduce((sum,v)=>sum+v,0);
 const overallTargets=[...overallRanks.values()], seasonalTargets=[...seasonalRanks.values()];
 const overallBest=topFive(overallTargets.map(t=>t.chance));
 const seasonalBest=topFive(seasonalTargets.map(t=>t.chance));
 function shortlistGain(targets,best,prediction,p){
   // Bayes' rule gives P(top five | A) = P(top five) + Cov(I, Y)/P(A),
   // with the opposite update for B. The booking objective is separate.
   const conditional=targets.map(({chance,centered})=>({chance,cov:dot(centered,prediction)}));
   const afterA=topFive(conditional.map(({chance,cov})=>chance+cov/p));
   const afterB=topFive(conditional.map(({chance,cov})=>chance-cov/(1-p)));
   return Math.max(0,p*afterA+(1-p)*afterB-best);
 }
 function predictiveGain(list,totalVariance,centered,variance,mean){
   if(!totalVariance)return 0;
   const cov2=list.reduce((sum,t)=>sum+dot(t,centered)**2,0);
   // Remove the expected squared correlation from finite independent draws.
   const signal=Math.max(0,cov2/totalVariance-variance/(draws.length-1));
   return signal/(mean*(1-mean));
 }
 const entropy=p=>-p*Math.log(p)-(1-p)*Math.log1p(-p);
 // Disagreement among plausible fits, discounted for questions that
 // separate the same hypotheses as one already chosen in this round.
 function gain(contrast,scale,learnRanks){
   const terms=Object.entries(contrast).filter(([,v])=>v);
   samplesFor(model,contrast);
   let mean=0,h=0,sum=0,sum2=0;
   const predictions=draws.map(d=>{
    let u=0;for(const [k,v] of terms)u+=v*d[k];
    sum+=u;sum2+=u*u;
    const p=.025+.95*sigmoid(u*scale);mean+=p;h+=entropy(p);return p;
   });
   mean/=draws.length;
   const centered=predictions.map(p=>p-mean);
   const variance=dot(centered,centered);
   let redundancy=0;
   for(const prev of selected)redundancy=Math.max(redundancy,dot(centered,prev)**2/(.0001+variance*dot(prev,prev)));
   // Approximate the logistic-normal integral about the regularised
   // estimate. Finite sampling noise must never flip the expected winner.
   const varianceU=Math.max(0,sum2/draws.length-(sum/draws.length)**2);
   const attenuation=Math.sqrt(1+Math.PI*scale**2*varianceU/8);
   const forecast=.025+.95*sigmoid(utility(contrast,w)*scale/attenuation);
   const novelty=1-.85*redundancy;
   return {information:(entropy(mean)-h/draws.length)*novelty,
     impact:predictiveGain(targets,targetVariance,centered,variance,mean)*novelty,
     rankImpact:learnRanks?novelty*(.7*shortlistGain(overallTargets,overallBest,centered,mean)+
       .3*shortlistGain(seasonalTargets,seasonalBest,centered,mean)):0,
     centered,forecast};
 }

 // Reserve four cross-country comparisons and a same-country city
 // comparison, plus seasonal, practical and booking questions.
 const practicalFactors=['leave','late','length'];
 // One duration boundary per round. Alternate the second practical
 // comparison between return timing and leaving after work.
 const practicalSlot=batch%3===1?'leave':'late';
 const slots=mode==='mixed'?['destination','length','anchor',batch%3===1?'discover':rankSlot,'season','distance','audit',practicalSlot,'city','shoulder']:
 mode==='holiday'?['open','open','open','open','open','open','open','open','discover','distance']:Array(10).fill(mode);
 const knobs=['season','shoulder',...practicalFactors];
 const practical=history.filter(x=>x.question.batchVersion>=4&&knobs.includes(x.question.factor));
 const recentAnswers=practical.slice(-18);
 // Give experiments with contradictory results or little evidence another shot.
 const priority=Object.fromEntries(knobs.map(f=>{
   const rows=recentAnswers.filter(r=>r.question.factor===f);
   // A close call is expected to go either way. Only a confident miss
   // adds much urgency. Leave room to check neglected factors again.
   const misses=rows.reduce((sum,{choice,question:q})=>{
     if(!['a','b'].includes(choice)||choice===q.forecast)return sum;
     return sum+Math.abs((q.prediction??.5)-.5)*2;
   },0);
   const gap=practical.slice().reverse().findIndex(r=>r.question.factor===f);
   return [f,1/Math.sqrt(1+count(f))+.4*misses+.18*(gap<0?10:gap)-.17*rows.filter(r=>r.choice==='neither').length];
 }));
 const probes=new Set();
 const cityEligible=pool.filter(d=>(countryRoutes.get(d.country)?.filter(e=>e.hours<=4).length??0)>=2);
 const cityFavourites=cityEligible.filter(d=>Object.hasOwn(cityPriors,d.id)||
   (exposure[d.country]>=2&&!rareCountries.has(d.country)));
 function basic(d,m,seed,opts={}){
   return deal(fakeTrip(d,m,seeded(seed),{out:11+(seed%3)*.25,returnHour:17,dow:seed%2?5:4,nights:3+Math.floor(seed/2)%2,airport:routeAirports(d)[seed%routeAirports(d).length],...opts}),seed);
 }
 const seasonalPool=SHORT_DESTINATIONS.filter(d=>!indirect.has(d.id)&&
   ['reykjavik','copenhagen','rome','tenerife','madeira','marrakech','agadir','troms','rovaniemi','essaouira','cairo','seville'].includes(d.id));
 const seasonPairs=[[0,2],[0,1],[0,3],[1,2],[2,3],[1,3]];
 const seasonalTest=f=>f==='season'||f==='shoulder';
 const seasonCode=(a,b)=>[seasonOf(a.month),seasonOf(b.month)].sort().join('/');
 const seasonKey=q=>q.a.destination_id+'|'+seasonCode(q.a,q.b);
 const previousSeasons=new Map();
 const seasonalCoverage=new Map();
 for(const {question:q} of history)if(q.b&&seasonalTest(q.factor)&&q.a.destination_id===q.b.destination_id){
   const key=seasonKey(q);
   previousSeasons.set(key,(previousSeasons.get(key)||0)+1);
   const group=timing(q.a,q.a.destination_id).group;
   const groupKey=group+'|'+seasonCode(q.a,q.b);
   seasonalCoverage.set(groupKey,(seasonalCoverage.get(groupKey)||0)+1);
 }
 function pair(f,trial){
   const explore=f==='discover'||f==='distance';
   const familiar=pool.filter(t=>exposure[t.country]&&!rareCountries.has(t.country));
   let candidates=pool;
   if(f==='city')candidates=trial%4&&cityFavourites.length?cityFavourites:cityEligible;
   else if(f==='rival')candidates=trial%3&&rivalryPool.length?rivalryPool:rivalPlaces;
   else if(f==='discover')candidates=trial%2?nearList:euro;
   else if(seasonalTest(f))candidates=trial%2?seasonalPool:known.length>=4?known:euro;
   else if(f==='anchor'&&top.length&&trial%2)candidates=top;
   else if(knobs.includes(f)&&familiar.length>=4&&trial%2)candidates=familiar;
   const d=fd||(f==='destination'||f==='mixed'?samplePlace():draw(candidates,explore||seasonalTest(f)));
   let m=month(),seed=Math.floor(rng()*1e7),a,b;
   if(f==='rival')m=raceMonth;
   if(f==='distance'&&!fd){
     // Explore less familiar routes on enough days to justify the flight.
     const routes=farther.filter(t=>t.hours>=(batch%2?4:4.5));
     const freshRoutes=routes.filter(t=>!freq[t.id]&&!used.has(t.id));
     const distant=draw(freshRoutes.length?freshRoutes:routes,true);
     const nearby=draw(euro.filter(t=>t.hours<=distant.hours-1.25&&t.hours<=3),true);
     const opts={airport:origins.includes('LGW')?'LGW':origins[0],dow:3,nights:5,out:11.25,returnHour:15};
     return [basic(nearby,m,seed,opts),basic(distant,m,seed,{...opts,returnHour:distant.hours>6?13.5:15})];
   }
   if(f==='checkPair'){
     let e=draw(euro.filter(t=>t.id!==d.id),true);
     return [make(d,m,seed),make(e,month(),seed+711)];
   }
   if(f==='audit'){
     const place=fd||draw(euro,true);
     return [make(place,m,seed),null];
   }
   if(f==='anchor'){
    a=make(d,m,seed);
    if(!far(d)){
     const target=money(a)+100*U(a)/w.fare;
     const offset=pick([-25,-15,-5,5,15,25],rng);
     a.return_airfare_gbp=clamp(Math.round((target+offset)/5)*5,...boundsFor(a));
    }
    return [a,null];
   }
   if(seasonalTest(f)){
    // Put winter versus summer on one card and test a shoulder season
    // on the other. Let the fare bracket and earlier answers select the route.
    const seasons=f==='season'?seasonPairs[0]:seasonPairs[1+trial%(seasonPairs.length-1)];
    const months=seasons.map(index=>pick(SEASON_MONTHS[index],rng));
    a=basic(d,months[0],seed);b=basic(d,months[1],seed);
   }else if(knobs.includes(f)&&!far(d)){
    if(f==='late'){
     // Compare landing times on the same day, with both working and
     // non-working mornings represented. Match the route in both directions.
     const home=pick([23.25,23.5,23.75,23+50/60],rng);
     const travel=Math.round(d.hours*12)/12-offset(d,m);
     if(home-travel>=24)return;
     const opts=batch%3===2?{dow:3,nights:3}:{dow:5,nights:3};
     a=basic(d,m,seed,{...opts,returnHour:pick([20,21,22],rng)-travel});
     b=basic(d,m,seed,{...opts,returnHour:home-travel});
    }else if(f==='length'){
     // Align the actual Monday return, including flight times. Only
     // shift the departure by one day, keeping exactly one extra weekday.
     const four=batch%3!==1;
     const opts={out:19.25,returnHour:pick([15,16,16.5,17],rng)};
     a=basic(d,m,seed,{...opts,dow:four?3:4,nights:four?5:4});
     b=basic(d,m,seed,{...opts,date:plusDate(a.departure_date,-1),nights:four?6:5});
     if(a.annual_leave_days!==(four?3:2)||b.annual_leave_days!==a.annual_leave_days+1)return;
    }else{
     const opts={dow:4,nights:4};
     a=basic(d,m,seed,{...opts,out:19.25});
     b=basic(d,m,seed,{...opts,out:IDEAL_OUTBOUND_HOUR});
     if(a.annual_leave_days===b.annual_leave_days)return;
    }
   }else{
    const matches=f==='city'?cityEligible.filter(place=>place.country===d.country&&place.id!==d.id&&Math.abs(place.hours-d.hours)<=.9):
     f==='distance'?SHORT_DESTINATIONS.filter(place=>!indirect.has(place.id)&&place.hours>=d.hours+1.25):
     euro.filter(place=>place.country!==d.country);
    if(!matches.length)return;
    const eligibleRivals=rivalPlaces.filter(place=>place.country!==d.country);
    const e=f==='rival'&&eligibleRivals.length&&trial%4?draw(eligibleRivals):draw(matches,explore);
    if(e.id===d.id)return;
    const common=routeAirports(d).filter(code=>routeAirports(e).includes(code));
    if(!common.length)return;
    const shared={airport:pick(common,rng)};
    a=basic(d,m,seed,shared);
    b=f==='mixed'?make(e,trial%2?m:month(),seed+523,shared):basic(e,m,seed,shared);
    
   }
   // Project the target price contrast onto the two feasible intervals.
   // Moving both fares together keeps the contrast while seeking cheap trips.
   const free=t=>U({...t,return_airfare_gbp:0});
   const advantage=(free(a)-free(b))/unit;
   const [la,ha]=boundsFor(a),[lb,hb]=boundsFor(b);
   // Test around the inferred premium, with a wider random bracket
   // so a single noisy choice cannot lock the next comparison in place.
   const spread=pick([-25,-15,-10,0,5,10,15,20,30],rng);
   // Most comparisons explore the cheapest plausible fares. Occasionally
   // widen the price gap for a real preference boundary.
   const reach=trial%5===0?1:knobs.includes(f)?.7:.36;
   let target=5*Math.round((advantage+spread)/5);
   if(seasonalTest(f)){
     // When largely indifferent, include matched fares to measure season
     // alone. Larger inferred seasonal differences warrant a price trade-off.
     const offset=pick([-20,-10,-5,0,0,5,10,20],rng);
     target=5*Math.round((advantage+offset)/5);
   }
   if(f==='leave'||f==='late')target=Math.max(10,target);
   // An extra day of leave is already a real cost. Test equal fares
   // as well as discounts or premiums on the longer stay.
   if(f==='length')target=batch%3===0?0:clamp(target,-25,25);
   const delta=clamp(target,la-lb-Math.round((hb-lb)*reach),la-lb+Math.round((ha-la)*reach));
   const low=Math.max(lb,la-delta),high=Math.min(hb,ha-delta);
   if(high<low)return;
   b.return_airfare_gbp=low+Math.round((high-low)*rng()**2*.30*ceiling/90);
   a.return_airfare_gbp=b.return_airfare_gbp+delta;
   return [a,b];
 }
 const nearList=SHORT_DESTINATIONS.filter(t=>nearWorld.includes(t.country)&&!indirect.has(t.id));
 function evaluate(f,a,b){
   if([a,b].some(t=>t&&((summerRoutes.has(t.destination_id)&&(t.month<4||t.month>10))||t.usable_days<2.5||(!far(t)&&t.annual_leave_days>4)||hour(t.outbound_departure)<10||(!far(t)&&hour(t.outbound_arrival)<6)||t.return_airfare_gbp<boundsFor(t)[0]||t.return_airfare_gbp>boundsFor(t)[1])))return;
   if([a,b].some(t=>t&&t.flight_duration_hours>=4.5&&t.nights<5))return;
   if(!origins.includes(a.airport)||(b&&a.airport!==b.airport))return;
   if(b&&a.destination_id!==b.destination_id&&mode==='mixed'){
    if(a.departure_date!==b.departure_date||a.return_date!==b.return_date||
       a.annual_leave_days!==b.annual_leave_days||(a.country===b.country)!==(f==='city'))return;
   }
   if(f==='distance'&&b&&(a.country===b.country||Math.abs(a.flight_duration_hours-b.flight_duration_hours)<1.25))return;
   if(b&&a.destination_id===b.destination_id){
    // Meaningful benefit for the extra spend is mandatory. A room/flight
    // split, an arbitrary date change or a few extra minutes cannot qualify.
    if(!seasonalTest(f)&&f!=='length'&&Math.abs(money(a)-money(b))<10)return;
    const [hi,lo]=money(a)>money(b)?[a,b]:[b,a];
    if(seasonalTest(f)&&(seasonOf(a.month)===seasonOf(b.month)||
      Math.abs(hi.usable_days-lo.usable_days)>.1||hi.annual_leave_days!==lo.annual_leave_days||
      hi.nights!==lo.nights||hi.outbound_departure!==lo.outbound_departure||hi.return_arrival!==lo.return_arrival))return;
    if(f==='late'&&(hour(hi.return_arrival)>22||hour(lo.return_arrival)<=22))return;
    if(f==='leave'&&hi.annual_leave_days>=lo.annual_leave_days)return;
    if(f==='length'&&(b.usable_days<=a.usable_days||b.annual_leave_days-a.annual_leave_days!==1||
      b.nights-a.nights!==1||b.return_date!==a.return_date||b.outbound_departure!==a.outbound_departure))return;
    if(!knobs.includes(f))return;
   }
   const x=features(a),y=b?features(b):{},ua=utility(x,w),ub=b?utility(y,w):0;
   const scale=!b?2.2:knobs.includes(f)?4:2.1;
   const probability=sigmoid((ua-ub)*scale);
   const contrast=diff(x,y);
   const {information,impact,rankImpact,centered,forecast}=gain(contrast,scale,b&&a.country!==b.country);
   const balance=4*probability*(1-probability);

   const places=b&&a.destination_id!==b.destination_id?[a,b]:[a];
   const kind=!b?'anchor':mode==='holiday'?'holiday':seasonalTest(f)?'season':f==='destination'?'destination':'holiday';
   const q={kind,factor:f,a,b,scale,batchVersion:15};
   // A close forced choice between two unattractive trips teaches
   // little about relative preference if the traveller rejects both.
   const viable=b?sigmoid(2.2*Math.max(ua,ub)):1;
   let value=(balance*1.65+information*4.2+Math.min(1.8,impact*16)+Math.min(2.5,rankImpact*(f==='rival'?32:22)))*(.22+.78*viable)+rng()*.1;
   if(f==='discover'){
    if(nearWorld.includes(a.country))value+=1.1;
    value+=1.55/Math.sqrt(1+(exposure[a.country]||0));
   }
   if(f==='distance'){
     const visits=freq[b.destination_id]||0;
     value+=3/Math.sqrt(1+visits)+1/(1+(exposure[b.country]||0));
     if(history.slice(-50).some(({question:q})=>q.factor==='distance'&&[q.a,q.b].some(t=>t?.destination_id===b.destination_id)))value-=8;
   }
   if(f==='anchor'){
    // Avoid repeatedly asking about exceptional favourites that are a
    // yes at any plausible price. Calibrate at a reachable fare instead.
    value-=2*Math.abs(probability-.5);
    value-=Math.max(0,money(a)-95)/28;
    if(exposure[a.country])value+=.45;
   }
   if(f==='destination'&&b){
    // Early questions map new countries. Later, fill the gap between
    // one sighting and a second independent decision in that country.
    for(const t of places){
     const n=exposure[t.country]||0;
     value+=n===1?.85:n===0?1.1:.18/Math.sqrt(n);
    }
   }
   if(f!=='audit'&&f!=='checkPair'&&f!=='wild'&&!far(a)&&(!b||!far(b))){
     // Prefer genuinely cheap routes as well as cheap dates on each route.
     // Leave the independent cross-checks and wider exploration untouched.
     const least=b?Math.min(money(a),money(b)):money(a);
     value+=(.16+pressure*.4)*clamp((68-least)/36,0,1);
   }
   if(b&&!far(a)&&!far(b)){
     const premium=[a,b].reduce((sum,t)=>sum+money(t)-fareBand(t)[0],0);
     value-=(.22+pressure)*Math.max(0,(money(a)+money(b))/2-58)/70+.005*premium;
   }
   if(f==='city'&&b){
    // A comparison should resolve a difference between distinct places,
    // with precedence given to places this traveller might consider.
    const cityAppeal=t=>utility(geo(t),w);
    value+=.35*clamp(Math.max(cityAppeal(a),cityAppeal(b)),-1.5,1.5);
    value+=.30*Math.min(exposure[a.country]||0,4);
    value-=.5*Math.abs(a.flight_duration_hours-b.flight_duration_hours);
   }
   if(f==='rival'&&b){
    // Check likely contenders against an independent opponent with a
    // similar chance of making the shortlist.
    const chance=t=>seasonalRanks.get(t.country)?.chance??0;
    value+=.55*Math.sqrt(Math.min(chance(a),chance(b)));
   }
   if(b)value-=.85*Math.max(0,-Math.max(ua,ub));
   if(past.has(signature(q))&&!seasonalTest(f))value-=1.5;
   if(seasonalTest(f)){
     const group=timing(a,a.destination_id).group;
     const groupKey=group+'|'+seasonCode(a,b);
     value+=.7/Math.sqrt(1+(seasonalCoverage.get(groupKey)||0));
     value-=.7*Math.log1p(previousSeasons.get(seasonKey(q))||0);
     if(['aurora','nordic-city','canary','morocco','desert','alpine','mild'].includes(group))value+=.45;
   }
   for(const t of places){
    if(t.destination_id===focus)continue;
    if(used.has(t.destination_id))value-=8;
    if(!freq[t.destination_id])value+=.55;
    value-=.4*(seenCountries.get(t.country)||0);
    const n=freq[t.destination_id]||0;
    value+=.3/Math.sqrt(1+n)+.25*clamp(learned(t),-1,1);
    if(n&&n<=5)value+=.13;
   }
   if(knobs.includes(f))value+=priority[f]*.55+(seasonalTest(f)?.15:0);
   value-=.19*recentTypes.filter(t=>t===f).length;
   return {q,value,probability:forecast,centered};
 }
 for(let i=0;i<10;i++){
  const slot=slots[i];
  let best=null;
  const nProbe=probes.size;
  const options=slot!=='open'?[slot]: [
   ...(nProbe<4?knobs.filter(k=>!probes.has(k)):[]),
   ...(nProbe<2&&slots.slice(i).filter(s=>s==='open').length<=2-nProbe?[]:['mixed','destination'])];
  // A reproducible first question with the date, gateway, leave and
  // outbound time held constant. Every answer is fitted as usual.
  if(!history.length&&!skip&&i===0&&mode==='mixed'&&!fd&&origins.includes('LGW')){
   const intro=(id,fare)=>({...basic(byId.get(id),6,148,{airport:'LGW',dow:5,nights:3,out:IDEAL_OUTBOUND_HOUR,returnHour:18}),return_airfare_gbp:fare});
   best=evaluate('destination',intro('dubrovnik',72),intro('lisbon',56));
  }
  const intro=!!best;
  for(let trial=0;!intro&&trial<(slot==='open'?84:68);trial++){
   const f=options[trial%options.length];
   const trips=pair(f,trial);if(!trips)continue;
   let [a,b]=trips;

   const result=evaluate(f,a,b);if(!result)continue;
   let v=result.value-.55*(volume[f]||0);
   if(f==='mixed'||f==='destination')v+=.12;
   // A variety of trade-offs identifies the price coefficient better than
   // repeatedly choosing the easiest new place to distinguish.
   if(knobs.includes(f)&&count(f)<batch*.4+1)v+=.85;
   if(!best||v>best.v)best={...result,v};
   if(slot==='audit'||slot==='checkPair')break;
  }
  if(!best){
   const a=basic(fd||draw(gatewayPool),6,303,{dow:5,nights:3,out:IDEAL_OUTBOUND_HOUR}),b=basic(draw(gatewayPool.filter(e=>e.country!==a.country)),6,303,{dow:5,nights:3,out:IDEAL_OUTBOUND_HOUR,airport:a.airport});
   best=evaluate(['anchor','audit'].includes(slot)?slot:'mixed',a,['anchor','audit'].includes(slot)?null:b);
  }
  let {q,probability}=best;selected.push(best.centered);
  if(q.b&&!intro&&rng()<.5){[q.a,q.b]=[q.b,q.a];probability=1-probability}
  q.forecast=probability>=.5?'a':'b';
  q.prediction=Math.round(probability*1000)/1000;
  volume[q.factor]=(volume[q.factor]||0)+1;
  if(knobs.includes(q.factor))probes.add(q.factor);
  for(const t of [q.a,q.b])if(t){used.add(t.destination_id);seenCountries.set(t.country,1+(seenCountries.get(t.country)||0))}
  let hash=0;for(const ch of JSON.stringify(q))hash=(Math.imul(hash,31)+ch.charCodeAt(0))|0;
  q.id=['atlas-1',hash,batch,i,mode,focus,skip].join('.');
  cards.push(q);
 }
 // Space checks after selecting all cards to keep presentation independent of selection.
 if(mode==='mixed'){
  const checks=cards.filter(q=>!q.b), rest=cards.filter(q=>q.b);
  if(batch===0){
   const firstPlace=rest.findIndex(q=>q.factor==='destination');
   if(firstPlace>0)rest.unshift(rest.splice(firstPlace,1)[0]);
  }
  for(let i=0;i<10;i++)cards[i]=i>=2&&(i%4===2||!rest.length)&&checks.length?checks.shift():rest.shift();
 }
 lastRound={key:cacheKey,cards,stats};
 return {cards:cards.slice(index),stats};
}
export function nextQuestion(records,model,mode='mixed',focus=''){return deck(records,mode,focus).cards[0]}
export function learnedProfile(records,model=fit(records)){
 const coverage={},cityCoverage=new Map();
 for(const r of records){
  if(r.choice==='skip'||!relevant(r))continue;
  const {a,b}=r.question;
  if(!b||a.destination_id!==b.destination_id||r.choice==='neither'){
   for(const id of new Set([a.destination_id,b?.destination_id].filter(Boolean))){
    cityCoverage.set(id,(cityCoverage.get(id)||0)+1);
   }
  }
  // Same-country choices do not identify a difference between countries.
  if(r.question.a.country===r.question.b?.country&&r.choice!=='neither')continue;
  for(const country of new Set([r.question.a?.country,r.question.b?.country].filter(Boolean))){
   coverage[country]=(coverage[country]||0)+1;
  }
 }
 const bookings=records.filter(relevant).filter(({question,choice})=>
  choice==='neither'||(question.kind==='anchor'&&['a','b'].includes(choice))).length;
 const rankings=Object.entries(coverage).map(([country,choices])=>({
  country,choices,preference_gbp:Math.round((model.weights['country:'+slug(country)]||0)*100/model.weights.fare),
  seasonal_gbp:Object.fromEntries(SEASONS.map(season=>[
    season,Math.round(100*utility(countryContrast(country,season),model.weights)/model.weights.fare)
  ]))
 })).sort((a,b)=>b.preference_gbp-a.preference_gbp);
 const cityRankings=[...new Set([...cityCoverage.keys(),...Object.keys(cityPriors)])].flatMap(id=>{
  const d=byId.get(id);
  if(!d)return [];
  const premium=score=>Math.round(100*score/model.weights.fare);
  const w=model.weights;
  const seasonalScores=SEASONS.map(season=>utility(geo(geoCard(d,monthForSeason(season))),w));
  const base=seasonalScores.reduce((sum,score)=>sum+score,0)/SEASONS.length;
  return [{
   id,destination:d.name,country:d.country,choices:cityCoverage.get(id)??0,
   preference_gbp:premium(base),
   seasonal_gbp:Object.fromEntries(SEASONS.map((season,index)=>[season,premium(seasonalScores[index])]))
  }];
 }).sort((a,b)=>b.preference_gbp-a.preference_gbp);
 return {coverage,bookings,rankings,cityRankings,choices:model.n};
}
