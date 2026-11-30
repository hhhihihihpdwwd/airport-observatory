/* Phase 3: deterministic apron activity driven by the existing aircraft rotations.
   All positions are in metres, all times in airport-local seconds.
   Simplified local service pools and controlled shuttle crossings, not real aviation procedures. */
(function(root,factory){if(typeof module!=='undefined')module.exports=factory(require('./world.js'),require('./operations.js'));else root.AIRPORT_GROUND=factory(root.AIRPORT_WORLD,root.AIRPORT_OPS)})(globalThis,function(W,O){
'use strict';
const DAY=O.DAY, clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)), mod=O.mod;
const kinds={
 gpu:{name:'Ground power',short:'GPU',w:2.1,l:4.3,color:'#e6c553',speed:3.0},
 belt:{name:'Belt loader',short:'BELT',w:2.4,l:7,color:'#e4e6df',speed:3.1},
 bags:{name:'Baggage train',short:'BAG',w:2.2,l:14,color:'#e1bc53',speed:3.2},
 fuel:{name:'Fuel truck',short:'FUEL',w:2.7,l:10,color:'#e9e9dc',speed:3.6},
 catering:{name:'Catering truck',short:'CAT',w:2.6,l:8.5,color:'#e8e9dc',speed:3.3},
 water:{name:'Potable water',short:'WATER',w:2.2,l:5.5,color:'#67a9d8',speed:3.2},
 lav:{name:'Lavatory service',short:'LAV',w:2.2,l:5.5,color:'#8aa2a6',speed:3.2},
 stairs:{name:'Passenger stairs',short:'STAIR',w:2.8,l:8,color:'#e7e9e4',speed:2.5},
 loader:{name:'Cargo high loader',short:'LOAD',w:3.2,l:9.5,color:'#d4b355',speed:2.8},
 tug:{name:'Pushback tractor',short:'TUG',w:3,l:5,color:'#f0cd51',speed:3.0},
 bus:{name:'Apron shuttle',short:'BUS',w:3,l:13,color:'#e3e7e2',speed:7.0},
 follow:{name:'Follow-me vehicle',short:'FOLLOW',w:2,l:4.8,color:'#f0cc4f',speed:7.0}
};
const heading=(a,b)=>mod(Math.atan2(b.x-a.x,-(b.z-a.z))*180/Math.PI,360);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(x,z)=>({x,z});
function line(points,speed){
 let t=0;const segments=[];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=dist(a,b);if(d<.01)continue;const dt=d/speed;segments.push({a,b,start:t,end:t+dt,h:heading(a,b)});t+=dt;}
 function at(u){if(!segments.length)return {...points[0],heading:0,speed:0};u=clamp(u,0,t);let i=segments.findIndex(v=>u<v.end);if(i<0)i=segments.length-1;const s=segments[i],q=clamp((u-s.start)/(s.end-s.start));const blend=(a,b,v)=>{v=clamp(v);v=v*v*(3-2*v);return mod(a+(mod(b-a+180,360)-180)*v,360)};let h=s.h;const k=Math.min(1.3,(s.end-s.start)/2);if(i&&u-s.start<k)h=blend(segments[i-1].h,s.h,.5+.5*(u-s.start)/k);if(i+1<segments.length&&s.end-u<k)h=blend(s.h,segments[i+1].h,.5-.5*(s.end-u)/k);return {x:s.a.x+(s.b.x-s.a.x)*q,z:s.a.z+(s.b.z-s.a.z)*q,heading:h,speed:speed*3.6}}
 return {points,time:t,at,segments};
}
function axes(s){const nose=Math.sign(s.z-s.taxiZ)||1;return {nose,at:(x,u)=>point(s.x+x,s.z+nose*u)}}
function location(s,type,role,port){const a=axes(s),[len,span]=O.types[type],l=len/2,w=span/2;
 // Positive u is toward the nose. Contact piers lie on the nose side.
 const specs={
 gpu:[-9,l*.65,-34,65],belt:[13,-l*.50,48,57],bags:[27,-l*.50,60,45],
 fuel:[-Math.max(18,w*.58),-2,-52,48],catering:[-12,-l*.76,-40,77],
 water:[14,-l*.82,42,76],lav:[-12,-l*.82,-60,38],
 stairs:[9,l*.64,52,77],loader:[15,-l*.50,48,57],
 tug:[0,l+3,-26,77],bus:[22,l*.65,57,72],follow:[-30,39,-48,62]};
 if(role==='bags'&&type.endsWith('F'))specs.bags=[27,-l*.50-12,60,45];
 if(role==='loader'&&port==='main')specs.loader=[-16,(type==='B767F'?.44:-.64)*l,-42,53];
 if(role==='belt'&&port==='forward')specs.belt=[13,l*.46,48,70];
 if(role==='catering'&&port==='front')specs.catering=[-12,l*.40,-40,77];
 const [x,u,bx,bu]=specs[role],sg=-a.nose;return {target:a.at(x*sg,u),base:a.at(bx*sg,bu),lane:a.at(bx*sg,u),axis:a,span};
}
function localJob(f,role,action,start,end,port){
 const loc=location(f.stand,f.type,role,port), speed=kinds[role].speed;
 const inPath=line([loc.base,loc.lane,loc.target],speed),outPath=line([loc.target,loc.lane,loc.base],speed);
 return {id:f.gate+'-'+role+(port==='forward'||port==='front'?'-'+port:''),role,port,action,flight:f.id,gate:f.gate,start:start-inPath.time,workStart:start,workEnd:end,end:end+outPath.time,inPath,outPath,base:loc.base,target:loc.target};
}
function atJob(j,u){if(u<j.start||u>j.end)return null;let p,stage;
 if(u<j.workStart){p=j.inPath.at(u-j.start);stage='En route'}
 else if(u<j.workEnd){p={...j.target,heading:j.inPath.at(j.inPath.time).heading,speed:0};stage='Working'}
 else{p=j.outPath.at(u-j.workEnd);stage='Returning'}
 return {...p,id:j.id,role:j.role,port:j.port,progress:stage==='Working'?clamp((u-j.workStart)/(j.workEnd-j.workStart)):0,lift:stage==='Working'?clamp((u-j.workStart)/35)*clamp((j.workEnd-u)/35):0,action:j.action,gate:j.gate,flight:j.flight,stage};
}
function timeline(f){
 const a=f.on,b=f.off,wide=O.types[f.type][1]>40,remote=f.stand.kind==='remote',cargo=f.freight;
 const debEnd=a+(cargo?Math.min(32,Math.max(18,Math.round((b-a)/60*.32))):wide?(f.type==='A380'?22:17):remote?9:6)*60;
 const cleanStart=debEnd+25,cleanEnd=cleanStart+(wide?(f.type==='A380'?24:17):7)*60;
 const boardEnd=b-240,boardStart=Math.max(cleanEnd+35,b-(wide?(f.type==='A380'?50:42):remote?25:20)*60);
 const tasks=[],jobs=[];
 const task=(id,label,start,end)=>{if(end>start)tasks.push({id,label,start,end})};
 const service=(role,action,start,end,port)=>{if(end<=start)return;const j=localJob(f,role,action,start,end,port);jobs.push(j);task(role+'-'+action,action,start,end);return j};
 if(remote||cargo)service('follow','Stand arrival guidance',a-32,a-8);
 task('chocks','Apron safety check',a+5,a+38);
 service('gpu','Ground power connected',a+55,b-210);
 if(!cargo){
  task(remote?'stairs':'bridge',remote?'Stairs connecting':f.stand.bridges===2?'Two jet bridges connecting':'Jet bridge connecting',a+45,a+105);
  if(remote)service('stairs','Passenger stairs attached',a+105,b-190);
  task('deboard','Passengers disembarking',a+110,debEnd);
  task('clean','Cabin cleaning',cleanStart,cleanEnd);
  task('board','Passengers boarding',boardStart,boardEnd);
  task('disconnect',remote?'Stairs retracting':f.stand.bridges===2?'Two jet bridges retracting':'Jet bridge retracting',b-190,b-125);
  if(!remote&&b-a>4*3600){task('bridge-idle','Jet bridge retracting for extended parking',cleanEnd+180,cleanEnd+245);task('bridge-return','Jet bridge reconnecting',boardStart-180,boardStart-120);}
 }
 // Payload-dependent handling, with separate upper/lower deck and parallel activities.
 const handling=cargo?'loader':'belt',unloadEnd=cargo?debEnd+90:wide?Math.min(boardStart-200,a+(f.type==='A380'?36:27)*60):debEnd+90;
 service(handling,cargo?'Cargo unloading':'Baggage unloading',a+100,unloadEnd,cargo?'main':'aft');
 service('bags',cargo?'Freight transfer':'Arriving baggage transfer',a+150,unloadEnd-70);
 service('fuel','Refuelling',debEnd+110,Math.min(boardStart-65,debEnd+(wide?(cargo?29:32):10)*60));
 if(!cargo){
  const catStart=debEnd+80,catEnd=Math.min(boardStart-50,debEnd+(wide?(f.type==='A380'?37:29):11)*60);
  service('catering','Catering replenishment',catStart,catEnd,'rear');
  service('water','Potable water replenishment',debEnd+60,Math.min(boardStart-60,debEnd+230));
  // Lavatory and rear catering share the rear service area: stagger the lavatory truck.
  service('lav','Lavatory service',Math.max(a+95,catStart-300),Math.min(catStart-120,debEnd+250));
 }
 const loadStart=Math.max(unloadEnd+180,b-(cargo?(f.type==='B747F'?48:39):wide?(f.type==='A380'?48:39):17)*60);
 service(handling,cargo?'Cargo loading':'Baggage loading',loadStart,b-260,cargo?'main':'aft');
 service('bags',cargo?'Outbound freight transfer':'Departing baggage transfer',loadStart+50,b-310);
 if(cargo){
  service('belt','Lower deck unloading',a+130,Math.min(unloadEnd-120,a+19*60),'aft');
  service('belt','Lower deck loading',Math.max(loadStart+60,b-23*60),b-310,'aft');
 }else if(wide){
  // Separate forward hold, a distinct vehicle and bay; wide-body belly freight.
  service('belt','Forward hold unloading',a+140,Math.min(unloadEnd-90,a+19*60),'forward');
  service('belt','Forward hold loading',Math.max(loadStart+90,b-25*60),b-310,'forward');
 }
 task('final','Final checks & doors closed',b-240,b-125);
 task('clear','Apron clearance',b-100,b-40);
 const tug=localJob(f,'tug','Pushback preparation',b-110,b);
 // Tug stays attached to the nose during the actual pushback path.
 const pb=f.departurePath.segments[0].t, end=f.departurePath.at(pb-.001),l=O.types[f.type][0]/2+3,ax=axes(f.stand);
 const release=point(end.x,end.z+ax.nose*l),base=location(f.stand,f.type,'tug').base;
 const back=line([release,ax.at(26*ax.nose,12),base],kinds.tug.speed);
 tug.end=b+pb+back.time;tug.pushEnd=b+pb;tug.release=release;tug.back=back;tug.length=l;tug.nose=ax.nose;jobs.push(tug);
 task('pushprep','Pushback tractor attached',b-110,b);task('push','Pushback',b,b+pb);
 return {f,tasks,jobs,boardStart,boardEnd,debEnd,cleanStart,cleanEnd};
}
const plans=new Map(O.flights.map(f=>[f.id,timeline(f)]));
function phase(p,u){if(p.f.off-p.f.on>4*3600&&u>p.cleanEnd+300&&u<p.boardStart-300)return 'Overnight / extended parking';if(u<p.f.on)return 'Arriving';if(u>=p.f.off)return 'Departing';if(u<p.f.on+110)return 'Securing aircraft';if(u<p.debEnd)return p.f.freight?'Unloading freight':'Disembarking';if(u<p.cleanEnd)return p.f.freight?'Cargo turnaround':'Ground handling';if(u<p.boardStart)return 'Preparing departure';if(u<p.boardEnd)return p.f.freight?'Loading freight':'Boarding';return 'Departure checks'}
function bridge(f,u){if(f.stand.kind!=='contact')return 0;const basic=clamp((u-f.on-45)/60)*clamp((f.off-125-u)/65);if(f.off-f.on<=4*3600)return basic;const p=plans.get(f.id);if(!p)return basic;const idleStart=p.cleanEnd+180,idleEnd=p.boardStart-180;return basic*Math.max(clamp((idleStart+65-u)/65),clamp((u-idleEnd)/60))}
function cargoDoor(f,u,port){const p=plans.get(f.id);if(!p)return 0;let q=0;for(const j of p.jobs.filter(j=>(j.role==='belt'||j.role==='loader')&&(!port||j.port===port)))q=Math.max(q,clamp((u-j.workStart+25)/25)*clamp((j.workEnd+25-u)/25));return q}

// Shuttle route: separate outbound/inbound road lanes and a controlled crossing
// of the main north/south taxiway. One vehicle assignment per trip.
const blocked=new Set(), crossing=new Set(), busSpace=new Map();
for(const f of O.flights)for(const [path,start] of [[f.arrivalPath,f.approach],[f.departurePath,f.off]])for(const [dt,x,z] of path.samples){
 for(const side of [-1,1])if(Math.abs(x-side*2260)<100)for(const row of [-1,1])if(Math.abs(z-row*225)<110)for(let k=-15;k<=15;k+=5)blocked.add(side+':'+row+':'+mod(Math.round((start+dt+k)/5),DAY/5));
}
function shuttlePath(s,trip,returning=false){
 const side=Math.sign(s.x),row=Math.sign(s.z),ax=axes(s),lane=row*(returning?229:221),sx=side*(1985+((Number(s.id.slice(1))-1)%4)*22+trip*7),tx=s.x-18+trip*18;
 const home=point(sx,row*(248+trip*14)),dest=point(tx,s.z+row*58),mid=point(tx,lane);
 const holdA=point(side*2200,lane),holdB=point(side*2320,lane);
 const p1=returning?[dest,mid,holdB]:[home,point(sx,lane),holdA],p2=returning?[holdB,holdA]:[holdA,holdB],p3=returning?[holdA,point(sx,lane),home]:[holdB,mid,dest];
 return {before:line(p1,kinds.bus.speed),cross:line(p2,5),after:line(p3,kinds.bus.speed),side,row,home,dest};
}
function crossingFree(p,t){for(let q=-5;q<=p.cross.time+10;q+=5){const k=p.side+':'+p.row+':'+mod(Math.round((t+q)/5),DAY/5);if(blocked.has(k)||crossing.has(k))return false}return true}
function reserveCross(p,t){for(let q=-5;q<=p.cross.time+10;q+=5)crossing.add(p.side+':'+p.row+':'+mod(Math.round((t+q)/5),DAY/5))}
function leg(p,c){return {...p,begin:c-p.before.time,crossAt:c,end:c+p.cross.time+p.after.time}}
const busSlot=t=>mod(Math.round(t/2),DAY/2);
function busSamples(inLeg,outLeg){const samples=[];for(let t=Math.ceil(inLeg.begin/2)*2;t<=outLeg.end;t+=2){const p=t<inLeg.end?drive(inLeg,t):t<outLeg.begin?inLeg.dest:drive(outLeg,t);samples.push([busSlot(t),p.x,p.z]);}return samples}
function busFree(samples){for(const [k,x,z] of samples){const list=busSpace.get(k);if(list&&list.some(p=>(p[0]-x)**2+(p[1]-z)**2<13*13))return false}return true}
function reserveBus(samples){for(const [k,x,z] of samples){if(!busSpace.has(k))busSpace.set(k,[]);busSpace.get(k).push([x,z])}}
function shuttleTrip(s,trip,arrive,leave){
 const p=shuttlePath(s,trip),q=shuttlePath(s,trip,true);
 const start=Math.floor((arrive-p.after.time-p.cross.time)/5)*5;
 for(let shift=0;shift<=600;shift+=5){const c=start-shift;if(!crossingFree(p,c))continue;const inLeg=leg(p,c);
  let d=Math.ceil((Math.max(leave,inLeg.end+80)+q.before.time)/5)*5;
  for(let wait=0;wait<=600;wait+=5){const e=d+wait;if(!crossingFree(q,e))continue;const outLeg=leg(q,e),samples=busSamples(inLeg,outLeg);if(!busFree(samples))continue;reserveCross(p,c);reserveCross(q,e);reserveBus(samples);return {inLeg,outLeg}}
 }return null;
}
function drive(p,u){if(u<p.crossAt){const dt=u-p.begin;if(dt>=p.before.time)return {...p.before.at(p.before.time),speed:0,waiting:true};return p.before.at(dt)}if(u<p.crossAt+p.cross.time)return p.cross.at(u-p.crossAt);return p.after.at(u-p.crossAt-p.cross.time)}
const shuttles=[];
for(const p of [...plans.values()].sort((a,b)=>a.f.on-b.f.on))if(p.f.stand.kind==='remote'){
 const f=p.f,count=Math.ceil(f.pax/85);
 for(const [purpose,start,end] of [['Arriving passengers',f.on+110,p.debEnd],['Departing passengers',p.boardStart,p.boardEnd]])for(let i=0;i<count;i++){
  const arrival=start+(purpose.startsWith('Departing')?i*80:i*55),leave=Math.max(arrival+90,Math.min(end-10,arrival+125));
  const trip=shuttleTrip(f.stand,i,arrival,leave);
  if(trip){const {inLeg,outLeg}=trip;shuttles.push({id:f.gate+'-BUS-'+(i+1),role:'bus',flight:f.id,gate:f.gate,purpose,inLeg,outLeg,start:inLeg.begin,end:outLeg.end,workStart:arrival,workEnd:leave,capacity:Math.min(85,f.pax-i*85)});}
 }
}
function busAt(j,u){if(u<j.start||u>j.end)return null;let p,stage;
 if(u<j.inLeg.end){p=drive(j.inLeg,u);stage=p.waiting?'Holding at crossing':'En route'}
 else if(u<j.outLeg.begin){p={...j.inLeg.dest,heading:Math.sign(j.inLeg.dest.x)>0?270:90,speed:0};stage=u<j.workStart?'Waiting at stand':u<j.workEnd?'Passenger transfer':'Ready to depart'}
 else{p=drive(j.outLeg,u);stage=p.waiting?'Holding at crossing':'Returning'}
 return {...p,id:j.id,role:'bus',action:j.purpose,flight:j.flight,gate:j.gate,stage,pax:stage==='Passenger transfer'?j.capacity:0};
}
function timeFor(u,base){return u+Math.floor((base-u)/DAY)*DAY}
function vehicleAt(j,u,f){
 if(j.role!=='tug')return atJob(j,u);
 if(u<j.start||u>j.end)return null;
 if(u<j.workEnd)return atJob(j,u);
 if(u<j.pushEnd){const p=f.departurePath.at(u-f.off);return {...p,x:p.x,z:p.z+j.nose*j.length,id:j.id,role:'tug',action:'Aircraft pushback',flight:f.id,gate:f.gate,stage:'Attached',heading:f.arrivalPath.parkedHeading}}
 return {...j.back.at(u-j.pushEnd),id:j.id,role:'tug',action:'Returning after pushback',flight:f.id,gate:f.gate,stage:'Returning'};
}
const jobs=[...plans.values()].flatMap(p=>p.jobs);
function localTime(t,j){return t-Math.floor((t-j.start)/DAY)*DAY}
const jobIndex=O.timeIndex(jobs,j=>j.start,j=>j.end),busIndex=O.timeIndex(shuttles,j=>j.start,j=>j.end);
function vehicles(t){
 const result=[];for(const j of jobIndex(t)){const u=localTime(t,j);if(u>j.end)continue;const v=vehicleAt(j,u,plans.get(j.flight).f);if(v)result.push(v)}
 for(const j of busIndex(t)){const u=localTime(t,j);if(u>j.end)continue;const v=busAt(j,u);if(v)result.push(v)}
 return result;
}
function status(f,t){const p=plans.get(f.id);const s=O.state(f,t);if(!s||!p)return null;const u=t-s.shift;const ts=p.tasks.map(task=>({...task,status:u<task.start?'pending':u>=task.end?'done':'active',progress:clamp((u-task.start)/(task.end-task.start))}));
 return {phase:phase(p,u),u,bridge:bridge(f,u),cargoOpen:cargoDoor(f,u),cargoAft:cargoDoor(f,u,'aft'),cargoForward:cargoDoor(f,u,'forward'),cargoMain:cargoDoor(f,u,'main'),chocks:false,cones:u>=f.on+30&&u<f.off-55,stairs:f.stand.kind==='remote'&&u>=f.on+105&&u<f.off-190,tasks:ts,progress:clamp((u-f.on)/(f.off-f.on)),deboard:clamp((u-(f.on+110))/(p.debEnd-f.on-110)),board:clamp((u-p.boardStart)/(p.boardEnd-p.boardStart)),active:ts.filter(x=>x.status==='active')};
}
function boardStatus(row,t){if(row.kind!=='dep')return row.status;const f=row.f,u=t-row.shift,p=plans.get(f.id);if(!p||u>=f.off)return row.status;if(u<f.on)return 'On time';if(f.freight){if(p.tasks.some(a=>a.id==='loader-Cargo loading'&&u>=a.start&&u<a.end))return 'Loading';return u>=p.boardEnd?'Gate closed':'On time'}return u>=p.boardEnd?'Gate closed':u>=p.boardStart?'Boarding':'On time'}
function activeStands(t){return O.active(t).filter(p=>p.state==='At gate').map(p=>({p,status:status(p.f,t)}))}
// A distributed apron fleet has a persistent parking position per unit.
const parking=new Map();
for(const j of jobs)if(!parking.has(j.id))parking.set(j.id,{...j.base,id:j.id,role:j.role,gate:j.gate,action:'Available for dispatch',stage:'Parked',heading:90,speed:0});
for(const j of shuttles)if(!parking.has(j.id))parking.set(j.id,{...j.inLeg.home,id:j.id,role:'bus',gate:j.gate,action:'At terminal bus bay',stage:'Parked',heading:90,speed:0});
function staged(active){const ids=new Set(active.map(v=>v.id));return [...parking.values()].filter(v=>!ids.has(v.id))}
return {kinds,plans,jobs,shuttles,axes,location,line,bridge,cargoDoor,status,activeStands,vehicles,vehicleAt,busAt,blocked,crossing,localTime,shuttlePath,parking,staged,boardStatus};
});
