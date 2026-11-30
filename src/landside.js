/* Fictional Airport City, connected to the east entrance outside the airfield. */
(function(root,factory){if(typeof module!=='undefined')module.exports=factory();else root.AIRPORT_LANDSIDE=factory()})(globalThis,function(){
'use strict';
const DAY=86400,mod=(n,m)=>((n%m)+m)%m;
const district={x:3900,z:0,w:1500,d:1800};
const roads=[
 {id:'airport avenue',points:[[3140,0],[3370,0],[4440,0],[5200,0],[5580,0]],width:22},
 {id:'terminal loop',points:[[3370,0],[3370,-310],[4440,-310],[4440,0],[4440,300],[3370,300],[3370,0]],width:17},
 {id:'hotel road',points:[[4440,-310],[4770,-310],[4770,-640],[3370,-640],[3370,-310]],width:13},
 {id:'access highway',points:[[5580,-1300],[5580,0],[5580,600],[5580,980],[5580,1460],[3300,1460]],width:26},
 {id:'logistics road',points:[[4440,300],[4770,300],[4770,0]],width:15},
 {id:'station forecourt',points:[[3370,300],[3370,410],[4440,410],[4440,300]],width:12}
];
const buildings=[
 ['East entrance / terminal shuttle',3230,-104,116,100,14,'entrance'],
 ['P1',3550,-155,228,190,24,'parking'],['P2',4240,-155,225,190,27,'parking'],
 ['Bus terminal',3900,228,250,72,8,'bus'],['Airport Central',3900,470,220,72,15,'station'],
 ['Nordhaven Airport Hotel',4570,-490,200,125,34,'hotel'],['Airport offices',3900,-490,205,120,23,'office'],
 ['Nordhaven Operations HQ',3545,-490,174,116,39,'office'],['Airport Business Centre',4235,-490,180,118,52,'office'],['Skyline Office Tower',4140,-815,126,108,86,'office'],['Airline offices',3770,-815,160,110,29,'office'],
 ['Car rental',4600,158,190,100,12,'rental'],['Logistics centre',4550,820,245,180,22,'logistics'],
 ['Utilities',3450,820,135,90,9,'utility'],['West entrance / terminal shuttle',-3235,0,125,100,14,'entrance']
].map(([name,x,z,w,d,h,kind])=>({name,x,z,w,d,h,kind}));
const rail=[[[3140,525],[5500,525]],[[3140,537],[5500,537]]];
const station={x:3900,z:531,w:200,d:8};
const lots=[{x:3580,z:160,w:270,d:134},{x:4210,z:157,w:225,d:130},{x:3900,z:720,w:265,d:140},{x:4600,z:675,w:245,d:106}];
const accessRoutes=[
 {id:'P1 access',points:[[3500,0],[3500,-42],[3600,-42],[3600,0],[3500,0]],width:9},
 {id:'P2 access',points:[[4190,0],[4190,-42],[4290,-42],[4290,0],[4190,0]],width:9},
 {id:'office boulevard',points:[[3370,-640],[3545,-640],[3545,-555],[3545,-640],[3900,-640],[3900,-556],[3900,-640],[3770,-640],[3770,-753],[3770,-640],[4140,-640],[4140,-753],[4140,-640],[4235,-640],[4235,-556],[4235,-640],[4770,-640]],width:9},
 {id:'office / hotel loop',points:[[3370,-640],[3370,-310],[4440,-310],[4770,-310],[4770,-640],[3370,-640]],width:13},
 {id:'hotel access',points:[[4770,-640],[4570,-640],[4570,-560],[4570,-640],[4770,-640]],width:9},
 {id:'rental access',points:[[4770,0],[4770,158],[4702,158],[4770,158],[4770,300],[4440,300],[4440,0],[4770,0]],width:10},
 {id:'station taxi loop',points:[[3370,300],[3370,410],[3840,410],[3840,426],[3960,426],[3960,410],[4440,410],[4440,300],[3370,300]],width:10},
 {id:'bus bay access',points:[[4060,300],[4060,290],[3740,290],[3740,300]],width:7},
 {id:'south arterial',points:[[5580,600],[3370,600],[3370,980],[5580,980],[5580,600]],width:15},
 {id:'logistics access',points:[[4770,980],[4550,980],[4550,919],[4550,980],[4770,980]],width:10},
 {id:'utilities access',points:[[3370,980],[3450,980],[3450,874],[3450,980],[3370,980]],width:9}
];
for(let i=0;i<lots.length;i++){const q=lots[i],left=q.x-q.w/2+12,right=q.x+q.w/2-12,entry=i<2?0:600,exit=i<2?300:600;const pts=[[left,entry],[left,q.z],[right,q.z],[right,exit]];if(entry!==exit){const side=i===0?3370:4440;pts.push([side,exit],[side,entry],[left,entry])}else pts.push([left,entry]);accessRoutes.push({id:'surface parking '+(i+1),points:pts,width:8});q.aisle={left,right,z:q.z};}
roads.push(...accessRoutes.filter(r=>r.id!=='office / hotel loop'));
const fields=[{x:-4350,z:-2300,w:1900,d:850},{x:-500,z:-2230,w:2700,d:800},{x:1100,z:2300,w:2300,d:850},{x:4400,z:-2200,w:1900,d:1000},{x:-4200,z:2200,w:1700,d:950}];
const plazas=[{x:3900,z:155,w:220,d:140},{x:3900,z:359,w:205,d:84},{x:3230,z:-40,w:155,d:28},{x:3900,z:500,w:210,d:25}];
let seed=173;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const trees=[];for(const [x,z,w,d,n] of [[-4200,0,1100,2550,190],[3900,-1080,1100,450,110],[3900,1090,800,230,65],[-1700,2200,2400,600,100],[4500,1730,1400,320,100],[120,3000,3500,350,100]])for(let i=0;i<n;i++)trees.push({x:x+(rand()-.5)*w,z:z+(rand()-.5)*d,h:5+rand()*11,r:3.0+rand()*4.1,c:rand()});
for(const z of [-280,45,375])for(let x=3430;x<4410;x+=36)if(Math.abs(x-3900)>140)trees.push({x,z,h:7+rand()*3,r:2.7+rand(),c:rand()});
function pointSegment(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],q=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-q*dx,z-a[1]-q*dz)}
for(let i=trees.length-1;i>=0;i--){const t=trees[i];if(roads.some(r=>r.points.slice(1).some((b,j)=>pointSegment(t.x,t.z,r.points[j],b)<r.width/2+t.r+1))||buildings.some(b=>Math.abs(t.x-b.x)<b.w/2+t.r&&Math.abs(t.z-b.z)<b.d/2+t.r)||lots.some(b=>Math.abs(t.x-b.x)<b.w/2+t.r&&Math.abs(t.z-b.z)<b.d/2+t.r)||rail.some(r=>pointSegment(t.x,t.z,r[0],r[1])<t.r+4))trees.splice(i,1)}
function path(points){let segments=[],len=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);segments.push({a,b,d,start:len});len+=d}return {segments,len}}
function at(p,d,offset=0){d=Math.max(0,Math.min(p.len,d));const s=p.segments.find(s=>d<=s.start+s.d)||p.segments.at(-1),q=(d-s.start)/s.d,dx=(s.b[0]-s.a[0])/s.d,dz=(s.b[1]-s.a[1])/s.d;return {x:s.a[0]+dx*s.d*q-dz*offset,z:s.a[1]+dz*s.d*q+dx*offset,heading:Math.atan2(dx,-dz)*180/Math.PI}}
const avenue=path([[3370,0],[4440,0],[4440,-310],[3370,-310],[3370,0]]),loop=path([[3370,0],[3370,300],[4440,300],[4440,0],[3370,0]]),highway=path([[4440,-310],[4770,-310],[4770,-640],[3370,-640],[3370,-310],[4440,-310]]);
const extraTraffic=accessRoutes.filter(r=>!['office boulevard','bus bay access'].includes(r.id)).map(r=>({name:r.id,p:path(r.points),count:r.id==='south arterial'?10:r.id==='office / hotel loop'?5:3}));
for(const [id,x,z] of [['HQ',3545,-555],['Airline offices',3770,-753],['Tower',4140,-753],['Business Centre',4235,-556],['Administration',3900,-556]])extraTraffic.push({name:id,p:path([[3370,-640],[x,-640],[x,z],[x,-640],[4770,-640],[4770,-310],[3370,-310],[3370,-640]]),count:2});
extraTraffic.push({name:'regional access',p:path([[4440,0],[5580,0],[5580,600],[5580,980],[3370,980],[3370,600],[5580,600],[5580,0],[4440,0]]),count:6});
const busLines=[{line:'B1',destination:'Nordhaven Central',bay:'1',x:3990,offset:0,color:'#447f9a'},{line:'B2',destination:'Airport Business Park',bay:'2',x:3900,offset:300,color:'#b27d45'},{line:'B3',destination:'West District',bay:'3',x:3810,offset:600,color:'#58917b'}].map(b=>({...b,inbound:path([[5580,0],[4440,0],[4440,300],[4060,300],[4060,290],[b.x,290]]),outbound:path([[b.x,290],[3740,290],[3740,300],[3370,300],[3370,0],[4440,0],[5580,0]])}));
const railLines=[{line:'R1',destination:'Nordhaven Central',platform:'1',offset:0},{line:'R2',destination:'West Regional',platform:'2',offset:150}];
const palette=['#d8dcdd','#283c4c','#68747b','#a84137','#d3c4a4','#4c655b'];
function traffic(t,peak,objects){
 const count=peak?15:7;
 for(const [idx,p] of [avenue,loop,highway].entries())for(let lane=0;lane<2;lane++)for(let i=0;i<count;i++){const speed=idx===2?11:idx===0?10:8,phase=mod(t*speed+i*p.len/count+idx*99,p.len),pos=at(p,lane?p.len-phase:phase,lane?3.2:-3.2);if(lane)pos.heading+=180;objects.push({...pos,id:'car-'+idx+'-'+lane+'-'+i,kind:i%9===0?'van':'car',color:palette[i%palette.length]})}
 for(const [idx,r] of extraTraffic.entries()){const n=peak?r.count:Math.max(1,Math.floor(r.count/2));for(let i=0;i<n;i++){const phase=mod(t*(r.name.includes('parking')?5:7)+i*r.p.len/n+idx*137,r.p.len);objects.push({...at(r.p,phase,1.8),id:'access-'+idx+'-'+i,kind:i%8===0?'van':'car',color:palette[(i+idx)%palette.length]})}}
}
function active(t){t=mod(t,DAY);const h=t/3600,peak=h>=6&&h<23,objects=[];traffic(t,peak,objects);
 for(const b of busLines){const q=mod(t+b.offset,900);if(q<600){const stopped=q>=240&&q<330;const p=q<240?at(b.inbound,b.inbound.len*q/240):stopped?{x:b.x,z:290,heading:270}:at(b.outbound,b.outbound.len*(q-330)/270);objects.push({...p,id:'bus-'+b.line,kind:'bus',color:b.color,stopped,line:b.line})}}
 for(let dir=0;dir<2;dir++){const q=mod(t+railLines[dir].offset,300),start=dir?5430:3210,end=dir?3140:5500,stop=dir?3860:3940;let x=q<100?start+(stop-start)*q/100:q<145?stop:stop+(end-stop)*Math.min(1,(q-145)/155);for(let i=0;i<4;i++)objects.push({id:'train-'+dir+'-'+i,kind:'train',x:x+(dir?1:-1)*i*23,z:525+dir*12,heading:dir?270:90,color:dir?'#c5dbe5':'#e6e9e4',stopped:q>=100&&q<145})}
 return objects;
}
function timetable(kind,t,limit=5){const isRail=kind==='station',lines=isRail?railLines:busLines,interval=isRail?300:900,arrival=isRail?100:240,dwell=isRail?45:90,events=[];
 for(const line of lines){const phase=mod(t+line.offset,interval),wait=mod(arrival-phase,interval);const info={line:line.line,destination:line.destination,platform:line.platform,bay:line.bay};if(phase>=arrival&&phase<arrival+dwell)events.push({...info,arrivalIn:arrival-phase,departureIn:arrival+dwell-phase,atStop:true});for(let i=0;i<limit;i++)if(!(wait===0&&i===0))events.push({...info,arrivalIn:wait+i*interval,departureIn:wait+i*interval+dwell,atStop:false})}
 return events.sort((a,b)=>a.arrivalIn-b.arrivalIn).slice(0,limit);
}
function status(t){const a=active(t),r=timetable('station',t),b=timetable('bus',t);return {cars:a.filter(x=>x.kind==='car'||x.kind==='van').length,trains:a.filter(x=>x.kind==='train').length/4,buses:a.filter(x=>x.kind==='bus').length,nextTrain:Math.max(0,r[0].arrivalIn),nextBus:Math.max(0,b[0].arrivalIn)}}
return {district,roads,buildings,rail,station,lots,fields,plazas,trees,active,status,timetable,mod};
});
