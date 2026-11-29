/* Deterministic landside world, deliberately outside the protected airfield. */
(function(root,factory){if(typeof module!=='undefined')module.exports=factory();else root.AIRPORT_LANDSIDE=factory()})(globalThis,function(){
const DAY=86400,mod=(n,m)=>((n%m)+m)%m;
const roads=[
 {id:'airport avenue',points:[[3100,1750],[3600,1750],[4000,1750],[4500,1750],[5100,1750],[5800,1750]],width:22},
 {id:'terminal loop',points:[[3600,1750],[3600,2050],[4900,2050],[4900,1750]],width:14},
 {id:'hotel road',points:[[5100,1750],[5100,2220],[5600,2220],[5600,1750]],width:12},
 {id:'access highway',points:[[3100,1750],[3350,2100],[3350,2800],[3900,3100],[5800,3100]],width:28}
];
const buildings=[
 ['Airport Central',4220,2220,300,115,22,'station'],['P1',3760,1910,205,158,24,'parking'],['P2',4670,1910,220,155,27,'parking'],
 ['Nordhaven Airport Hotel',5350,1950,185,95,34,'hotel'],['Car rental',5350,2440,240,100,12,'rental'],
 ['Logistics centre',5660,2650,330,160,20,'logistics'],['Bus terminal',4220,1920,260,55,7,'bus'],
 ['Airport offices',3830,2400,170,95,23,'office'],['Utilities',4650,2450,120,90,9,'utility']
].map(([name,x,z,w,d,h,kind])=>({name,x,z,w,d,h,kind}));
const rail=[[[3100,2340],[6000,2340]],[[3100,2350],[6000,2350]]];
const lots=[{x:3770,z:2610,w:240,d:160},{x:4630,z:2700,w:270,d:160},{x:5350,z:2550,w:210,d:130}];
const fields=[{x:-4200,z:-2200,w:1600,d:900},{x:0,z:-2250,w:2300,d:750},{x:1400,z:2300,w:2300,d:800},{x:4350,z:-2200,w:1800,d:950}];
let seed=173;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const trees=[];for(const [x,z,w,d,n] of [[-4150,0,1200,2600,170],[4100,-450,1500,2400,180],[-1700,2200,2400,600,100],[4400,2880,1400,170,55],[120,3000,3500,350,100]])for(let i=0;i<n;i++)trees.push({x:x+(rand()-.5)*w,z:z+(rand()-.5)*d,h:5+rand()*11,r:2.4+rand()*4.1,c:rand()});
function path(points){let segments=[],len=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);segments.push({a,b,d,start:len});len+=d}return {segments,len}}
function at(p,d,offset=0){d=Math.max(0,Math.min(p.len,d));const s=p.segments.find(s=>d<=s.start+s.d)||p.segments.at(-1),q=(d-s.start)/s.d,dx=(s.b[0]-s.a[0])/s.d,dz=(s.b[1]-s.a[1])/s.d;return {x:s.a[0]+dx*s.d*q-dz*offset,z:s.a[1]+dz*s.d*q+dx*offset,heading:Math.atan2(dx,-dz)*180/Math.PI}}
const avenue=path(roads[0].points),loop=path([[3600,1750],[3600,2050],[4900,2050],[4900,1750],[3600,1750]]),highway=path(roads[3].points);
const busRoute=path([[5800,1750],[4900,1750],[4900,2050],[4220,2050],[3600,2050],[3600,1750],[3100,1750]]);
const busStop=900+300+680;
const palette=['#d8dcdd','#283c4c','#68747b','#a84137','#d3c4a4','#4c655b'];
function active(t){t=mod(t,DAY);const h=t/3600,peak=h>=6&&h<23,objects=[];
 for(const [idx,p] of [avenue,loop,highway].entries())for(let lane=0;lane<2;lane++)for(let i=0;i<(peak?12:5);i++){const speed=idx===2?21:idx===0?13:8,phase=mod(t*speed+i*p.len/(peak?12:5)+idx*99,p.len),pos=at(p,lane?p.len-phase:phase,lane?3.2:-3.2);if(lane)pos.heading+=180;objects.push({...pos,id:'car-'+idx+'-'+lane+'-'+i,kind:i%9===0?'van':'car',color:palette[i%palette.length]})}
 const b=mod(t,1800),bd=b<240?busStop*b/240:b<330?busStop:busStop+(busRoute.len-busStop)*(b-330)/180;
 if(b<510)objects.push({...at(busRoute,bd,3),id:'bus',kind:'bus',color:'#447f9a',stopped:b>=240&&b<330});
 for(let dir=0;dir<2;dir++){const q=mod(t+dir*300,600),start=dir?6000:3100,end=dir?3100:6000,station=4220;let x=q<100?start+(station-start)*q/100:q<145?station:station+(end-station)*Math.min(1,(q-145)/155);if(q<300)for(let i=0;i<4;i++)objects.push({id:'train-'+dir+'-'+i,kind:'train',x:x+(dir?1:-1)*i*23,z:2340+dir*10,heading:dir?270:90,color:'#e6e9e4',stopped:q>=100&&q<145})}
 return objects;
}
function status(t){const a=active(t),r=mod(t,600),b=mod(t,1800);return {cars:a.filter(x=>x.kind==='car'||x.kind==='van').length,trains:a.filter(x=>x.kind==='train').length/4,buses:a.filter(x=>x.kind==='bus').length,nextTrain:mod(100-r,600),nextBus:mod(240-b,1800)}}
return {roads,buildings,rail,lots,fields,trees,active,status,mod};
});
