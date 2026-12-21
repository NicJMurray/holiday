// Northern-hemisphere travel seasons. Use April etc. only for generating
// dates and estimating offers. Preference scores use the season alone.
export const SEASONS=['winter','spring','summer','autumn'];
export const SEASON_MONTHS=[[12,1,2],[3,4,5],[6,7,8],[9,10,11]];
export const seasonOf=month=>SEASONS[Math.floor((month%12)/3)];
export const monthForSeason=season=>SEASON_MONTHS[SEASONS.indexOf(season)]?.[1]??6;

// Subjective starting offsets in nominal pounds: winter, spring, summer,
// autumn. Centre them so the country baseline stays season-neutral.
const curves={
 city:[-16,6,19,1],
 italy:[-24,13,18,8],
 coast:[-31,4,35,10],
 aurora:[18,-6,18,0],
 "nordic-city":[8,3,8,3],
 alpine:[24,-5,16,-5],
 canary:[27,22,-12,18],
 morocco:[24,30,-24,23],
 desert:[22,20,-28,17],
 mild:[-5,21,4,21],
 japan:[1,22,-8,16],
 tropics:[24,8,-16,-7],
 south:[22,3,-15,-1],
};
const seasonalOffsets=Object.fromEntries(Object.entries(curves).map(([group,values])=>{
 const mean=values.reduce((a,b)=>a+b,0)/values.length;
 return [group, values.map(v=>(v-mean)/80)];
}));
const byPlace={innsbruck:'alpine',lanzarote:'canary','gran-canaria':'canary',fuerteventura:'canary',sal:'canary',reykjavik:'aurora',troms:'aurora',rovaniemi:'aurora',chamonix:'alpine',tenerife:'canary',madeira:'canary',seville:'mild',cordoba:'mild',granada:'mild',bali:'city',miami:'desert',rome:'italy',copenhagen:'nordic-city'};
const byCountry={Jordan:'desert',Algeria:'mild',Iceland:'aurora',Morocco:'morocco',Egypt:'desert',Tunisia:'mild',Italy:'italy',Montenegro:'coast',Japan:'japan','South Korea':'japan',Australia:'south','New Zealand':'south','South Africa':'south',Argentina:'south',Chile:'south',Brazil:'south',India:'tropics',Thailand:'tropics'};
export function timing(t,id){
 const group=Object.hasOwn(byPlace,id)?byPlace[id]:Object.hasOwn(byCountry,t.country)?byCountry[t.country]:t.type==='beach'?'coast':'city';
 const season=Number.isInteger(t.month)?seasonOf(t.month):(t.season||'summer');
 const index=SEASONS.indexOf(season);
 return {prior:seasonalOffsets[group][index]??0,group,index};
}

// Illustrative low-end London return benchmarks per traveller, not a fare
// feed. Country estimates are overridden for atypical gateways. Revisit
// independently of preference fitting whenever fare data is refreshed.
const routes={Jordan:98,'Cape Verde':169,Algeria:99,Gibraltar:55,
 Ireland:25,'United Kingdom':32,Italy:32,Montenegro:43,Greece:49,Portugal:35,Spain:32,France:32,Netherlands:49,Belgium:65,Germany:38,Austria:39,Czechia:32,Hungary:32,Poland:27,Denmark:31,Sweden:34,Norway:39,Iceland:50,Finland:58,Estonia:42,Latvia:32,Lithuania:32,Croatia:39,Slovenia:52,'Bosnia and Herzegovina':36,Serbia:42,Albania:28,'North Macedonia':39,Bulgaria:33,Romania:32,'Türkiye':52,Georgia:85,Armenia:95,Azerbaijan:135,Morocco:39,Tunisia:65,Egypt:95,Cyprus:51,Malta:35,Switzerland:49,Luxembourg:37,Slovakia:33,Moldova:48,Kosovo:49,
 Australia:570,'United States':305,Canada:300,Brazil:465,Argentina:580,Chile:560,Peru:535,Colombia:475,Mexico:455,'South Africa':465,Kenya:435,Senegal:290,Ghana:430,Japan:445,India:340,Thailand:380,Vietnam:425,'South Korea':420,'New Zealand':690,Indonesia:485,Singapore:415,'Sri Lanka':410,Taiwan:440
};
const airports={'ponta-delgada':86,hurghada:89,'sharm-el-sheikh':90,luxor:150,casablanca:76,djerba:84,innsbruck:66,copenhagen:28,ljubljana:38,vilnius:32,dublin:25,galway:35,milan:25,rome:28,florence:74,naples:36,venice:29,bergamo:25,lecce:43,parma:39,santorini:65,naxos:115,crete:54,rhodes:54,corfu:37,athens:49,tenerife:43,madeira:55,lisbon:39,paris:48,amsterdam:59,eindhoven:30,munich:69,frankfurt:62,oslo:32,troms:68,rovaniemi:79,istanbul:39,izmir:52,antalya:39,cappadocia:96,marrakech:34,agadir:36,tbilisi:75,kutaisi:68,'new-york':250,boston:265,toronto:270,vancouver:365,'los-angeles':330,'san-francisco':340,cusco:630,goa:430,kyoto:495};
export function fareBand(t){
 const id=t.destination_id??t.id, m=t.month||6;
 const base=Object.hasOwn(airports,id)?airports[id]:Object.hasOwn(routes,t.country)?routes[t.country]:null;
 if(!base)return null;
 const summer=m===7||m===8;
 const beach=t.type==='beach'||['Greece','Croatia','Montenegro','Türkiye','Cyprus'].includes(t.country);
 const long=base>=200;
 let demand=[0,0,.04,.14,.11,.18,.35,.42,.14,.08,0,.20][m-1];
 if(beach&&summer)demand+=.28;
 if(['troms','rovaniemi','chamonix'].includes(id)&&[1,2,12].includes(m))demand+=.35;
 if(['tenerife','madeira'].includes(id)||t.country==='Morocco')demand=[.02,.12,.08,.16,.08,.12,.40,.52,.13,.18,.02,.22][m-1];
 if(long)demand*=.48;
 const airport=long?0:t.airport==='LHR'?Math.max(15,Math.round(58-base)):t.airport==='LGW'?5:0;
 const convenience=!long&&['Fri','Thu'].includes(t.departure_date?['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(t.departure_date).getUTCDay()]:'')?4:0;
 const low=Math.round(base*(1+demand)+airport+convenience);
 return [low,low+(long?95:Math.round(37+base*.52))];
}
