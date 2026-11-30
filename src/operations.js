/* Deterministic daily airport operations. All times are airport-local seconds.
   Positions in metres. Not real flight data or operational aviation software. */
(function(root,factory){if(typeof module!=='undefined')module.exports=factory(require('./world.js'));else root.AIRPORT_OPS=factory(root.AIRPORT_WORLD)})(globalThis,function(W){
'use strict';
const DAY=86400, STEP=5, SLOTS=DAY/STEP, CELL=150, SAFE=125;
const mod=(n,m=DAY)=>((n%m)+m)%m, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const round5=n=>Math.ceil(n/STEP)*STEP;
const routes=[
['LH','Lufthansa','FRA','Frankfurt','A320',180,55],['LH','Lufthansa','MUC','Munich','A319',144,50],
['LH','Lufthansa','HAM','Hamburg','A320',180,55],['LH','Lufthansa','BER','Berlin','A321',205,60],
['LH','Lufthansa','JFK','New York','A350',293,110],['LH','Lufthansa','ORD','Chicago','B747',364,125],
['LH','Lufthansa','BOS','Boston','A330',260,105],['LH','Lufthansa','LAX','Los Angeles','A350',293,120],
['LH','Lufthansa','GRU','São Paulo','B787',294,120],['LH','Lufthansa','HND','Tokyo Haneda','A350',293,125],
['LH','Lufthansa','SIN','Singapore','A350',293,120],['LH','Lufthansa','MAD','Madrid','A321',205,60],
['LH','Lufthansa','FCO','Rome','A320',180,55],['LH','Lufthansa','ATH','Athens','A320',180,60],
['LH','Lufthansa','LIS','Lisbon','A321',205,60],['LH','Lufthansa','HEL','Helsinki','A220',145,50],
['LH','Lufthansa','ARN','Stockholm','A320',180,55],['LH','Lufthansa','OSL','Oslo','A320',180,55],
['KL','KLM','AMS','Amsterdam','B737',186,50],['KL','KLM','AMS','Amsterdam','E190',100,45],
['AF','Air France','CDG','Paris CDG','A220',148,50],['AF','Air France','CDG','Paris CDG','A320',174,55],
['BA','British Airways','LHR','London Heathrow','A320',180,55],['BA','British Airways','LHR','London Heathrow','A321',205,60],
['SK','SAS','CPH','Copenhagen','A320',180,50],['SK','SAS','ARN','Stockholm','A320',180,50],
['LX','SWISS','ZRH','Zurich','A220',145,50],['OS','Austrian','VIE','Vienna','E195',120,45],
['LO','LOT','WAW','Warsaw','E190',106,45],['AY','Finnair','HEL','Helsinki','A320',174,55],
['TK','Turkish Airlines','IST','Istanbul','A321',205,65],['TK','Turkish Airlines','IST','Istanbul','B777',349,95],
['EK','Emirates','DXB','Dubai','A380',489,145],['QR','Qatar Airways','DOH','Doha','A350',283,115],
['EY','Etihad','AUH','Abu Dhabi','B787',290,110],['UA','United','EWR','Newark','B787',257,110],
['DL','Delta','ATL','Atlanta','A330',282,110],['AA','American','DFW','Dallas','B787',285,115],
['AC','Air Canada','YYZ','Toronto','B787',298,110],['SQ','Singapore Airlines','SIN','Singapore','A350',253,120],
['NH','ANA','HND','Tokyo Haneda','B787',246,115],['JL','Japan Airlines','NRT','Tokyo Narita','B787',206,115],
['KE','Korean Air','ICN','Seoul','B777',291,120],['CX','Cathay Pacific','HKG','Hong Kong','A350',280,120],
['ET','Ethiopian','ADD','Addis Ababa','B787',270,110],['MS','EgyptAir','CAI','Cairo','B737',154,65],
['AT','Royal Air Maroc','CMN','Casablanca','B737',160,60],['TP','TAP Air Portugal','LIS','Lisbon','A320',174,55],
['IB','Iberia','MAD','Madrid','A321',200,60],['AZ','ITA Airways','FCO','Rome','A220',148,50],
['A3','Aegean','ATH','Athens','A320',174,60],['EI','Aer Lingus','DUB','Dublin','A320',174,55],
['U2','easyJet','LGW','London Gatwick','A320',186,45],['FR','Ryanair','STN','London Stansted','B737',189,40],
['EW','Eurowings','PMI','Palma de Mallorca','A320',180,50],['EW','Eurowings','DUS','Düsseldorf','A319',144,45],
['BT','airBaltic','RIX','Riga','A220',148,50],['LG','Luxair','LUX','Luxembourg','Q400',76,40],
['WF','Widerøe','BGO','Bergen','E190',110,45],['KM','KM Malta','MLA','Malta','A320',180,55],
['OU','Croatia Airlines','ZAG','Zagreb','A220',145,50],['JU','Air Serbia','BEG','Belgrade','A319',144,50],
['RO','TAROM','OTP','Bucharest','B737',150,50],['LH','Lufthansa','GVA','Geneva','CRJ900',90,45],
['EN','Air Dolomiti','BLQ','Bologna','E195',122,45],['EN','Air Dolomiti','FLR','Florence','E190',100,45],
['DE','Condor','FUE','Fuerteventura','A321',220,70],['DE','Condor','CUN','Cancún','A330',310,120],
['X3','TUIfly','TFS','Tenerife','B737',189,65],['EW','Eurowings','NCE','Nice','A319',144,45],
['LH','Lufthansa','PRG','Prague','CRJ900',90,45],['LH','Lufthansa','BRU','Brussels','A319',144,45]
];
const cargo=[
['D0','DHL Aviation','LEJ','Leipzig','B777F',0,80],['FX','FedEx','CDG','Paris CDG','B767F',0,75],
['5X','UPS','CGN','Cologne','B767F',0,75],['LH','Lufthansa Cargo','FRA','Frankfurt','B777F',0,80],
['CV','Cargolux','LUX','Luxembourg','B747F',0,95],['QR','Qatar Cargo','DOH','Doha','B777F',0,100]
];
const types={A319:[34,36],A320:[38,36],A321:[45,36],A220:[38,35],B737:[40,36],E190:[36,29],E195:[42,35],CRJ900:[36,25],Q400:[33,28],A330:[64,60],A350:[67,65],B747:[76,68],B787:[63,60],B777:[74,65],A380:[73,80],B777F:[64,65],B767F:[55,48],B747F:[76,68]};
const isWide=t=>types[t][1]>40;
const fieldTime=new Intl.DateTimeFormat('en-GB',{timeZone:W.timezone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function localSeconds(date=new Date()){const p=Object.fromEntries(fieldTime.formatToParts(date).map(x=>[x.type,x.value]));return +p.hour*3600+ +p.minute*60+ +p.second+date.getMilliseconds()/1000}
function hhmm(t){t=mod(t);return String(Math.floor(t/3600)).padStart(2,'0')+':'+String(Math.floor(t/60)%60).padStart(2,'0')}
function buildPath(s,run,departure){
 const z=run.z, sg=Math.sign(z), parallel=sg*945, cross=s.kind==='contact'?(Math.abs(s.x)>1130?Math.sign(s.x)*2260:0):Math.sign(s.x)*2260;
 const pts=[], add=(x,z,y=0)=>pts.push({x,z,y}), seg=[];
 function go(x,z,y,speed,state,profile='linear',fixed){const a=pts.at(-1),d=Math.hypot(x-a.x,z-a.z,y-a.y);if(d<.01)return;add(x,z,y);const t=round5(fixed||d/speed);seg.push({a,b:pts.at(-1),t,state,profile});}
 const tax=(x,z)=>go(x,z,0,12,'Taxiing');
 let rwStart=0,rwEnd=0;
 if(!departure){
  add(-3250,z,155);go(-1700,z,0,66,'Approach','linear',25);
  go(500,z,0,37,'Landing','brake',60);
  tax(500,sg*1080);rwEnd=seg.reduce((a,b)=>a+b.t,0);tax(370,parallel);
  tax(cross,parallel);tax(cross,s.taxiZ);tax(s.x,s.taxiZ);go(s.x,s.z,0,3.8,'Docking');
 }else{
  add(s.x,s.z);go(s.x,s.taxiZ,0,2.7,'Pushback');tax(cross,s.taxiZ);tax(cross,parallel);tax(-1800,parallel);tax(-1930,sg*1080);
  rwStart=seg.reduce((a,b)=>a+b.t,0);go(-1930,z,0,8,'Entering runway');go(2000,z,0,65,'Take-off','accelerate',65);go(3250,z,155,78,'Climb','linear',20);rwEnd=seg.reduce((a,b)=>a+b.t,0);
 }
 let time=0;for(const p of seg){p.start=time;time+=p.t;p.end=time;p.heading=mod(Math.atan2(p.b.x-p.a.x,-(p.b.z-p.a.z))*180/Math.PI,360);if(p.state==='Pushback')p.heading=mod(p.heading+180,360);}
 const parkedHeading=mod(Math.atan2(0,-(s.z-s.taxiZ))*180/Math.PI,360);
 function at(t){t=clamp(t,0,time);let i=seg.findIndex(p=>t<p.end);if(i<0)i=seg.length-1;const p=seg[i],q=clamp((t-p.start)/p.t,0,1);let u=q,v=1;
  if(p.profile==='brake'){u=1.65*q-.65*q*q;v=1.65-1.3*q}
  if(p.profile==='accelerate'){u=.45*q+.55*q*q;v=.45+1.1*q}
  let heading=p.heading;const blend=(a,b,f)=>{f=clamp(f,0,1);f=f*f*(3-2*f);return mod(a+(mod(b-a+180,360)-180)*f,360)};
  if(p.state!=='Pushback'){if(i&&q*p.t<3)heading=blend(seg[i-1].heading,p.heading,(q*p.t+3)/6);if(i+1<seg.length&&(1-q)*p.t<3)heading=blend(p.heading,seg[i+1].heading,(3-(1-q)*p.t)/6);}
  return {x:p.a.x+(p.b.x-p.a.x)*u,z:p.a.z+(p.b.z-p.a.z)*u,y:p.a.y+(p.b.y-p.a.y)*u,heading,speed:Math.hypot(p.b.x-p.a.x,p.b.z-p.a.z)/p.t*v*3.6,state:p.state};
 }
 const samples=[];for(let t=0;t<=time;t+=STEP){const p=at(t);samples.push([t,p.x,p.z]);}
 return {time,at,samples,rwStart,rwEnd,parkedHeading,segments:seg};
}
const pathCache=new Map();
function paths(s){if(!pathCache.has(s.id)){const run=W.runways.find(r=>Math.sign(r.z)===(Math.sign(s.z)||1));pathCache.set(s.id,{run,arr:buildPath(s,run,false),dep:buildPath(s,run,true)});}return pathCache.get(s.id)}
const hours=[2,2,2,2,2,10,22,25,26,24,23,23,23,23,23,25,27,27,26,24,23,20,12,2];
function plan(){
 const grid=Array.from({length:SLOTS},()=>null), rwy={N:new Uint8Array(SLOTS),S:new Uint8Array(SLOTS)}, gates=new Map(W.stands.map(s=>[s.id,[]])), out=[];
 const slot=t=>mod(Math.round(t/STEP),SLOTS), key=(x,z)=>Math.floor(x/CELL)+','+Math.floor(z/CELL);
 function clear(path,start,r){
  for(let t=path.rwStart-5;t<=path.rwEnd+20;t+=STEP)if(rwy[r][slot(start+t)])return false;
  for(const [t,x,z] of path.samples){const g=grid[slot(start+t)];if(!g)continue;const ix=Math.floor(x/CELL),iz=Math.floor(z/CELL);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const list=g.get((ix+dx)+','+(iz+dz));if(list&&list.some(p=>(p[0]-x)**2+(p[1]-z)**2<SAFE*SAFE))return false}}
  return true;
 }
 function reserve(path,start,r){
  for(let t=path.rwStart-5;t<=path.rwEnd+20;t+=STEP)rwy[r][slot(start+t)]=1;
  for(const [t,x,z] of path.samples){const n=slot(start+t),g=grid[n]||(grid[n]=new Map()),k=key(x,z);if(!g.has(k))g.set(k,[]);g.get(k).push([x,z]);}
 }
 const gateClear=(s,a,b)=>gates.get(s.id).every(([c,d])=>[-DAY,0,DAY].every(k=>b+90<=c+k||a>=d+k+90));
 let serial=0, skipped=0;const uses=new Map(),routeUses=new Map();
 for(let h=0;h<24;h++)for(let j=0;j<hours[h];j++){
  const n=serial++, target=round5(h*3600+(j+.35)*3600/hours[h]), freight=h<5||h>=23;
  // Foreign long-haul airlines are deliberately limited to one daily frequency.
  const source=freight?cargo:routes, maxUses=r=>freight?9:isWide(r[4])?(r[0]==='LH'?2:1):r[0]==='LH'||r[0]==='KL'||r[0]==='BA'||r[0]==='AF'?12:6;
  let idx=(n*31+h*7)%source.length, route;
  for(let k=0;k<source.length;k++){const r=source[(idx+k)%source.length],rk=r.join('|');if((routeUses.get(rk)||0)<maxUses(r)){route=r;break}}
  if(!route){skipped++;continue}
  const [code,airline,iata,city,type,capacity,turn]=route, wide=isWide(type);
  let candidates=W.stands.filter(s=>freight?s.kind==='cargo':s.kind!=='cargo'&&(!wide||s.size==='wide')&&(wide||s.size==='medium'));
  candidates=candidates.sort((a,b)=>((uses.get(a.id)||0)-(uses.get(b.id)||0))||((W.stands.indexOf(a)+n*37)%120)-((W.stands.indexOf(b)+n*37)%120));
  let found=null;
  for(let delay=0;delay<=900&&!found;delay+=30){
   const landing=target+delay; // planned touchdown, not gate arrival
   if(!freight&&landing>=23*3600)break;
   for(const s of candidates){
    const p=paths(s), a=landing-25, on=a+p.arr.time;
    if(!clear(p.arr,a,p.run.id))continue;
    const minTurn=(turn+(n%4)*5)*60;
    let off=round5(on+minTurn);
    if(!freight&&(off+p.dep.time>23*3600))off=DAY+5*3600+round5((n%40)*85);
    for(let d=0;d<=1800;d+=30){
     const b=off+d;if(!freight&&mod(b)>=23*3600)break;
     if(!freight&&mod(b+p.dep.time)>=23*3600)break;
     if(!gateClear(s,on,b))continue;
     if(!clear(p.dep,b,p.run.id))continue;
     found={s,p,a,on,b};break;
    }
    if(found)break;
   }
  }
  if(!found){skipped++;continue}
  const {s,p,a,on,b}=found;reserve(p.arr,a,p.run.id);reserve(p.dep,b,p.run.id);gates.get(s.id).push([on,b]);uses.set(s.id,(uses.get(s.id)||0)+1);routeUses.set(route.join('|'),(routeUses.get(route.join('|'))||0)+1);
  const number=100+n*2, load=capacity?Math.round(capacity*(.72+(n%24)/100)):0;
  out.push({id:'R'+n,arrival:code+' '+number,departure:code+' '+(number+1),airline,code,iata,city,type,capacity,pax:load,cargo:freight?Math.round(28+(n%65)):Math.round((wide?7:1)+(n%10)*.6),gate:s.id,stand:s,runway:p.run.west,run:p.run.id,arrivalPath:p.arr,departurePath:p.dep,approach:a,touchdown:a+25,on,off:b,takeoff:b+p.dep.rwEnd-20,exit:b+p.dep.time,freight});
 }
 return {rotations:out,skipped,planned:serial};
}
// Preserve every arrival, gate and flight number; move departure slots only into free intervals.
function extendStays(flights){
 const slots=Array.from({length:SLOTS},()=>[]),runway={N:Array.from({length:SLOTS},()=>[]),S:Array.from({length:SLOTS},()=>[])};
 const slot=t=>mod(Math.round(t/STEP),SLOTS);
 function change(f,p,start,add){for(const [t,x,z] of p.samples){const a=slots[slot(start+t)];if(add)a.push({f,p,x,z});else{const i=a.findIndex(v=>v.f===f&&v.p===p);if(i>=0)a.splice(i,1)}}for(let t=p.rwStart-5;t<=p.rwEnd+20;t+=STEP){const a=runway[f.run][slot(start+t)];if(add)a.push(f);else{const i=a.indexOf(f);if(i>=0)a.splice(i,1)}}}
 function free(f,p,start){for(let t=p.rwStart-5;t<=p.rwEnd+20;t+=STEP)if(runway[f.run][slot(start+t)].length)return false;for(const [t,x,z] of p.samples)if(slots[slot(start+t)].some(v=>(v.x-x)**2+(v.z-z)**2<SAFE*SAFE))return false;return true}
 const byGate=new Map();for(const f of flights){if(!byGate.has(f.gate))byGate.set(f.gate,[]);byGate.get(f.gate).push(f);change(f,f.arrivalPath,f.approach,true);change(f,f.departurePath,f.off,true)}
 for(const f of flights.slice().sort((a,b)=>b.on-a.on)){
  if(f.freight)continue;
  const p=f.departurePath,wide=isWide(f.type),old=f.off;
  const next=Math.min(...byGate.get(f.gate).map(g=>g===f?f.on+DAY:g.on+Math.ceil((f.on+1-g.on)/DAY)*DAY));
  // Leave time for the previous tug and the incoming stand service to clear.
  let cap=Math.min(next-900,f.approach+DAY-p.time-600);
  const overnight=old>=DAY||f.on>=16*3600&&next>=DAY+6*3600;
  let desired=overnight?Math.max(old,DAY+5*3600+((Number(f.id.slice(1))*137)%5700)):Math.max(old,f.on+(wide?(f.type==='A380'||f.type==='B747'?270:225):145)*60);
  desired=Math.min(cap,desired);if(desired<old+60)continue;
  change(f,p,old,false);
  let chosen=old;
  for(let b=round5(desired);b>=old+60;b-=30){if(b>cap)continue;const dep=mod(b+p.rwEnd-20),end=mod(b+p.time);if(mod(b)<5*3600||dep<5*3600||dep>=23*3600||end>=23*3600||free(f,p,b)===false)continue;chosen=b;break}
  change(f,p,chosen,true);f.off=chosen;f.takeoff=chosen+p.rwEnd-20;f.exit=chosen+p.time;
 }
}
// Additional daytime freighter: precomputed against every original movement and gate stay.
// A fixed slot avoids the expensive live search on startup, especially on slower laptops.
const result=plan(), flights=result.rotations;extendStays(flights);
{
 const s=W.stands.find(s=>s.id==="L2"),p=paths(s),f={"id":"R1003","arrival":"LH 1806","departure":"LH 1807","airline":"Lufthansa Cargo","code":"LH","iata":"FRA","city":"Frankfurt","type":"B777F","capacity":0,"pax":0,"cargo":76,"gate":"L2","runway":"08R","run":"S","approach":62645,"touchdown":62670,"on":63010,"off":70800,"takeoff":71340,"exit":71360,"freight":true};
 flights.push({...f,stand:s,arrivalPath:p.arr,departurePath:p.dep});result.planned++;
}
// Precomputed passenger network preserves all physical movement and service slots.
const networkAssignments=[["R10","LG","Luxair","LUX","Luxembourg"],["R11","EW","Eurowings","AGP","Málaga"],["R12","AF","Air France","MRS","Marseille"],["R13","LH","Lufthansa","BOS","Boston"],["R14","AA","American","ORD","Chicago"],["R15","X3","TUIfly","LPA","Gran Canaria"],["R16","EN","Air Dolomiti","BLQ","Bologna"],["R17","WF","Widerøe","SVG","Stavanger"],["R18","EW","Eurowings","SJJ","Sarajevo"],["R19","AY","Finnair","HEL","Helsinki"],["R20","LH","Lufthansa","FRA","Frankfurt"],["R21","FR","Ryanair","ALC","Alicante"],["R22","LH","Lufthansa","LAX","Los Angeles"],["R23","UA","United","DEN","Denver"],["R24","DE","Condor","SSH","Sharm el-Sheikh"],["R25","EI","Aer Lingus","DUB","Dublin"],["R26","AF","Air France","TLS","Toulouse"],["R27","BT","airBaltic","RIX","Riga"],["R28","MS","EgyptAir","CAI","Cairo"],["R29","LH","Lufthansa","JFK","New York"],["R30","DL","Delta","ATL","Atlanta"],["R31","DE","Condor","CUN","Cancún"],["R32","BT","airBaltic","TMP","Tampere"],["R33","WF","Widerøe","KRS","Kristiansand"],["R34","EW","Eurowings","SOF","Sofia"],["R35","U2","easyJet","PMO","Palermo"],["R36","DL","Delta","MSP","Minneapolis"],["R37","AC","Air Canada","YYZ","Toronto"],["R38","X3","TUIfly","TFS","Tenerife"],["R39","EN","Air Dolomiti","TRS","Trieste"],["R40","EN","Air Dolomiti","TRN","Turin"],["R41","LH","Lufthansa","HAM","Hamburg"],["R42","EW","Eurowings","BCN","Barcelona"],["R43","LH","Lufthansa","NUE","Nuremberg"],["R44","X3","TUIfly","HER","Heraklion"],["R45","LH","Lufthansa","JNB","Johannesburg"],["R46","SQ","Singapore Airlines","SIN","Singapore"],["R47","DE","Condor","KGS","Kos"],["R48","EW","Eurowings","LCA","Larnaca"],["R49","LX","SWISS","ZRH","Zurich"],["R50","OU","Croatia Airlines","DBV","Dubrovnik"],["R51","X3","TUIfly","FUE","Fuerteventura"],["R52","LH","Lufthansa","SFO","San Francisco"],["R53","AA","American","DFW","Dallas"],["R54","X3","TUIfly","RHO","Rhodes"],["R55","AF","Air France","CDG","Paris CDG"],["R56","WF","Widerøe","AES","Ålesund"],["R57","AF","Air France","LYS","Lyon"],["R58","A3","Aegean","ATH","Athens"],["R59","LH","Lufthansa","DEL","Delhi"],["R60","JL","Japan Airlines","NRT","Tokyo Narita"],["R61","X3","TUIfly","ACE","Lanzarote"],["R62","OS","Austrian","VIE","Vienna"],["R63","WF","Widerøe","TOS","Tromsø"],["R64","DE","Condor","JTR","Santorini"],["R65","BA","British Airways","LHR","London Heathrow"],["R66","LH","Lufthansa","PVG","Shanghai"],["R67","RO","TAROM","OTP","Bucharest"],["R68","LH","Lufthansa","SEA","Seattle"],["R69","EK","Emirates","DXB","Dubai"],["R70","LH","Lufthansa","DRS","Dresden"],["R71","EW","Eurowings","SVQ","Seville"],["R72","BT","airBaltic","TLL","Tallinn"],["R73","AZ","ITA Airways","FCO","Rome"],["R74","FR","Ryanair","PMI","Palma de Mallorca"],["R75","LH","Lufthansa","IAD","Washington Dulles"],["R76","CX","Cathay Pacific","HKG","Hong Kong"],["R77","AT","Royal Air Maroc","CMN","Casablanca"],["R78","OU","Croatia Airlines","ZAG","Zagreb"],["R79","LG","Luxair","LUX","Luxembourg"],["R80","EW","Eurowings","VLC","Valencia"],["R81","LH","Lufthansa","STR","Stuttgart"],["R82","LH","Lufthansa","BLR","Bengaluru"],["R83","ET","Ethiopian","ADD","Addis Ababa"],["R84","X3","TUIfly","AYT","Antalya"],["R85","EN","Air Dolomiti","VRN","Verona"],["R86","WF","Widerøe","TRD","Trondheim"],["R87","DE","Condor","HRG","Hurghada"],["R88","DE","Condor","HER","Heraklion"],["R89","LH","Lufthansa","MIA","Miami"],["R90","FR","Ryanair","FAO","Faro"],["R91","EW","Eurowings","ZAD","Zadar"],["R92","LO","LOT","WAW","Warsaw"],["R93","TK","Turkish Airlines","IST","Istanbul"],["R94","SK","SAS","CPH","Copenhagen"],["R95","BT","airBaltic","RIX","Riga"],["R96","AF","Air France","BOD","Bordeaux"],["R97","FR","Ryanair","TSF","Treviso"],["R98","LH","Lufthansa","BOM","Mumbai"],["R99","FR","Ryanair","GDN","Gdańsk"],["R100","JU","Air Serbia","BEG","Belgrade"],["R101","AF","Air France","NCE","Nice"],["R102","WF","Widerøe","MOL","Molde"],["R103","A3","Aegean","SKG","Thessaloniki"],["R104","TP","TAP Air Portugal","LIS","Lisbon"],["R105","LH","Lufthansa","CPT","Cape Town"],["R106","FR","Ryanair","CTA","Catania"],["R107","EW","Eurowings","OLB","Olbia"],["R108","EN","Air Dolomiti","TRN","Turin"],["R109","WF","Widerøe","SVG","Stavanger"],["R110","BA","British Airways","LHR","London Heathrow"],["R111","U2","easyJet","ABZ","Aberdeen"],["R112","DE","Condor","FNC","Madeira"],["R113","FR","Ryanair","DUB","Dublin"],["R114","EW","Eurowings","HER","Heraklion"],["R115","EN","Air Dolomiti","VRN","Verona"],["R116","U2","easyJet","BIL","Bilbao"],["R117","U2","easyJet","LYS","Lyon"],["R118","AF","Air France","TLS","Toulouse"],["R119","OU","Croatia Airlines","SPU","Split"],["R120","MS","EgyptAir","CAI","Cairo"],["R121","DE","Condor","AGP","Málaga"],["R122","EW","Eurowings","BRI","Bari"],["R124","LX","SWISS","GVA","Geneva"],["R126","TP","TAP Air Portugal","OPO","Porto"],["R128","TK","Turkish Airlines","IST","Istanbul"],["R129","AF","Air France","MRS","Marseille"],["R130","EW","Eurowings","HAM","Hamburg"],["R131","EN","Air Dolomiti","FLR","Florence"],["R132","WF","Widerøe","BGO","Bergen"],["R133","U2","easyJet","BIA","Bastia"],["R134","DE","Condor","ACE","Lanzarote"],["R135","U2","easyJet","NTE","Nantes"],["R136","AZ","ITA Airways","LIN","Milan Linate"],["R137","LH","Lufthansa","MUC","Munich"],["R138","LO","LOT","SZZ","Szczecin"],["R139","SK","SAS","OSL","Oslo"],["R140","DE","Condor","KGS","Kos"],["R141","BT","airBaltic","TMP","Tampere"],["R142","AF","Air France","BOD","Bordeaux"],["R143","OU","Croatia Airlines","DBV","Dubrovnik"],["R144","DE","Condor","LPA","Gran Canaria"],["R145","BT","airBaltic","TLL","Tallinn"],["R146","SK","SAS","ARN","Stockholm"],["R147","AZ","ITA Airways","FCO","Rome"],["R148","WF","Widerøe","BOO","Bodø"],["R149","KM","KM Malta","MLA","Malta"],["R150","BT","airBaltic","VNO","Vilnius"],["R151","U2","easyJet","GIB","Gibraltar"],["R152","OU","Croatia Airlines","ZAG","Zagreb"],["R153","LH","Lufthansa","FMO","Münster"],["R154","KL","KLM","AMS","Amsterdam"],["R156","U2","easyJet","BSL","Basel"],["R157","LX","SWISS","GVA","Geneva"],["R158","U2","easyJet","LPL","Liverpool"],["R159","EI","Aer Lingus","ORK","Cork"],["R160","LH","Lufthansa","FRA","Frankfurt"],["R161","EN","Air Dolomiti","VCE","Venice"],["R162","U2","easyJet","MRS","Marseille"],["R163","LO","LOT","KTW","Katowice"],["R164","IB","Iberia","MAD","Madrid"],["R165","OU","Croatia Airlines","SPU","Split"],["R166","EW","Eurowings","FAO","Faro"],["R167","EI","Aer Lingus","DUB","Dublin"],["R168","EW","Eurowings","BER","Berlin"],["R169","LH","Lufthansa","GOT","Gothenburg"],["R170","TP","TAP Air Portugal","LIS","Lisbon"],["R171","EW","Eurowings","CFU","Corfu"],["R172","U2","easyJet","NCL","Newcastle"],["R173","EW","Eurowings","DUS","Düsseldorf"],["R174","LH","Lufthansa","STR","Stuttgart"],["R175","AY","Finnair","HEL","Helsinki"],["R176","LH","Lufthansa","LNZ","Linz"],["R177","U2","easyJet","BFS","Belfast"],["R178","EW","Eurowings","SKP","Skopje"],["R179","U2","easyJet","NCE","Nice"],["R180","DE","Condor","RHO","Rhodes"],["R181","SK","SAS","OSL","Oslo"],["R182","DE","Condor","TFS","Tenerife"],["R183","LH","Lufthansa","NUE","Nuremberg"],["R184","DE","Condor","ACE","Lanzarote"],["R185","OU","Croatia Airlines","ZAG","Zagreb"],["R186","BA","British Airways","LHR","London Heathrow"],["R187","AF","Air France","BOD","Bordeaux"],["R188","BT","airBaltic","VNO","Vilnius"],["R189","DE","Condor","AGP","Málaga"],["R190","DE","Condor","DLM","Dalaman"],["R191","U2","easyJet","NAP","Naples"],["R192","LH","Lufthansa","HAJ","Hanover"],["R193","U2","easyJet","MAN","Manchester"],["R194","AF","Air France","CDG","Paris CDG"],["R195","DE","Condor","TUN","Tunis"],["R196","EW","Eurowings","SOF","Sofia"],["R197","U2","easyJet","AJA","Ajaccio"],["R198","A3","Aegean","ATH","Athens"],["R199","LH","Lufthansa","DRS","Dresden"],["R200","EW","Eurowings","BDS","Brindisi"],["R201","BT","airBaltic","TLL","Tallinn"],["R202","LH","Lufthansa","BER","Berlin"],["R203","EW","Eurowings","TIA","Tirana"],["R204","SK","SAS","CPH","Copenhagen"],["R205","U2","easyJet","EDI","Edinburgh"],["R206","LH","Lufthansa","SCN","Saarbrücken"],["R207","DE","Condor","PMI","Palma de Mallorca"],["R208","AZ","ITA Airways","LIN","Milan Linate"],["R209","U2","easyJet","BIA","Bastia"],["R210","BT","airBaltic","RIX","Riga"],["R211","LX","SWISS","GVA","Geneva"],["R212","EI","Aer Lingus","DUB","Dublin"],["R213","U2","easyJet","AMS","Amsterdam"],["R214","U2","easyJet","CTA","Catania"],["R215","LH","Lufthansa","RLG","Rostock"],["R216","DE","Condor","HRG","Hurghada"],["R217","EW","Eurowings","BIL","Bilbao"],["R218","DE","Condor","PFO","Paphos"],["R219","DE","Condor","AYT","Antalya"],["R220","U2","easyJet","BRS","Bristol"],["R221","EW","Eurowings","VCE","Venice"],["R222","LH","Lufthansa","GRZ","Graz"],["R223","DE","Condor","FAO","Faro"],["R224","LH","Lufthansa","HAM","Hamburg"],["R225","TP","TAP Air Portugal","OPO","Porto"],["R226","U2","easyJet","GLA","Glasgow"],["R227","EW","Eurowings","PRN","Pristina"],["R228","FR","Ryanair","PSA","Pisa"],["R229","LH","Lufthansa","FDH","Friedrichshafen"],["R230","DE","Condor","BJV","Bodrum"],["R231","EW","Eurowings","PMI","Palma de Mallorca"],["R232","DE","Condor","TUN","Tunis"],["R233","EW","Eurowings","AGP","Málaga"],["R234","LX","SWISS","ZRH","Zurich"],["R235","FR","Ryanair","BGY","Milan Bergamo"],["R236","EW","Eurowings","STR","Stuttgart"],["R237","FR","Ryanair","RIX","Riga"],["R238","BA","British Airways","LHR","London Heathrow"],["R239","KE","Korean Air","ICN","Seoul"],["R240","EW","Eurowings","ZAD","Zadar"],["R241","U2","easyJet","VLC","Valencia"],["R242","FR","Ryanair","WMI","Warsaw Modlin"],["R243","DE","Condor","RAK","Marrakech"],["R244","FR","Ryanair","ALC","Alicante"],["R245","LH","Lufthansa","DRS","Dresden"],["R246","EK","Emirates","DXB","Dubai"],["R247","EW","Eurowings","BDS","Brindisi"],["R248","U2","easyJet","MPL","Montpellier"],["R249","X3","TUIfly","HER","Heraklion"],["R250","EI","Aer Lingus","ORK","Cork"],["R251","DE","Condor","FUE","Fuerteventura"],["R252","AY","Finnair","HEL","Helsinki"],["R253","QR","Qatar Airways","DOH","Doha"],["R254","X3","TUIfly","PMI","Palma de Mallorca"],["R255","FR","Ryanair","BUD","Budapest"],["R256","JU","Air Serbia","BEG","Belgrade"],["R257","AZ","ITA Airways","FCO","Rome"],["R258","DE","Condor","FNC","Madeira"],["R259","U2","easyJet","BRI","Bari"],["R260","TK","Turkish Airlines","IST","Istanbul"],["R261","EW","Eurowings","OLB","Olbia"],["R262","EY","Etihad","AUH","Abu Dhabi"],["R263","FR","Ryanair","KRK","Kraków"],["R264","U2","easyJet","CDG","Paris CDG"],["R265","DE","Condor","SSH","Sharm el-Sheikh"],["R266","AF","Air France","LYS","Lyon"],["R267","EW","Eurowings","PMO","Palermo"],["R268","LH","Lufthansa","BER","Berlin"],["R269","EW","Eurowings","SPU","Split"],["R270","AT","Royal Air Maroc","CMN","Casablanca"],["R271","A3","Aegean","SKG","Thessaloniki"],["R272","EW","Eurowings","SJJ","Sarajevo"],["R273","U2","easyJet","GIB","Gibraltar"],["R274","EW","Eurowings","CTA","Catania"],["R275","SK","SAS","ARN","Stockholm"],["R276","EW","Eurowings","LCA","Larnaca"],["R277","X3","TUIfly","RHO","Rhodes"],["R278","FR","Ryanair","AGP","Málaga"],["R279","U2","easyJet","BSL","Basel"],["R280","U2","easyJet","SVQ","Seville"],["R281","RO","TAROM","OTP","Bucharest"],["R282","AF","Air France","MRS","Marseille"],["R283","FR","Ryanair","MAN","Manchester"],["R284","LH","Lufthansa","HAM","Hamburg"],["R285","SK","SAS","OSL","Oslo"],["R286","LH","Lufthansa","FMO","Münster"],["R287","FR","Ryanair","FAO","Faro"],["R288","LH","Lufthansa","PAD","Paderborn"],["R289","EW","Eurowings","NCE","Nice"],["R290","LH","Lufthansa","BRE","Bremen"],["R291","IB","Iberia","MAD","Madrid"],["R292","LH","Lufthansa","PRG","Prague"],["R293","LH","Lufthansa","FRA","Frankfurt"],["R294","X3","TUIfly","LPA","Gran Canaria"],["R295","SK","SAS","CPH","Copenhagen"],["R296","EW","Eurowings","BCN","Barcelona"],["R297","LH","Lufthansa","LNZ","Linz"],["R298","EW","Eurowings","AYT","Antalya"],["R299","LH","Lufthansa","GOT","Gothenburg"],["R300","LH","Lufthansa","MUC","Munich"],["R301","FR","Ryanair","STN","London Stansted"],["R302","LH","Lufthansa","HAJ","Hanover"],["R303","EW","Eurowings","HAM","Hamburg"],["R304","LH","Lufthansa","RLG","Rostock"],["R305","EW","Eurowings","VLC","Valencia"],["R306","OS","Austrian","VIE","Vienna"],["R314","EW","Eurowings","SKP","Skopje"],["R315","LO","LOT","SZZ","Szczecin"],["R316","LO","LOT","POZ","Poznań"],["R318","LO","LOT","KTW","Katowice"],["R319","EW","Eurowings","CFU","Corfu"],["R320","LO","LOT","WAW","Warsaw"],["R321","EW","Eurowings","SJJ","Sarajevo"],["R322","EN","Air Dolomiti","TRN","Turin"],["R323","EN","Air Dolomiti","BLQ","Bologna"],["R324","FR","Ryanair","EDI","Edinburgh"],["R325","EN","Air Dolomiti","VRN","Verona"],["R326","EW","Eurowings","PMI","Palma de Mallorca"],["R327","LO","LOT","RZE","Rzeszów"],["R328","EW","Eurowings","BIL","Bilbao"],["R330","LO","LOT","KRK","Kraków"],["R331","EN","Air Dolomiti","TRS","Trieste"],["R332","EN","Air Dolomiti","FLR","Florence"],["R333","DE","Condor","DLM","Dalaman"],["R334","EN","Air Dolomiti","VCE","Venice"],["R335","KM","KM Malta","MLA","Malta"],["R336","DE","Condor","FUE","Fuerteventura"],["R337","LH","Lufthansa","DRS","Dresden"],["R338","DE","Condor","HER","Heraklion"],["R339","EW","Eurowings","CTA","Catania"],["R340","FR","Ryanair","DUB","Dublin"],["R341","U2","easyJet","AJA","Ajaccio"],["R342","U2","easyJet","LPL","Liverpool"],["R343","AY","Finnair","HEL","Helsinki"],["R344","TP","TAP Air Portugal","OPO","Porto"],["R345","SK","SAS","ARN","Stockholm"],["R346","U2","easyJet","BDS","Brindisi"],["R347","FR","Ryanair","VNO","Vilnius"],["R348","EW","Eurowings","ZAD","Zadar"],["R349","A3","Aegean","ATH","Athens"],["R350","U2","easyJet","BOD","Bordeaux"],["R351","JU","Air Serbia","BEG","Belgrade"],["R352","EW","Eurowings","FAO","Faro"],["R353","LH","Lufthansa","FRA","Frankfurt"],["R354","KL","KLM","AMS","Amsterdam"],["R355","LH","Lufthansa","NUE","Nuremberg"],["R356","U2","easyJet","ABZ","Aberdeen"],["R357","EW","Eurowings","SVQ","Seville"],["R358","EW","Eurowings","NCE","Nice"],["R359","EW","Eurowings","PRN","Pristina"],["R360","EW","Eurowings","PMO","Palermo"],["R361","EW","Eurowings","DUS","Düsseldorf"],["R362","EW","Eurowings","SOF","Sofia"],["R363","FR","Ryanair","CIA","Rome Ciampino"],["R364","U2","easyJet","BRS","Bristol"],["R365","U2","easyJet","NTE","Nantes"],["R366","IB","Iberia","MAD","Madrid"],["R367","EW","Eurowings","HER","Heraklion"],["R368","EW","Eurowings","SPU","Split"],["R369","U2","easyJet","MXP","Milan Malpensa"],["R370","X3","TUIfly","ACE","Lanzarote"],["R371","LH","Lufthansa","STR","Stuttgart"],["R372","U2","easyJet","GVA","Geneva"],["R373","EW","Eurowings","AYT","Antalya"],["R374","U2","easyJet","BER","Berlin"],["R376","U2","easyJet","LGW","London Gatwick"],["R378","EI","Aer Lingus","ORK","Cork"],["R379","U2","easyJet","TLS","Toulouse"],["R380","EW","Eurowings","TIA","Tirana"],["R382","DE","Condor","BJV","Bodrum"],["R383","LH","Lufthansa","MUC","Munich"],["R384","EW","Eurowings","OLB","Olbia"],["R386","X3","TUIfly","FUE","Fuerteventura"],["R387","DE","Condor","LPA","Gran Canaria"],["R388","TP","TAP Air Portugal","LIS","Lisbon"],["R389","A3","Aegean","SKG","Thessaloniki"],["R390","U2","easyJet","BIA","Bastia"],["R391","AF","Air France","LYS","Lyon"],["R392","DE","Condor","PFO","Paphos"],["R393","FR","Ryanair","OPO","Porto"],["R394","SK","SAS","OSL","Oslo"],["R395","U2","easyJet","MPL","Montpellier"],["R396","DE","Condor","TFS","Tenerife"],["R397","DE","Condor","PMI","Palma de Mallorca"],["R398","DE","Condor","RHO","Rhodes"],["R399","DE","Condor","AYT","Antalya"],["R400","WF","Widerøe","TOS","Tromsø"],["R401","LH","Lufthansa","NUE","Nuremberg"],["R402","DE","Condor","RAK","Marrakech"],["R403","U2","easyJet","NAP","Naples"],["R404","DE","Condor","JTR","Santorini"],["R405","LH","Lufthansa","BER","Berlin"],["R406","TK","Turkish Airlines","IST","Istanbul"],["R407","U2","easyJet","GLA","Glasgow"],["R408","SK","SAS","ARN","Stockholm"],["R409","LO","LOT","POZ","Poznań"],["R410","DE","Condor","FAO","Faro"],["R411","LH","Lufthansa","HAM","Hamburg"],["R412","AF","Air France","MRS","Marseille"],["R413","AF","Air France","CDG","Paris CDG"],["R414","LO","LOT","WRO","Wrocław"],["R415","LO","LOT","KTW","Katowice"]];
const flightNetwork=new Map(networkAssignments.map(([id,code,airline,iata,city])=>[id,{code,airline,iata,city}]));
for(const f of flights){const r=flightNetwork.get(f.id);if(!r)continue;const number=Number(f.arrival.split(' ').at(-1));Object.assign(f,r,{arrival:r.code+' '+number,departure:r.code+' '+(number+1)})}
function occurrence(f,t){const day=Math.floor((t-f.approach)/DAY);return day*DAY}
function state(f,t){let shift=occurrence(f,t),u=t-shift;if(u<f.approach||u>f.exit)return null;let p;
 if(u<f.on)p=f.arrivalPath.at(u-f.approach);else if(u<f.off)p={x:f.stand.x,z:f.stand.z,y:0,heading:f.arrivalPath.parkedHeading,speed:0,state:'At gate'};else p=f.departurePath.at(u-f.off);
 return {...p,f,shift,flight:u<f.off?f.arrival:f.departure};
}
// Periodic time index: candidates are in original insertion order.
function timeIndex(items,start,end){
 const bins=Array.from({length:1440},()=>[]);
 for(const item of items)for(let k=Math.floor(start(item)/60);k<=Math.floor(end(item)/60);k++)bins[mod(k,1440)].push(item);
 return t=>bins[mod(Math.floor(t/60),1440)];
}
const flightIndex=timeIndex(flights,f=>f.approach,f=>f.exit);
function active(t){return flightIndex(t).map(f=>state(f,t)).filter(Boolean)}
function board(t,kind,limit=15){const key=kind==='arr'?'on':'off';return flights.flatMap(f=>{let base=f[key],k=Math.floor((t-base)/DAY);return [k,k+1].map(d=>({f,time:base+d*DAY,shift:d*DAY,kind}));}).filter(x=>x.time>=t-12*60&&x.time<=t+DAY).sort((a,b)=>a.time-b.time).slice(0,limit).map(x=>({...x,status:boardStatus(x,t)}))}
function boardStatus(row,t){const f=row.f,u=t-row.shift;if(row.kind==='arr'){if(u>=f.on)return 'At gate';if(u>=f.touchdown)return 'Landed';if(u>=f.approach)return 'Approach';return 'Expected'}
 if(u>=f.takeoff)return 'Airborne';if(u>=f.off)return u<f.off+f.departurePath.segments[0].t?'Pushback':'Taxiing';if(u>=f.off-5*60)return 'Gate closed';if(u>=f.off-30*60)return f.freight?'Loading':'Boarding';return 'On time'}
return {DAY,STEP,SAFE,types,routes,cargo,flights,planned:result.planned,skipped:result.skipped,localSeconds,hhmm,active,state,board,paths,mod,timeIndex};
});
