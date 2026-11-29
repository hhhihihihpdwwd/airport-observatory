/* Original procedural visual assets. No external imagery, no network dependencies.
   A fictional airport at 49.5N, 10.5E; astronomical sun estimate, not live weather. */
(function(root,factory){if(typeof module!=='undefined')module.exports=factory(require('./world.js'),require('./operations.js'));else root.AIRPORT_VISUAL=factory(root.AIRPORT_WORLD,root.AIRPORT_OPS)})(globalThis,function(W,O){
'use strict';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),rad=Math.PI/180,deg=180/Math.PI;
const format=new Intl.DateTimeFormat('en-CA',{timeZone:W.timezone,year:'numeric',month:'2-digit',day:'2-digit'});
function sun(date=new Date()){
 const parts=Object.fromEntries(format.formatToParts(date).map(p=>[p.type,p.value]));
 const y=+parts.year,m=+parts.month,d=+parts.day,day=(Date.UTC(y,m-1,d)-Date.UTC(y,0,1))/86400000+1;
 const utc=date.getUTCHours()+date.getUTCMinutes()/60+date.getUTCSeconds()/3600;
 const g=2*Math.PI/365*(day-1+(utc-12)/24);
 const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
 const decl=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
 const lat=49.5*rad,H=((utc*60+eq+4*10.5)/4-180)*rad;
 const altitude=Math.asin(Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(H));
 const azimuth=(Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(lat)-Math.tan(decl)*Math.cos(lat))*deg+180+360)%360;
 const elevation=altitude*deg,daylight=clamp((elevation+7)/18),dark=1-daylight;
 const length=1/Math.tan(Math.max(5,elevation)*rad);
 return {elevation,azimuth,daylight,dark,shadowX:-Math.sin(azimuth*rad)*length,shadowZ:Math.cos(azimuth*rad)*length,label:elevation>8?'Daylight':elevation>-.833?'Golden hour':elevation>-7?'Twilight':'Night'};
}
const dayOverride={elevation:42,azimuth:145,daylight:1,dark:0,shadowX:-.64,shadowZ:-.91,label:'Daylight preview'};
const nightOverride={elevation:-20,azimuth:0,daylight:0,dark:1,shadowX:0,shadowZ:0,label:'Night preview'};
const models={
 A319:{family:'A320',body:3.95,engines:2,wing:.29,tip:'fence'},A320:{family:'A320',body:3.95,engines:2,wing:.29,tip:'fence'},A321:{family:'A320',body:3.95,engines:2,wing:.29,tip:'sharklet'},
 A220:{family:'A220',body:3.5,engines:2,wing:.28,tip:'sharklet'},B737:{family:'737',body:3.76,engines:2,wing:.34,tip:'split'},
 E190:{family:'E-Jet',body:3.0,engines:2,wing:.27,tip:'sharklet'},E195:{family:'E-Jet',body:3.0,engines:2,wing:.27,tip:'sharklet'},
 CRJ900:{family:'CRJ',body:2.7,engines:2,wing:.27,tip:'fence',rear:true,tTail:true},Q400:{family:'Dash 8',body:2.7,engines:2,wing:.09,prop:true,tTail:true,high:true},
 A330:{family:'A330',body:5.64,engines:2,wing:.33,tip:'fence'},A350:{family:'A350',body:5.96,engines:2,wing:.36,tip:'curved'},
 B747:{family:'747',body:6.5,engines:4,wing:.37,tip:'curved',hump:true},B787:{family:'787',body:5.77,engines:2,wing:.35,tip:'curved'},B777:{family:'777',body:6.19,engines:2,wing:.36,tip:'raked'},
 A380:{family:'A380',body:7.14,engines:4,wing:.34,tip:'fence',double:true},
 B777F:{family:'777',body:6.19,engines:2,wing:.36,tip:'raked'},B767F:{family:'767',body:5.03,engines:2,wing:.31,tip:'raked'},B747F:{family:'747',body:6.5,engines:4,wing:.37,tip:'curved',hump:true}
};
const navCache=new Map();
function navPoints(mesh){
 const parts=mesh.parts||[mesh],key=parts.map(p=>p.key).join('|');if(navCache.has(key))return navCache.get(key);
 let left=null,right=null,tail=null,top=null,lo=Infinity,hi=-Infinity;
 for(const part of parts){if(part.gear)continue;const d=part.data,k=part.stride||6;for(let i=0;i<d.length;i+=k){const p=[d[i],d[i+1],d[i+2]];if(!left||p[0]<left[0])left=p;if(!right||p[0]>right[0])right=p;if(!tail||p[2]<tail[2])tail=p;lo=Math.min(lo,p[2]);hi=Math.max(hi,p[2])}}
 for(const part of parts){if(part.gear)continue;const d=part.data,k=part.stride||6;for(let i=0;i<d.length;i+=k){const p=[d[i],d[i+1],d[i+2]];if(Math.abs(p[0])<.8&&p[2]>lo+(hi-lo)*.36&&p[2]<lo+(hi-lo)*.75&&(!top||p[1]>top[1]))top=p}}
 const out=[{name:'navRed',p:left},{name:'navGreen',p:right},{name:'navWhite',p:tail},{name:'navBeacon',p:top}].filter(a=>a.p);navCache.set(key,out);return out
}
const cameras=[
 {id:'overview',name:'Airport & city overview',x:790,z:0,scale:0,angle:0},
 {id:'city',name:'Airport City · rail / road',x:3930,z:20,scale:.45,angle:.48},
 {id:'north',name:'North runway · arrivals',x:-1050,z:-1200,scale:.38,angle:.28},
 {id:'south',name:'South runway · departures',x:1000,z:1200,scale:.38,angle:.36},
 {id:'west',name:'Terminal 1 apron',x:-1080,z:-250,scale:.65,angle:.48},
 {id:'east',name:'Terminal 2 apron',x:1080,z:250,scale:.65,angle:.48},
 {id:'cargo',name:'East freight apron',x:2670,z:800,scale:.85,angle:.5},
 {id:'remote',name:'Remote stands west',x:-2670,z:0,scale:.85,angle:.4},
 {id:'tower',name:'Tower panorama',x:0,z:0,scale:.19,angle:.68}
];
function lighting(mode,date){return mode==='day'?dayOverride:mode==='night'?nightOverride:sun(date)}
function stats(t){const active=O.active(t),flights=O.flights,elapsed=x=>O.mod(x)<=t;return {arrived:flights.filter(f=>elapsed(f.touchdown)).length,departed:flights.filter(f=>elapsed(f.takeoff)).length,pax:flights.reduce((n,f)=>n+f.pax*2,0),cargo:flights.reduce((n,f)=>n+f.cargo*2,0),airlines:new Set(flights.map(f=>f.airline)).size,destinations:new Set(flights.map(f=>f.iata)).size,parked:active.filter(p=>p.state==='At gate').length}}
function search(q){q=q.trim().toLowerCase();if(!q)return [];const normalized=q.replace(/\s+/g,'');return O.flights.filter(f=>[f.id,f.arrival,f.departure,f.airline,f.city,f.iata,f.type,f.gate].some(s=>s.toLowerCase().includes(q)||s.toLowerCase().replace(/\s+/g,'').includes(normalized))).slice(0,40)}
return {sun,lighting,models,cameras,stats,search,clamp,navPoints};
});
