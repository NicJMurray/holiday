import {memo} from 'react';

// Small, seeded travel-print illustrations. Only drawing constants and
// numeric coordinates enter the SVG, never text from a profile or form.
const ink='#123f46',cream='#fff1ce',red='#d24e2b',chalk='#fff9ed';
const repeat=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const path=(d:string,c:string)=>`<path d="${d}" fill="${c}"/>`;
const line=(d:string,c:string,w=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const box=(x:number,y:number,w:number,h:number,c:string)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const disc=(x:number,y:number,r:number,c:string)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const group=(x:number,y:number,s:number,svg:string)=>`<g transform="translate(${x} ${y}) scale(${s})">${svg}</g>`;
const bird=(x:number,y:number,s:number)=>group(x,y,s,path('M-14 -4Q-5 -5 0 1Q6 -7 15 -5Q6 -4 0 5Q-6 -2 -14 -4',ink));
const cloud=(x:number,y:number,s:number)=>group(x,y,s,path('M0 0Q18 -4 30 -4Q34 -14 51 -11C59 -30 90 -30 98 -10Q116 -15 127 -5L170 0Z M-20 5H70L36 7Z',cream));
const boat=(x:number,y:number,s:number)=>group(x,y,s,
  path('M0 0H42L36 5H6Z',ink)+path('M4 -3L23 -41V-3ZM26 -31L40 -3H26Z',chalk)+line('M24 -44V0',ink)+path('M24 -44L34 -42L24 -39',red)+path('M-11 8H46L19 10Z',cream));
function tower(x:number,y:number,s:number,dome:boolean){
 return group(x,y,s,box(-11,-50,22,60,cream)+box(4,-50,7,60,'#cb8a62')+
  (dome?path('M-14 -50Q-14 -70 0 -75Q14 -70 14 -50Z','#257074'):path('M-13 -50L0 -87L13 -50Z',ink))+
  box(-1,-84,2,14,ink)+box(-14,-51,28,4,red)+box(-14,-29,28,3,red)+
  repeat(3,i=>box(i*7-9,-44,4,11,ink))+disc(-3,-17,6,chalk)+disc(-3,-17,1,ink));
}
function town(seed:number){
 let z=seed;
 const r=()=>((z=Math.imul(1664525,z)+1013904223>>>0)/4294967296);
 function street(x:number,y:number,n:number,w:number,slope:number,flat=false){
  return repeat(n,i=>{
   const h=Math.round(14+r()*32),c=[cream,'#ffd899','#ffe9bc','#faad74','#fff5d6'][Math.floor(r()*5)];
   return group(x+i*w,y+slope*i,w/30,
    box(0,-h,31,h+30,c)+box(22,-h,9,h+30,'#c47a56')+
    (flat?box(-1,-h-2,33,3,chalk):path(`M-2 ${-h}l6 -8h21l8 8Z`,r()>.5?red:'#ee7237')+path(`M21 ${-h}l4 -8l8 8Z`,'#993d2b'))+
    repeat(Math.floor(h/12),j=>repeat(3,k=>box(4+k*8,j*11-h+4,3,6,ink))));
  });
 }
 function cypress(x:number,y:number,h:number,c=ink){
  return group(x,y,h/100,path('M-1 0V-12C-16 -10 -6 -88 0 -100C8 -80 14 -12 2 -11V0Z',c));
 }
 function water(y:number,c:string){
  return box(0,y,640,260-y,c)+repeat(64,i=>box(Math.floor(r()*640),Math.round(y+r()*(250-y)),Math.floor(r()*60+3),i%3?1:2,i%3?'#ffffff65':'#ffecad95'));
 }
 function bridge(){
  return line('M180 90Q258 133 376 48Q474 158 575 64Q606 93 650 100','#b74b39',3)+
   line('M160 120L650 114','#af4533',5)+
   [376,575].map((x,i)=>group(x,46+i*16,1-i*.14,line('M-5 105L-3 0M5 105L3 0M-3 6H3M-4 29H4M-4 55H4','#a44432',3))).join('')+
   repeat(19,i=>box(386+i*10,55+Math.round(2*i*5.2-i*i*.53),1,Math.max(0,61-(2*i*5.2-i*i*.53)),'#b44f36'));
 }
 function tram(){
  return group(183,123,.97,
   line('M-130 -150L67 -21L365 -191M62 -10L51 -26H74L65 -10M-250 -64L117 -82L452 -138',ink,2)+
   path('M-52 125L107 77L161 81L73 125Z','#efb570')+line('M91 80L-6 123M140 80L47 125',ink,3)+
   path('M0 10L44 -9H120Q137 -8 141 11L137 90L113 102L33 103L0 84Z',ink)+
   path('M3 12L39 -3V93L3 80Z','#db7b1f')+
   repeat(4,i=>box(6+8*i,15-i*3,5,36+i*3,ink))+
   path('M40 4Q86 -5 136 4L134 86Q89 98 40 87Z','#ffbf16')+
   box(39,10,97,46,cream)+repeat(3,i=>box(44+31*i,14,25,37,ink)+path(`M${45+31*i} 15h21l-21 28Z`,'#377178'))+
   box(64,-7,46,15,ink)+box(74,-3,26,6,cream)+box(40,56,96,4,red)+
   disc(88,73,10,ink)+disc(88,73,7,cream)+disc(52,72,3,red)+disc(124,72,3,red)+
   box(37,90,101,6,ink)+box(43,90,87,2,cream)+box(50,101,14,7,ink)+box(107,101,14,7,ink));
 }
 function pine(x:number,y:number,s:number){
  return group(x,y,s,line('M0 40Q9 -29 -28 -74M0 -8L32 -64M-13 -46L-42 -53',ink,7)+
   repeat(23,i=>disc(Math.round(Math.sin(i*3.8)*56),-57-Math.round(r()*30),10+r()*15,ink)));
 }
 function walls(){
  const turret=(x:number,y:number,s:number)=>group(x,y,s,
    path('M-29 3L-22 -50H22L30 3Z','#ffdda1')+path('M0 3L8 -50H22L30 3Z','#bc754c')+box(-24,-54,49,9,cream)+
    repeat(6,i=>box(i*9-24,-60,5,6,cream))+repeat(3,i=>box(-14+i*14,-35,3,10,ink)));
  return path('M120 215L160 197L197 196L207 178L430 133L640 109V250H472L402 233L357 218L289 220Z','#35585a')+
   path('M155 205L175 190L246 182L271 174L373 161L594 180L535 231L422 215L307 218Z','#df8d52')+
   path('M216 195L223 150L570 116V208L459 211L400 200L365 212Z','#f9cc8a')+
   path('M216 192L384 201L394 140L560 129V207L461 212L405 203L367 214Z','#c88155')+
   repeat(24,i=>box(223+i*14,145-i*1.35,8,8,cream))+
   repeat(13,i=>box(232+i*23,166-i*.95,4,9,ink))+turret(225,195,.75)+turret(367,207,1.15)+turret(510,200,1.7);
 }
 return {r,street,cypress,water,bridge,tram,walls,pine};
}
function paint(id:string,country:string,type:string,month:number){
 const seed=[...id].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0,7);
 const {r,street,cypress,water,bridge,tram,walls,pine}=town(seed);
 const lisbon=id==='lisbon',ragusa=id==='dubrovnik',winter=[12,1,2].includes(month);
 const polar=['Iceland','Finland','Norway'].includes(country);
 const south=['Morocco','Tunisia','Egypt','Türkiye'].includes(country);
 const alpine=['Slovenia','Switzerland','Austria','Georgia','Montenegro','Armenia'].includes(country)||polar;
 const shore=type==='beach'||['Croatia','Malta','Cyprus','Greece'].includes(country)||['nice','kotor','naples','cagliari','marseille','sardinia','ibiza','alicante','san-sebastian','zadar'].includes(id);
 const sunset=lisbon||south||(!ragusa&&!winter&&seed%3===0),snow=winter&&(polar||alpine||!shore&&!south&&!lisbon);
 const sky=snow?'#7fa8c3':sunset?'#ffab64':'#51bade',haze=snow?'#eff4e8':sunset?'#ffdf94':'#ffe7ac';
 const hill=sunset?'#b87358':snow?'#6895a5':'#438ca4';
 let svg=box(0,0,640,250,sky)+repeat(60,i=>box(0,i*3,640,3,haze+Math.round(224*i/60).toString(16).padStart(2,'0')));
 if(winter&&polar)svg=box(0,0,640,250,'#124562')+path('M-20 4Q200 137 488 -20Q300 133 128 62T-20 50','#56d8b7')+repeat(54,()=>disc(r()*640,r()*110,1,cream));
 svg+=disc(lisbon?476:ragusa?150:150+330*r(),65,36,snow?chalk:'#ffefb2')+cloud(11,52,.69)+cloud(489,47,.85)+cloud(266,76,.44);
 svg+=bird(276,34,.84)+bird(305,45,.57)+bird(325,26,.4);
 if(lisbon){
  svg+=path('M0 152L195 90L317 133L385 126L453 137L533 115L564 121L636 88L650 88V202H0Z','#be7858')+
    water(145,'#4ba8a1')+bridge()+boat(444,183,.74)+
    street(0,123,15,22,3)+tower(139,145,1.08,true)+street(0,164,13,30,2)+
    street(-12,150,5,46,8)+street(-16,133,2,80,9)+
    path('M0 174L359 194L422 250H0',ink)+path('M40 244L243 183L347 191L398 249',cream)+
    street(377,223,8,36,-5)+street(471,239,5,43,-6)+cypress(554,220,111)+cypress(579,240,102)+pine(643,213,1.05)+tram();
 }else if(ragusa){
  svg+=path('M0 139L87 128L168 137L242 113L285 113L361 79L391 80L440 49L493 68L548 32L608 40L640 31V191H0',hill)+
    path('M155 150L270 112L321 110L419 74L478 82L610 42L650 57V169Z','#286370')+
    water(146,'#1198aa')+street(228,143,22,19,-1.7)+street(209,162,16,28,-2.4)+tower(321,147,.92,false)+tower(430,141,1.03,true)+
    street(248,170,17,25,-1)+walls()+boat(78,193,1.14)+boat(150,162,.45)+cypress(577,214,134)+cypress(551,224,84)+pine(630,137,1.43)+
    path('M340 250L403 215L425 220L491 194L532 198L576 159L640 144V250',ink)+street(469,254,4,56,-5);
 }else{
  svg+=path('M0 135L93 84L174 127L241 99L348 130L428 109L546 81L640 120V190H0',hill);
  if(alpine)svg+=path('M0 148L100 32L203 128L316 61L370 104L478 40L543 112L604 67L654 107V169H0','#306379')+path('M49 92L100 32L168 95L117 74L108 86L90 66L72 86L79 69ZM421 74L478 40L517 84L470 62L462 72L449 64Z',chalk);
  svg+=water(152,shore?'#159fa9':'#498f97');
  const flat=south||country==='Greece';
  if(shore||alpine){
   svg+=path('M148 174Q275 157 363 121L640 95V217L510 204L349 208L297 189Z',ink)+street(269,155,17,24,-2,flat)+
    tower(455,153,1.32,flat||seed%2===0)+street(201,165,19,26,-.3,flat)+street(358,193,11,29,-1,flat)+boat(105,202,1.25)+boat(49,161,.58);
  }else{
   svg+=street(-5,131,33,20,0,flat)+tower(377,129,1.12,south||seed%4===0)+tower(428,131,.84,south)+street(0,156,23,30,0,flat);
   if(country==='France'&&id==='paris')svg+=path('M222 4L236 71L245 105L274 158H253Q223 101 193 158H170L202 105L211 71Z',ink)+box(195,104,55,6,ink);
   if(id==='porto')svg+=bridge();
   else svg+=path('M0 185L640 158V200H580Q505 143 431 202H383Q308 150 233 210H193Q103 160 43 219H0Z',ink)+line('M0 182L640 155',cream,5);
   svg+=boat(289,228,.73);
  }
  svg+=street(458,233,6,45,-4,flat)+street(-51,253,4,48,2,flat)+cypress(525,214,75)+cypress(546,214,109)+pine(620,183,1.24);
  if(snow)svg+=repeat(88,()=>disc(r()*640,r()*232,1+r(),chalk));
 }
 return svg;
}

export const Postcard=memo(function Postcard({trip}:{trip:any}){
 const svg=paint(trip.destination_id,trip.country,trip.type,trip.month);
 return <svg className="postcard" aria-hidden="true" viewBox="0 0 640 240" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{__html:svg}}/>;
});
