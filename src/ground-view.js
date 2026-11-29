/* Animated service equipment, people, apron vehicles and live turnaround inspector. */
(function(root){
const G=root.AIRPORT_GROUND,O=root.AIRPORT_OPS,W=root.AIRPORT_WORLD,$=id=>document.getElementById(id);
let visible=true,lastTick=-1,selectedVehicle=null,cache=[],stagedCache=[],standsCache=[],standMap=new Map(),painted=[],lastT=-Infinity;
function tone(hex){const d=root.AIRPORT_OBSERVATORY?.light.dark||0;if(!d||!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex))return hex;const k=1-.48*d;return '#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('')+hex.slice(7)}
function polygon(ctx,pts,fill,stroke){ctx.beginPath();for(let i=0;i<pts.length;i++)i?ctx.lineTo(...pts[i]):ctx.moveTo(...pts[i]);ctx.closePath();ctx.fillStyle=tone(fill);ctx.fill();if(stroke){ctx.strokeStyle=tone(stroke);ctx.lineWidth=.6;ctx.stroke()}}
function bar(ctx,project,a,b,width,h,color){let dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l*width/2,nz=dx/l*width/2;polygon(ctx,[[a.x+nx,a.z+nz],[b.x+nx,b.z+nz],[b.x-nx,b.z-nz],[a.x-nx,a.z-nz]].map(p=>project(...p,h)),color,'#445056')}
function point(x,z){return {x,z}}
function mix(a,b,q){return point(a.x+(b.x-a.x)*q,a.z+(b.z-a.z)*q)}
function dot(ctx,project,x,z,size,color,y=0){const p=project(x,z,y);ctx.fillStyle=tone(color);ctx.beginPath();ctx.arc(...p,Math.max(.7,size),0,Math.PI*2);ctx.fill()}
function refresh(t){if(Math.abs(t-lastT)<.045)return;lastT=t;cache=G.vehicles(t);standsCache=G.activeStands(t);standMap=new Map(standsCache.map(x=>[x.p.f.gate,x]));if(Math.floor(t)!==lastTick){lastTick=Math.floor(t);stagedCache=G.staged(cache);$('vehicleCount').textContent=cache.length;$('serviceCount').textContent=standsCache.filter(x=>x.status.active.length).length;$('busCount').textContent=cache.filter(v=>v.role==='bus').length;if(selectedVehicle)updateVehicle(selectedVehicle,t)}}
function bridge(ctx,project,camera,s,entry){
 const side=s.side,n=Math.sign(s.z-s.taxiZ),a=point(s.x+n*13,s.pierZ+side*47),rest=point(s.x+n*25,s.pierZ+side*67);
 const f=entry?.p.f,progress=entry?.status.bridge||0,len=f?O.types[f.type][0]:38,body=f&&O.types[f.type][1]>40?4.2:2.6,nose=Math.sign(s.z-s.taxiZ),door=point(s.x+n*(body*.5+.7),s.z+nose*len*.31),end=mix(rest,door,progress);
 const elbow=mix(a,end,.56);
 bar(ctx,project,a,elbow,3.4,5.5,'#bfc9c5');bar(ctx,project,elbow,end,2.9,5.8,'#d1d9d4');
 const p=project(elbow.x,elbow.z,5.6);ctx.fillStyle='#80918f';ctx.fillRect(p[0]-2*camera.scale,p[1]-2*camera.scale,4*camera.scale,4*camera.scale);
 const h=project(end.x,end.z,5.8);ctx.fillStyle='#93a4a4';ctx.fillRect(h[0]-2.5*camera.scale,h[1]-2*camera.scale,5*camera.scale,4*camera.scale);
}
function crew(ctx,project,camera,x,z,walk=0){const scale=camera.scale;const p=project(x,z,0);ctx.fillStyle='#15262a65';ctx.fillRect(p[0]+.5,p[1]+.5,Math.max(1.3,scale),Math.max(1.3,scale));dot(ctx,project,x,z,Math.max(.75,scale*.46),'#e9dc51',1);dot(ctx,project,x,z,Math.max(.5,scale*.24),'#e9d8bd',1.65)}
function people(ctx,project,camera,entry,t){
 const {p,status:s}=entry,f=p.f,ax=G.axes(f.stand),[len,span]=O.types[f.type],wide=span>40,scale=camera.scale;
 if(s.cones){for(const [x,u] of [[-span*.55,0],[span*.55,0],[-8,len*.55],[8,len*.55],[0,-len*.55]])dot(ctx,project,...Object.values(ax.at(x,u)),Math.max(.8,.42*scale),'#ff923f',.3)}
 if(s.chocks){for(const x of [-3.5,3.5]){const a=ax.at(x,-len*.1),b=ax.at(x,-len*.1-1.6);bar(ctx,project,a,b,1.1,.12,'#e5bf45')}}
 const task=s.active.find(x=>x.id==='chocks'||x.id==='clear');if(task){for(let i=0;i<3;i++){const a=ax.at(-18+i*5,18-i*5),b=ax.at(-4+i*4,-len*.08);const q=task.id==='clear'?1-task.progress:task.progress,c=mix(a,b,q);crew(ctx,project,camera,c.x,c.z)}}
 const servicing=s.active.filter(x=>!['chocks','clear','board','deboard','bridge','stairs','disconnect','final','pushprep','push'].includes(x.id));
 for(let i=0;i<Math.min(5,servicing.length);i++){const angle=(i*1.7+t*.035);let c=ax.at((i%2?1:-1)*(10+i*2)+Math.sin(angle)*2,(i-2)*len*.12+Math.cos(angle)*2);crew(ctx,project,camera,c.x,c.z)}
 const passenger=s.active.find(x=>x.id==='board'||x.id==='deboard');if(passenger&&f.stand.kind==='remote'){
 const a=G.location(f.stand,f.type,'stairs').target,buses=cache.filter(v=>v.role==='bus'&&v.gate===f.gate&&v.stage==='Passenger transfer'&&v.action===(passenger.id==='board'?'Departing passengers':'Arriving passengers'));if(!buses.length)return;
 for(let i=0;i<8;i++){const bus=buses[i%buses.length],q=((t*.065+i*.137)%1),r=passenger.id==='board'?1-q:q,stair=G.location(f.stand,f.type,'stairs').target,side=-ax.nose,door=ax.at(side*1.8,len*.31),height=root.AIRPORT_DOCKING.specs[f.type][0],c=r<.26?mix(door,stair,r/.26):mix(stair,bus,(r-.26)/.74),y=r<.26?height*(1-r/.26):0;dot(ctx,project,c.x,c.z,Math.max(.65,scale*.36),['#3d5263','#d6d3c4','#8d5c61','#4c7b80'][i%4],y+1)}
 }else if(passenger&&f.stand.kind==='contact'&&s.bridge>.9){
  const a=ax.at(15,len*.31),b=point(f.stand.x+ax.nose*13,f.stand.pierZ+f.stand.side*45);
  // Only a few apron agents are visible; passengers use the enclosed bridge.
  const c=mix(a,b,.2+((t*.025)%1)*.5);crew(ctx,project,camera,c.x-6,c.z);
 }
}
// Real 3D ground actors: the scene depth buffer decides whether they are visible.
function actors(entry,t,vehicles){
 const {p,status:s}=entry,f=p.f,ax=G.axes(f.stand),[len,span]=O.types[f.type],out=[];
 const put=(name,v,y=0,heading=p.heading)=>out.push({name,x:v.x,z:v.z,y,heading});
 if(s.cones)for(const [x,u] of [[-span*.55,0],[span*.55,0],[-8,len*.55],[8,len*.55],[0,-len*.55]])put('cone',ax.at(x,u),.43);
 if(s.chocks)for(const x of [-3.5,3.5]){put('chock',ax.at(x,-len*.1),.43);put('chock',ax.at(x,-len*.1-1.6),.43,p.heading+180)}
 const task=s.active.find(x=>x.id==='chocks'||x.id==='clear');if(task)for(let i=0;i<3;i++){const a=ax.at(-18+i*5,18-i*5),b=ax.at(-4+i*4,-len*.08),q=task.id==='clear'?1-task.progress:task.progress;put('crew',mix(a,b,q),.43)}
 const servicing=s.active.filter(x=>!['chocks','clear','board','deboard','bridge','stairs','disconnect','final','pushprep','push'].includes(x.id));
 for(let i=0;i<Math.min(5,servicing.length);i++){const angle=i*1.7+t*.035;put('crew',ax.at((i%2?1:-1)*(10+i*2)+Math.sin(angle)*2,(i-2)*len*.12+Math.cos(angle)*2),.43)}
 const passenger=s.active.find(x=>x.id==='board'||x.id==='deboard');if(passenger&&f.stand.kind==='remote'){
 const buses=vehicles.filter(v=>v.role==='bus'&&v.gate===f.gate&&v.stage==='Passenger transfer'&&v.action===(passenger.id==='board'?'Departing passengers':'Arriving passengers'));
 if(buses.length)for(let i=0;i<8;i++){const bus=buses[i%buses.length],q=((t*.065+i*.137)%1+1)%1,rr=passenger.id==='board'?1-q:q,stair=G.location(f.stand,f.type,'stairs').target,side=-ax.nose,door=ax.at(side*1.8,len*.31),height=root.AIRPORT_DOCKING.specs[f.type][0],pos=rr<.26?mix(door,stair,rr/.26):mix(stair,bus,(rr-.26)/.74),y=rr<.26?height*(1-rr/.26):0;put('passenger'+(i%4),pos,y+.43)}
 }else if(passenger&&f.stand.kind==='contact'&&s.bridge>.9){const a=ax.at(15,len*.31),b=point(f.stand.x+ax.nose*13,f.stand.pierZ+f.stand.side*45),c=mix(a,b,.2+((t*.025)%1)*.5);put('crew',{x:c.x-6,z:c.z},.43)}
 return out
}
function vehicle(ctx,project,camera,v,parked=false){
 const k=G.kinds[v.role];if(!k)return;
 const [sx,sy]=project(v.x,v.z),scale=camera.scale,theta=v.heading*Math.PI/180,si=Math.sin(theta),co=Math.cos(theta),tilt=Math.cos(camera.angle);
 const tr=(x,y,h=0)=>root.AIRPORT_CAMERA.local(project,v,x,y,h);
 const rect=(x,y,w,l,h,col,stroke='#4b5553')=>polygon(ctx,[[x-w/2,y-l/2],[x+w/2,y-l/2],[x+w/2,y+l/2],[x-w/2,y+l/2]].map(p=>tr(...p,h)),col,stroke);
 if(scale<.22&&!camera.gpuModels){if(!parked){ctx.fillStyle=k.color;ctx.fillRect(sx-1.25,sy-1.25,2.5,2.5)}return}
 const l=k.l,w=k.w,h=v.role==='bus'?3:v.role==='catering'?4:v.role==='fuel'?3:1.9;
 if(!camera.gpuModels){const M=root.AIRPORT_VEHICLE_MODELS.mesh(v.role,v.stage==='Working'||v.stage==='Passenger transfer'),C=root.AIRPORT_CAMERA,a=v.heading*Math.PI/180,s=Math.sin(a),c=Math.cos(a);
  const depth=p=>C.depth(camera,v.x+p[0]*c+p[1]*s,v.z+p[0]*s-p[1]*c,p[2]);
  const shade=(col,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(col.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('');
  for(const f of M.faces.slice().sort((a,b)=>depth(a.center)-depth(b.center)))polygon(ctx,f.p.map(p=>tr(...p)),shade(f.c,f.shade));
 }
 if(!camera.gpuModels&&!parked&&v.stage==='Working'&&v.role==='fuel'){const f=O.flights.find(f=>f.id===v.flight);if(f){const a=G.axes(f.stand).at(-6,-2);bar(ctx,project,point(v.x,v.z),a,.45,.2,'#303a3d')}}
 if(!camera.gpuModels&&!parked&&v.stage==='Working'&&v.role==='gpu'){const f=O.flights.find(f=>f.id===v.flight);if(f){const a=G.axes(f.stand).at(-3,10);bar(ctx,project,point(v.x,v.z),a,.25,.1,'#bdad4e')}}
 if(!parked&&v.speed>0&&root.AIRPORT_OBSERVATORY.light.dark>.35){for(const x of [-w*.31,w*.31]){const p=tr(x,l*.47,1.1);ctx.fillStyle='#ffefc3';ctx.beginPath();ctx.arc(...p,Math.max(.7,scale*.21),0,Math.PI*2);ctx.fill()}}
 if(selectedVehicle?.id===v.id){ctx.strokeStyle='#e6c553';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(sx,sy,Math.max(8,l*scale*.72),0,Math.PI*2);ctx.stroke()}
}
function drawBelow(ctx,project,camera,w,h,t){refresh(t);if(!visible||camera.gpuModels)return;for(const s of W.stands){if(s.kind!=='contact')continue;const [x,y]=project(s.x,s.z);if(x>-100&&x<w+100&&y>-100&&y<h+100)bridge(ctx,project,camera,s,standMap.get(s.id))}}
function drawAbove(ctx,project,camera,w,h,t){if(!visible)return;painted=[];if(camera.scale>.32&&!camera.gpuModels){for(const e of standsCache){const [x,y]=project(e.p.x,e.p.z);if(x>-100&&x<w+100&&y>-100&&y<h+100)people(ctx,project,camera,e,t)}}
 const inside=v=>{const [x,y]=project(v.x,v.z);return x>-30&&x<w+30&&y>-30&&y<h+30};
 if(camera.scale>.85)for(const v of stagedCache){if(inside(v)&&!cache.some(a=>a.id===v.id)){vehicle(ctx,project,camera,v,true);painted.push(v)}}
 for(const v of cache){if(inside(v)){vehicle(ctx,project,camera,v);painted.push(v)}}
}
function pick(x,y,project,camera){if(!visible||camera.scale<.5)return null;let best=null,d=Infinity;for(const v of painted){const [a,b]=project(v.x,v.z),n=Math.hypot(a-x,b-y);if(n<Math.max(4,G.kinds[v.role].l*camera.scale*.53)&&n<d){best=v;d=n}}return best}
function updateVehicle(v,t){const p=cache.find(a=>a.id===v.id)||G.parking.get(v.id)||v;selectedVehicle=p;$('detailTitle').textContent=G.kinds[p.role].name;$('detailText').textContent=p.id+' · '+p.stage;const e=$('groundVehicleDetails');e.hidden=false;e.innerHTML='<div class="ground-task active"><i></i><span>'+p.action+'</span></div><div class="flight-grid"><div><span>Ground speed</span><b>'+Math.round(p.speed)+' km/h</b></div><div><span>Assigned stand</span><b>'+p.gate+'</b></div><div><span>Heading</span><b>'+Math.round(p.heading)+'°</b></div><div><span>Fleet status</span><b>'+p.stage+'</b></div></div>'}
function select(v,t){selectedVehicle=v;updateVehicle(v,t)}
function clear(){selectedVehicle=null;$('groundVehicleDetails').hidden=true;$('groundVehicleDetails').replaceChildren()}
function taskHtml(f,t){const s=G.status(f,t);if(!s||s.u<f.on||s.u>f.off+f.departurePath.segments[0].t)return '';const shown=s.tasks.filter(a=>a.status==='active');const pending=s.tasks.filter(a=>a.status==='pending').sort((a,b)=>a.start-b.start);const done=s.tasks.filter(a=>a.status==='done').sort((a,b)=>b.end-a.end);
 const rows=[...shown,...pending.slice(0,3),...done.slice(0,2)];
 return '<section class="turnaround"><div class="eyebrow">LIVE TURNAROUND</div><div class="ground-phase">'+s.phase+'</div><div class="ground-progress"><span style="width:'+Math.round(s.progress*100)+'%"></span></div><div class="ground-summary">'+Math.round(s.progress*100)+'% of scheduled gate time · '+(s.cargoOpen>.1?'Cargo hatch open · ':'')+(f.stand.kind==='contact'?'Bridge '+Math.round(s.bridge*100)+'%':f.freight?'Cargo apron':'Remote stand')+'</div>'+rows.map(a=>'<div class="ground-task '+a.status+'"><i></i><span>'+a.label+'</span><small>'+ (a.status==='active'?Math.round(a.progress*100)+'%':a.status==='done'?'Done':O.hhmm(a.start))+'</small></div>').join('')+'</section>'
}
function init(){const b=$('groundToggle');b.onclick=()=>{visible=!visible;b.classList.toggle('active',visible);b.setAttribute('aria-pressed',String(visible));if(!visible)clear()}}
root.AIRPORT_GROUND_VIEW={actors,drawBelow,drawAbove,pick,select,clear,taskHtml,init,refresh,get selected(){return selectedVehicle},get visible(){return visible}};
})(globalThis);
