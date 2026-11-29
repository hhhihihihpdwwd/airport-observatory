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
  let heading=p.heading;const blend=(a,b,f)=>mod(a+mod(b-a+180,360)*f-180*f,360);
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
// Fictional international timetable, based on plausible airline hub networks.
// The proven physical slots, airframe dimensions and handling workloads remain intact.
function internationalize(flights){
 const specs=[
 // type, carrier, airline, airport, city, daily rotations
 ['A320','LH','Lufthansa','FRA','Frankfurt',5],['A320','LH','Lufthansa','MUC','Munich',4],['A320','LH','Lufthansa','HAM','Hamburg',3],['A320','LH','Lufthansa','BER','Berlin',3],
 ['A320','AF','Air France','CDG','Paris CDG',7],['A320','BA','British Airways','LHR','London Heathrow',8],['A320','SK','SAS','CPH','Copenhagen',5],['A320','SK','SAS','ARN','Stockholm',4],['A320','SK','SAS','OSL','Oslo',3],
 ['A320','TP','TAP Air Portugal','LIS','Lisbon',4],['A320','TP','TAP Air Portugal','OPO','Porto',2],['A320','A3','Aegean','ATH','Athens',4],['A320','A3','Aegean','SKG','Thessaloniki',2],['A320','AY','Finnair','HEL','Helsinki',4],['A320','EI','Aer Lingus','DUB','Dublin',4],
 ['A320','U2','easyJet','LGW','London Gatwick',5],['A320','U2','easyJet','MAN','Manchester',3],['A320','U2','easyJet','BRS','Bristol',2],['A320','U2','easyJet','EDI','Edinburgh',2],
 ['A320','EW','Eurowings','DUS','Düsseldorf',4],['A320','EW','Eurowings','CGN','Cologne',3],['A320','EW','Eurowings','PMI','Palma de Mallorca',4],['A320','EW','Eurowings','AGP','Málaga',2],
 ['A320','KM','KM Malta','MLA','Malta',2],['A320','IB','Iberia','MAD','Madrid',4],['A320','VY','Vueling','BCN','Barcelona',5],['A320','VY','Vueling','VLC','Valencia',2],['A320','TK','Turkish Airlines','IST','Istanbul',3],['A320','PC','Pegasus','SAW','Istanbul Sabiha Gökçen',3],['A320','W6','Wizz Air','BUD','Budapest',2],['A320','W6','Wizz Air','SOF','Sofia',2],['A320','AZ','ITA Airways','FCO','Rome',3],['A320','LX','SWISS','ZRH','Zurich',3],['A320','OS','Austrian','VIE','Vienna',3],
 ['A319','LH','Lufthansa','FRA','Frankfurt',3],['A319','LH','Lufthansa','MUC','Munich',3],['A319','BA','British Airways','LHR','London Heathrow',4],['A319','AF','Air France','CDG','Paris CDG',4],['A319','EW','Eurowings','STR','Stuttgart',3],['A319','EW','Eurowings','NCE','Nice',3],['A319','EW','Eurowings','DUS','Düsseldorf',2],['A319','JU','Air Serbia','BEG','Belgrade',3],['A319','U2','easyJet','GVA','Geneva',3],['A319','U2','easyJet','BSL','Basel',3],['A319','U2','easyJet','LYS','Lyon',3],['A319','LH','Lufthansa','BRU','Brussels',2],['A319','LH','Lufthansa','PRG','Prague',2],['A319','SN','Brussels Airlines','BRU','Brussels',4],
 ['A321','LH','Lufthansa','FRA','Frankfurt',4],['A321','LH','Lufthansa','MUC','Munich',3],['A321','BA','British Airways','LHR','London Heathrow',5],['A321','IB','Iberia','MAD','Madrid',5],['A321','IB','Iberia','MAD','Madrid',2],['A321','TK','Turkish Airlines','IST','Istanbul',5],['A321','DE','Condor','FUE','Fuerteventura',2],['A321','DE','Condor','LPA','Gran Canaria',2],['A321','DE','Condor','PMI','Palma de Mallorca',3],['A321','VY','Vueling','BCN','Barcelona',4],['A321','W6','Wizz Air','BUD','Budapest',3],['A321','W6','Wizz Air','OTP','Bucharest',3],['A321','W6','Wizz Air','TIA','Tirana',2],['A321','U2','easyJet','LGW','London Gatwick',3],['A321','A3','Aegean','ATH','Athens',3],['A321','TP','TAP Air Portugal','LIS','Lisbon',3],['A321','AY','Finnair','HEL','Helsinki',2],
 ['A220','BT','airBaltic','RIX','Riga',4],['A220','BT','airBaltic','TLL','Tallinn',2],['A220','BT','airBaltic','VNO','Vilnius',2],['A220','LX','SWISS','ZRH','Zurich',5],['A220','LX','SWISS','GVA','Geneva',3],['A220','AF','Air France','CDG','Paris CDG',6],['A220','AZ','ITA Airways','FCO','Rome',4],['A220','AZ','ITA Airways','LIN','Milan Linate',3],['A220','OU','Croatia Airlines','ZAG','Zagreb',3],['A220','OU','Croatia Airlines','SPU','Split',2],['A220','SK','SAS','CPH','Copenhagen',2],
 ['B737','KL','KLM','AMS','Amsterdam',7],['B737','FR','Ryanair','STN','London Stansted',4],['B737','FR','Ryanair','BGY','Bergamo',3],['B737','FR','Ryanair','DUB','Dublin',3],['B737','FR','Ryanair','CRL','Charleroi',2],['B737','FR','Ryanair','ALC','Alicante',2],['B737','X3','TUIfly','TFS','Tenerife',2],['B737','X3','TUIfly','HER','Heraklion',2],['B737','X3','TUIfly','RHO','Rhodes',1],['B737','MS','EgyptAir','CAI','Cairo',2],['B737','AT','Royal Air Maroc','CMN','Casablanca',2],['B737','RO','TAROM','OTP','Bucharest',2],['B737','DY','Norwegian','OSL','Oslo',4],['B737','DY','Norwegian','BGO','Bergen',2],['B737','PC','Pegasus','SAW','Istanbul Sabiha Gökçen',3],['B737','TK','Turkish Airlines','IST','Istanbul',2],['B737','LO','LOT','WAW','Warsaw',2],['B737','HV','Transavia','AMS','Amsterdam',2],['B737','HV','Transavia','RTM','Rotterdam',1],
 ['E190','KL','KLM','AMS','Amsterdam',5],['E190','LO','LOT','WAW','Warsaw',4],['E190','LO','LOT','KRK','Kraków',2],['E190','EN','Air Dolomiti','FLR','Florence',3],['E190','EN','Air Dolomiti','BLQ','Bologna',3],['E190','WF','Widerøe','BGO','Bergen',2],['E190','BA','British Airways','LCY','London City',3],['E190','AY','Finnair','HEL','Helsinki',2],
 ['E195','OS','Austrian','VIE','Vienna',5],['E195','EN','Air Dolomiti','VRN','Verona',3],['E195','EN','Air Dolomiti','TRN','Turin',2],['E195','LO','LOT','WAW','Warsaw',2],
 ['CRJ900','LH','Lufthansa','FRA','Frankfurt',4],['CRJ900','LH','Lufthansa','MUC','Munich',3],['CRJ900','LH','Lufthansa','DRS','Dresden',3],['CRJ900','LH','Lufthansa','LEJ','Leipzig',2],['CRJ900','SK','SAS','CPH','Copenhagen',4],['CRJ900','SK','SAS','GOT','Gothenburg',4],['CRJ900','SK','SAS','AAL','Aalborg',2],['CRJ900','SK','SAS','BLL','Billund',2],
 ['Q400','LG','Luxair','LUX','Luxembourg',3],['Q400','WF','Widerøe','BGO','Bergen',2],['Q400','WF','Widerøe','TRD','Trondheim',1],
 ['A330','DL','Delta','ATL','Atlanta',1],['A330','DL','Delta','JFK','New York',1],['A330','DE','Condor','CUN','Cancún',1],['A330','TK','Turkish Airlines','IST','Istanbul',1],
 ['A350','LH','Lufthansa','JFK','New York',1],['A350','LH','Lufthansa','LAX','Los Angeles',1],['A350','QR','Qatar Airways','DOH','Doha',2],['A350','SQ','Singapore Airlines','SIN','Singapore',1],['A350','CX','Cathay Pacific','HKG','Hong Kong',1],['A350','AF','Air France','CDG','Paris CDG',1],['A350','DL','Delta','DTW','Detroit',1],['A350','AY','Finnair','HEL','Helsinki',1],['A350','CI','China Airlines','TPE','Taipei',1],['A350','VN','Vietnam Airlines','HAN','Hanoi',1],
 ['B787','AA','American Airlines','DFW','Dallas',1],['B787','UA','United Airlines','EWR','Newark',1],['B787','AC','Air Canada','YYZ','Toronto',1],['B787','NH','ANA','HND','Tokyo Haneda',1],['B787','JL','Japan Airlines','NRT','Tokyo Narita',1],['B787','ET','Ethiopian Airlines','ADD','Addis Ababa',1],['B787','EY','Etihad Airways','AUH','Abu Dhabi',2],['B787','UA','United Airlines','IAD','Washington Dulles',1],
 ['B747','LH','Lufthansa','ORD','Chicago',1],['B747','KE','Korean Air','ICN','Seoul',1],
 ['B777','EK','Emirates','DXB','Dubai',1],['B777','TK','Turkish Airlines','IST','Istanbul',1],['A380','EK','Emirates','DXB','Dubai',1],
 ['B777F','D0','DHL Aviation','LEJ','Leipzig',2],['B777F','LH','Lufthansa Cargo','FRA','Frankfurt',1],['B777F','QR','Qatar Cargo','DOH','Doha',1],['B777F','FX','FedEx','MEM','Memphis',1],
 ['B767F','FX','FedEx','CDG','Paris CDG',2],['B767F','FX','FedEx','EMA','East Midlands',1],['B767F','5X','UPS','CGN','Cologne',2],['B747F','CV','Cargolux','LUX','Luxembourg',1],['B747F','CV','Cargolux','HKG','Hong Kong',1]
 ];
 // Interleave each aircraft family by weighted fair allocation; no consecutive blocks of identical routes.
 const counters=new Map(),routeCounts=new Map(),byType=new Map();
 for(const f of flights){if(!byType.has(f.type))byType.set(f.type,[]);byType.get(f.type).push(f)}
 for(const [type,slots] of byType){
  const pool=specs.filter(r=>r[0]===type).map((r,i)=>({r,i,used:0}));
  const weight=pool.reduce((a,p)=>a+p.r[5],0);
  for(let i=0;i<slots.length;i++){
   const f=slots[i];let best=null;
   for(const p of pool){const score=(i+1)*p.r[5]/weight-p.used + ((p.i*37+i*13)%17)*.0001;if(!best||score>best.score)best={p,score}}
   const p=best.p;p.used++;const [,code,airline,iata,city]=p.r;const n=(counters.get(code)||0)+1;counters.set(code,n);
   Object.assign(f,{code,airline,iata,city,arrival:code+' '+(100+n*2),departure:code+' '+(101+n*2)});
  }
 }
 return flights
}

const result=plan(), flights=result.rotations;extendStays(flights);internationalize(flights);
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
