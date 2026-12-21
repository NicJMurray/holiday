// Subjective starting shapes in nominal pounds, Jan to Dec. Centring keeps
// the place intercept separate from the timing of a visit.
const curves={
 city:[-20,-16,-8,3,12,20,22,19,12,2,-12,-8],
 italy:[-33,-29,-12,6,22,32,35,30,23,4,-19,-22],
 coast:[-37,-34,-24,0,21,37,44,42,32,4,-22,-33],
 aurora:[22,25,22,0,5,21,24,19,15,9,8,18],
 alpine:[24,27,17,-5,-3,12,20,21,9,-7,-6,19],
 canary:[15,26,30,21,13,8,3,2,11,16,14,13],
 morocco:[10,26,35,30,17,-4,-25,-26,4,27,21,10],
 desert:[19,27,27,12,-9,-23,-31,-29,-16,12,25,22],
 mild:[-8,0,12,22,25,18,2,1,20,24,8,-5],
 japan:[-9,0,23,32,19,-6,-7,-8,4,20,25,4],
 tropics:[22,24,16,6,-5,-10,-12,-10,-13,-3,10,20],
 south:[21,20,13,1,-8,-17,-19,-13,-5,7,16,22],
};
for(const c of Object.values(curves)){
 const mean=c.reduce((a,b)=>a+b,0)/12;
 c.forEach((v,i)=>c[i]=(v-mean)/80);
}
const byPlace={reykjavik:'aurora',troms:'aurora',rovaniemi:'aurora',chamonix:'alpine',tenerife:'canary',madeira:'canary',seville:'mild',cordoba:'mild',granada:'mild',bali:'city',miami:'desert',rome:'italy'};
const byCountry={Iceland:'aurora',Morocco:'morocco',Egypt:'desert',Tunisia:'mild',Italy:'italy',Montenegro:'coast',Japan:'japan','South Korea':'japan',Australia:'south','New Zealand':'south','South Africa':'south',Argentina:'south',Chile:'south',Brazil:'south',India:'tropics',Thailand:'tropics'};
export function timing(t,id){
 const group=Object.hasOwn(byPlace,id)?byPlace[id]:Object.hasOwn(byCountry,t.country)?byCountry[t.country]:t.type==='beach'?'coast':'city';
 const m=t.month||({winter:1,spring:4,summer:7,autumn:10}[t.season]||6);
 return {prior:curves[group][m-1],group,m};
}

// Illustrative low-end London return benchmarks per traveller, not a fare
// feed. Country estimates are overridden for atypical gateways. Revisit
// independently of preference fitting whenever fare data is refreshed.
const routes={
 Ireland:25,'United Kingdom':32,Italy:32,Montenegro:43,Greece:49,Portugal:35,Spain:32,France:32,Netherlands:49,Belgium:65,Germany:38,Austria:39,Czechia:32,Hungary:32,Poland:27,Denmark:31,Sweden:34,Norway:39,Iceland:50,Finland:58,Estonia:42,Latvia:32,Lithuania:32,Croatia:39,Slovenia:52,'Bosnia and Herzegovina':36,Serbia:42,Albania:28,'North Macedonia':39,Bulgaria:33,Romania:32,'Türkiye':52,Georgia:85,Armenia:95,Azerbaijan:135,Morocco:39,Tunisia:65,Egypt:95,Cyprus:51,Malta:35,Switzerland:49,Luxembourg:37,Slovakia:33,Moldova:48,Kosovo:49,
 Australia:570,'United States':305,Canada:300,Brazil:465,Argentina:580,Chile:560,Peru:535,Colombia:475,Mexico:455,'South Africa':465,Kenya:435,Senegal:290,Ghana:430,Japan:445,India:340,Thailand:380,Vietnam:425,'South Korea':420,'New Zealand':690,Indonesia:485,Singapore:415,'Sri Lanka':410,Taiwan:440
};
const airports={copenhagen:28,ljubljana:38,vilnius:32,dublin:25,galway:35,milan:25,rome:28,florence:74,naples:36,venice:29,bergamo:25,lecce:43,parma:39,santorini:65,naxos:115,crete:54,rhodes:54,corfu:37,athens:49,tenerife:43,madeira:55,lisbon:39,paris:48,amsterdam:59,eindhoven:30,munich:69,frankfurt:62,oslo:32,troms:68,rovaniemi:79,istanbul:39,izmir:52,antalya:39,cappadocia:96,marrakech:34,agadir:36,tbilisi:75,kutaisi:68,'new-york':250,boston:265,toronto:270,vancouver:365,'los-angeles':330,'san-francisco':340,cusco:630,goa:430,kyoto:495};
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
