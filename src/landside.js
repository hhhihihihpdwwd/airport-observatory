/* Fictional Airport City, connected to the east entrance outside the airfield. */
(function(root,factory){if(typeof module!=='undefined')module.exports=factory();else root.AIRPORT_LANDSIDE=factory()})(globalThis,function(){
'use strict';
const DAY=86400,mod=(n,m)=>((n%m)+m)%m;
const district={x:3900,z:0,w:1500,d:1800};
const roads=[
 {id:'airport avenue',points:[[3140,0],[3370,0],[4440,0],[5200,0]],width:22},
 {id:'terminal loop',points:[[3370,0],[3370,-310],[4440,-310],[4440,0],[4440,300],[3370,300],[3370,0]],width:17},
 {id:'hotel road',points:[[4440,-310],[4770,-310],[4770,-640],[3370,-640],[3370,-310]],width:13},
 {id:'access highway',points:[[5200,-1300],[5200,0],[5200,1170],[4750,1460],[3300,1460]],width:26},
 {id:'logistics road',points:[[4440,300],[4770,300],[4770,1130],[5200,1130]],width:15},
 {id:'station forecourt',points:[[3370,300],[3370,410],[4440,410],[4440,300]],width:12}
];
const buildings=[
 ['East entrance / terminal shuttle',3230,-104,116,100,14,'entrance'],
 ['P1',3550,-155,228,190,24,'parking'],['P2',4240,-155,225,190,27,'parking'],
 ['Bus terminal',3900,228,250,72,8,'bus'],['Airport Central',3900,470,220,72,15,'station'],
 ['Nordhaven Airport Hotel',4570,-490,200,125,34,'hotel'],['Airport offices',3900,-490,205,120,23,'office'],
 ['Car rental',4600,158,190,100,12,'rental'],['Logistics centre',4550,820,245,180,22,'logistics'],
 ['Utilities',3450,820,135,90,9,'utility'],['West entrance / terminal shuttle',-3235,0,125,100,14,'entrance']
].map(([name,x,z,w,d,h,kind])=>({name,x,z,w,d,h,kind}));
const rail=[[[3140,525],[5500,525]],[[3140,537],[5500,537]]];
const station={x:3900,z:531,w:200,d:8};
const lots=[{x:3580,z:160,w:270,d:134},{x:4210,z:157,w:225,d:130},{x:3900,z:720,w:265,d:140},{x:4600,z:675,w:245,d:106}];
const fields=[{x:-4350,z:-2300,w:1900,d:850},{x:-500,z:-2230,w:2700,d:800},{x:1100,z:2300,w:2300,d:850},{x:4400,z:-2200,w:1900,d:1000},{x:-4200,z:2200,w:1700,d:950}];
const plazas=[{x:3900,z:155,w:220,d:140},{x:3900,z:359,w:205,d:84},{x:3230,z:-40,w:155,d:28},{x:3900,z:500,w:210,d:25}];
let seed=173;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const trees=[];for(const [x,z,w,d,n] of [[-4200,0,1100,2550,190],[3900,-1080,1100,450,110],[3900,1090,800,230,65],[-1700,2200,2400,600,100],[4500,1730,1400,320,100],[120,3000,3500,350,100]])for(let i=0;i<n;i++)trees.push({x:x+(rand()-.5)*w,z:z+(rand()-.5)*d,h:5+rand()*11,r:3.0+rand()*4.1,c:rand()});
for(const z of [-280,45,375])for(let x=3430;x<4410;x+=36)if(Math.abs(x-3900)>140)trees.push({x,z,h:7+rand()*3,r:2.7+rand(),c:rand()});
function path(points){let segments=[],len=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);segments.push({a,b,d,start:len});len+=d}return {segments,len}}
function at(p,d,offset=0){d=Math.max(0,Math.min(p.len,d));const s=p.segments.find(s=>d<=s.start+s.d)||p.segments.at(-1),q=(d-s.start)/s.d,dx=(s.b[0]-s.a[0])/s.d,dz=(s.b[1]-s.a[1])/s.d;return {x:s.a[0]+dx*s.d*q-dz*offset,z:s.a[1]+dz*s.d*q+dx*offset,heading:Math.atan2(dx,-dz)*180/Math.PI}}
const avenue=path([[3370,0],[4440,0],[4440,-310],[3370,-310],[3370,0]]),loop=path([[3370,0],[3370,300],[4440,300],[4440,0],[3370,0]]),highway=path([[4440,-310],[4770,-310],[4770,-640],[3370,-640],[3370,-310],[4440,-310]]);
const busRoute=path([[5200,0],[4440,0],[4440,300],[3900,300],[3370,300],[3370,0],[3140,0]]);
const busStop=760+300+540;
const palette=['#d8dcdd','#283c4c','#68747b','#a84137','#d3c4a4','#4c655b'];
function active(t){t=mod(t,DAY);const h=t/3600,peak=h>=6&&h<23,objects=[];
 for(const [idx,p] of [avenue,loop,highway].entries())for(let lane=0;lane<2;lane++)for(let i=0;i<(peak?12:5);i++){const speed=idx===2?11:idx===0?10:8,phase=mod(t*speed+i*p.len/(peak?12:5)+idx*99,p.len),pos=at(p,lane?p.len-phase:phase,lane?3.2:-3.2);if(lane)pos.heading+=180;objects.push({...pos,id:'car-'+idx+'-'+lane+'-'+i,kind:i%9===0?'van':'car',color:palette[i%palette.length]})}
 const b=mod(t,1800),bd=b<240?busStop*b/240:b<330?busStop:busStop+(busRoute.len-busStop)*(b-330)/180;
 if(b<510){let p=at(busRoute,bd,5.6);if(b>=240&&b<330)p={x:3900,z:291,heading:270};objects.push({...p,id:'bus',kind:'bus',color:'#447f9a',stopped:b>=240&&b<330})}
 for(let dir=0;dir<2;dir++){const q=mod(t+dir*300,600),start=dir?5500:3140,end=dir?3140:5500,stop=dir?3860:3940;let x=q<100?start+(stop-start)*q/100:q<145?stop:stop+(end-stop)*Math.min(1,(q-145)/155);if(q<300)for(let i=0;i<4;i++)objects.push({id:'train-'+dir+'-'+i,kind:'train',x:x+(dir?1:-1)*i*23,z:525+dir*12,heading:dir?270:90,color:'#e6e9e4',stopped:q>=100&&q<145})}
 return objects;
}
function status(t){const a=active(t),r=mod(t,600),b=mod(t,1800);return {cars:a.filter(x=>x.kind==='car'||x.kind==='van').length,trains:a.filter(x=>x.kind==='train').length/4,buses:a.filter(x=>x.kind==='bus').length,nextTrain:Math.min(mod(100-r,600),mod(100-r-300,600)),nextBus:mod(240-b,1800)}}
return {district,roads,buildings,rail,station,lots,fields,plazas,trees,active,status,mod};
});
