const {test}=require('node:test');const assert=require('node:assert/strict');const W=require('../src/world.js'),O=require('../src/operations.js'),G=require('../src/ground.js');
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
test('all 402 rotations preserve flight operations and include their assigned servicing',()=>{
 assert.equal(O.flights.length,402);assert.equal(G.plans.size,O.flights.length);
 for(const f of O.flights){
  const p=G.plans.get(f.id);assert.equal(p.f,f);const roles=new Set(p.jobs.map(j=>j.role));
  for(const role of ['gpu','bags','fuel','tug'])assert.ok(roles.has(role),f.id+' '+role);
  for(const role of f.freight?['loader','follow']:['belt','catering','water','lav'])assert.ok(roles.has(role),f.id+' '+role);
  if(f.stand.kind==='remote')assert.ok(roles.has('stairs')&&roles.has('follow'));
  for(const j of p.jobs){assert.ok(j.start<j.workStart&&j.workStart<j.workEnd&&j.workEnd<=j.end);assert.equal(j.gate,f.gate);assert.ok(j.end<f.off+f.departurePath.time);if(j.role!=='follow'&&j.role!=='tug')assert.ok(j.end<f.off)}
 }
});
test('bridge connection, boarding, unloading and departure dependencies are consistent',()=>{
 for(const f of O.flights){const p=G.plans.get(f.id);
  if(!f.freight){assert.ok(p.cleanStart>=p.debEnd);assert.ok(p.boardStart>=p.cleanEnd);assert.ok(p.boardEnd-p.boardStart>=900);
   for(const j of p.jobs.filter(j=>['fuel','catering','water','lav'].includes(j.role)))assert.ok(j.workEnd<=p.boardStart);
   assert.equal(G.boardStatus({kind:'dep',f,shift:0,status:'On time'},p.boardStart+1),'Boarding');
   assert.equal(G.boardStatus({kind:'dep',f,shift:0,status:'On time'},p.boardEnd+1),'Gate closed');
  }
  assert.equal(G.bridge(f,f.on),0);assert.equal(G.bridge(f,f.on+106),f.stand.kind==='contact'?1:0);assert.equal(G.bridge(f,f.off),0);
  assert.equal(G.status(f,f.on+20).chocks,false);assert.equal(G.status(f,f.off-20).chocks,false);
  const tug=p.jobs.find(j=>j.role==='tug');const at=G.vehicleAt(tug,f.off+1,f),plane=f.departurePath.at(1);
  assert.equal(at.stage,'Attached');assert.ok(Math.abs(d(at,plane)-(O.types[f.type][0]/2+3))<1e-6);
  assert.ok(d(G.vehicleAt(tug,tug.end,f),tug.base)<1e-6);
 }
});
test('all remote passenger transfers have enough seats and continuous terminal routes',()=>{
 for(const f of O.flights.filter(f=>f.stand.kind==='remote')){
  for(const action of ['Arriving passengers','Departing passengers']){
   const list=G.shuttles.filter(j=>j.flight===f.id&&j.purpose===action);
   assert.equal(list.reduce((s,j)=>s+j.capacity,0),f.pax,f.id+' '+action);
   for(const j of list){assert.ok(d(j.inLeg.dest,j.outLeg.dest)<1e-6);assert.ok(d(j.inLeg.home,j.outLeg.home)<1e-6);assert.ok(j.inLeg.end<=j.workStart);assert.ok(j.workEnd<=j.outLeg.begin);assert.ok(j.workEnd< f.off);assert.ok(j.outLeg.begin< f.off);
    for(const leg of [j.inLeg,j.outLeg])for(let q=-5;q<=leg.cross.time+10;q+=5){const k=leg.side+':'+leg.row+':'+O.mod(Math.round((leg.crossAt+q)/5),O.DAY/5);assert.ok(!G.blocked.has(k),j.id+' blocked crossing')}
   }
  }
 }
 assert.equal(G.shuttles.length,220);
});
test('all-day active fleet separation, unique units, and clearance from unrelated aircraft',()=>{
 let moving=0,work=0,seen=new Set(),min=Infinity,minBus=Infinity,minOther=Infinity;
 for(let t=0;t<O.DAY;t+=5){const vs=G.vehicles(t),aircraft=O.active(t);assert.equal(new Set(vs.map(v=>v.id)).size,vs.length,'Duplicate vehicle '+t);
  for(let i=0;i<vs.length;i++){const v=vs[i];assert.ok(Number.isFinite(v.x)&&Number.isFinite(v.z)&&Number.isFinite(v.speed));assert.ok(v.speed>=0&&v.speed<40);seen.add(v.role);if(v.speed>0)moving++;else work++;
   for(let j=i+1;j<vs.length;j++){let delta=d(v,vs[j]);min=Math.min(min,delta);if(v.role==='bus'&&vs[j].role==='bus')minBus=Math.min(minBus,delta);}
   for(const a of aircraft)if(a.f.id!==v.flight)minOther=Math.min(minOther,d(v,a));
  }
 }
 assert.ok(min>=5,'Active vehicle centre distance '+min);assert.ok(minBus>=13,'Bus separation '+minBus);assert.ok(minOther>=65,'Unrelated aircraft clearance '+minOther);assert.ok(moving>0&&work>0);assert.deepEqual([...seen].sort(),Object.keys(G.kinds).sort());
});
test('service jobs follow continuous paths and return to persistent bays',()=>{
 for(const j of G.jobs){const f=G.plans.get(j.flight).f;const start=G.vehicleAt(j,j.start,f),end=G.vehicleAt(j,j.end,f);assert.ok(d(start,j.base)<1e-6);assert.ok(d(end,j.base)<1e-6);assert.ok(G.parking.has(j.id));assert.ok(d(G.parking.get(j.id),j.base)<1e-6);
  for(const t of [j.workStart,j.workEnd].filter(t=>t>j.start&&t<j.end)){const a=G.vehicleAt(j,t-.01,f),b=G.vehicleAt(j,t+.01,f);assert.ok(d(a,b)<.3,j.id+' jump '+d(a,b))}
 }
 for(const t of [0,5*3600,17*3600,23*3600,86399]){const a=G.vehicles(t),b=G.vehicles(t+O.DAY);assert.deepEqual(a.map(v=>[v.id,v.x,v.z,v.stage]),b.map(v=>[v.id,v.x,v.z,v.stage]));const p=G.staged(a);assert.ok(p.every(v=>!a.some(x=>x.id===v.id)));assert.equal(p.length+a.length,G.parking.size)}
});

test('rear catering, distinct main-deck freight, and wide-body dual gate operations',()=>{const wide=O.flights.filter(f=>!f.freight&&O.types[f.type][1]>40),freight=O.flights.filter(f=>f.freight);assert.equal(W.stands.filter(s=>s.bridges===2).length,16);assert.ok(wide.length&&freight.length);let narrowTimes=[],wideTimes=[];for(const f of O.flights){const p=G.plans.get(f.id);if(f.freight){const load=p.jobs.find(j=>j.port==='main'&&j.action==='Cargo loading'),lower=p.jobs.find(j=>j.port==='aft'&&j.action==='Lower deck loading');assert.ok(load&&lower);assert.ok(load.workEnd-load.workStart>=20*60);assert.ok(G.cargoDoor(f,load.workStart+60,'main')>.9);assert.ok(G.cargoDoor(f,lower.workStart+60,'aft')>.9);continue}const cat=p.jobs.find(j=>j.role==='catering');assert.ok(cat);assert.ok((cat.target.z-f.stand.z)*G.axes(f.stand).nose<0);const mid=G.vehicleAt(cat,cat.workStart+60,f);assert.equal(mid.lift,1);(O.types[f.type][1]>40?wideTimes:narrowTimes).push(cat.workEnd-cat.workStart);if(O.types[f.type][1]>40){assert.equal(f.stand.bridges,2);assert.ok(p.jobs.some(j=>j.port==='forward'&&j.action==='Forward hold loading'));assert.ok(p.jobs.some(j=>j.port==='aft'&&j.action==='Baggage loading'))}}assert.ok(Math.min(...wideTimes)>Math.max(...narrowTimes));});
