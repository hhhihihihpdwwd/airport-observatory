/* Dynamic aircraft overlay, schedule board, and selection. Static airport mesh remains unchanged. */
(function(root){
const O=root.AIRPORT_OPS,colors={LH:'#263d79',KL:'#2aa5d2',AF:'#27386c',BA:'#274d94',SK:'#175099',LX:'#bd292f',OS:'#cf3d40',LO:'#234884',AY:'#1f3469',TK:'#c33638',EK:'#c13135',QR:'#792d53',EY:'#b3a060',UA:'#285e9a',DL:'#a7343e',AA:'#b4b8bf',AC:'#bf3438',SQ:'#cfaa55',NH:'#316cb3',JL:'#b52635',KE:'#62a4d5',CX:'#467f77',ET:'#27844a',MS:'#2b5b95',AT:'#af3437',TP:'#4b9849',IB:'#d84a38',AZ:'#257ec5',A3:'#2e4e93',EI:'#23956e',U2:'#e87924',FR:'#244989',EW:'#98285e',BT:'#9aaf36',LG:'#289bb2',WF:'#2d8d6a',KM:'#c83f3c',OU:'#4767a0',JU:'#a43a4b',RO:'#365b9d',EN:'#3d9d8b',DE:'#d9af49',X3:'#53a4ca',D0:'#e3c635',FX:'#74479b','5X':'#64462f',CV:'#ba3840'};
const $=id=>document.getElementById(id);
let kind='arr',selection=null,follow=false,boardTick=-1,detailTick=-1,rows=[],current=[],boardMarkup='';
function polygon(ctx,points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.65;ctx.stroke();}}
function aircraft(ctx,project,camera,p,selected,t){
 const f=p.f,[length,span]=O.types[f.type], [sx,sy]=project(p.x,p.z,p.y),[gx,gy]=project(p.x,p.z,0);
 const scale=Math.max(camera.scale,8/length),theta=p.heading*Math.PI/180,si=Math.sin(theta),co=Math.cos(theta),tilt=Math.cos(camera.angle);
 const tr=(x,y)=>root.AIRPORT_CAMERA.local(project,p,x*scale/camera.scale,y*scale/camera.scale);
 const shape=(points,c,st)=>polygon(ctx,points.map(([x,y])=>tr(x,y)),c,st);
 const wide=span>40,prop=f.type==='Q400',big=f.type==='A380'||f.type.startsWith('B747'),l=length/2,w=span/2,body=wide?4.2:2.6,tail=colors[f.code]||'#365b7a';
 if(camera.gpuModels||camera.scale>=.25){root.AIRPORT_AIRFRAMES.render(ctx,project,camera,p,tail,root.AIRPORT_OBSERVATORY.light,t,!!camera.gpuModels);if(selected){ctx.strokeStyle='#b8f5d0';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(sx,sy,Math.max(12,span*scale*.63),0,Math.PI*2);ctx.stroke()}}else{
 const night=root.AIRPORT_OBSERVATORY.light.dark;ctx.save();ctx.globalAlpha=1-.36*night;
 if(p.y>1){ctx.fillStyle='#13211965';ctx.beginPath();ctx.ellipse(gx,gy,Math.max(3,span*camera.scale*.3),Math.max(2,length*camera.scale*.12),0,0,Math.PI*2);ctx.fill();}
 if(selected){ctx.strokeStyle='#b8f5d0';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(sx,sy,Math.max(12,span*scale*.63),0,Math.PI*2);ctx.stroke()}
 const sweep=prop?0:span*.22,rootY=length*.10;
 shape([[-body,rootY+2],[-w,rootY-sweep],[-w,rootY-sweep-2],[-body,rootY-12],[body,rootY-12],[w,rootY-sweep-2],[w,rootY-sweep],[body,rootY+2]],'#d5d9d5','#52616b');
 shape([[-body,-l+13],[-span*.23,-l+4],[-span*.23,-l+1],[-body,-l+7],[body,-l+7],[span*.23,-l+1],[span*.23,-l+4],[body,-l+13]],'#c5ccc9','#52616b');
 if(scale>.15){for(const sign of [-1,1])for(const x of (big?[w*.36,w*.67]:[w*.38])){const ex=sign*x,ey=rootY-sweep*.45;shape([[ex-1.6,ey+4],[ex+1.6,ey+4],[ex+1.6,ey-5],[ex-1.6,ey-5]],'#9ba5a6','#46535a');if(prop){const a=tr(ex-4,ey+4),b=tr(ex+4,ey+4);ctx.strokeStyle='#353f43';ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}}}
 shape([[0,l],[-body,l-6],[-body,-l+8],[0,-l],[body,-l+8],[body,l-6]],f.code==='KL'?'#65c3e6':f.code==='D0'?'#f0d846':'#f5f5ee','#576267');
 shape([[-body,-l+12],[body,-l+12],[body*.6,-l+3],[0,-l],[-body*.6,-l+3]],tail);
 if(scale>.24){shape([[-body*.7,l-6],[body*.7,l-6],[body*.65,l-9],[-body*.65,l-9]],'#354650');const a=tr(-w,rootY-sweep),b=tr(w,rootY-sweep);if(p.state!=='At gate'){ctx.fillStyle='#f46c6c';ctx.fillRect(a[0]-1,a[1]-1,2,2);ctx.fillStyle='#7bec9c';ctx.fillRect(b[0]-1,b[1]-1,2,2);}}
 ctx.restore();if(night>.35&&p.state!=='At gate'){for(const [x,c] of [[-w,'#ff6165'],[w,'#6cffab']]){const a=tr(x,rootY-sweep);ctx.fillStyle=c;ctx.fillRect(a[0]-.6,a[1]-.6,1.2,1.2)}}
 }
 if(selected||camera.scale>.5&&p.state!=='At gate'){ctx.font='600 10px system-ui';ctx.textAlign='center';ctx.textBaseline='top';const text=p.flight+' · '+Math.round(p.speed)+' km/h';const width=ctx.measureText(text).width+8;ctx.fillStyle='#142024e6';ctx.fillRect(sx-width/2,sy+Math.max(9,length*scale*.6),width,15);ctx.fillStyle='#f2e5ad';ctx.fillText(text,sx,sy+Math.max(10,length*scale*.6)+2)}
}
function draw(ctx,project,camera,w,h,t){current=O.active(t);for(const p of current.slice().sort((a,b)=>root.AIRPORT_CAMERA.depth(camera,a.x,a.z,a.y)-root.AIRPORT_CAMERA.depth(camera,b.x,b.z,b.y))){const [x,y]=project(p.x,p.z,p.y);if(x>-100&&x<w+100&&y>-100&&y<h+100)aircraft(ctx,project,camera,p,selection?.id===p.f.id,t)}}
function selectedPosition(t){if(!selection)return null;return O.state(selection,t)}
function pick(x,y,project,camera,t){let best=null,dist=Infinity;for(const p of O.active(t)){const [sx,sy]=project(p.x,p.z,p.y),d=Math.hypot(sx-x,sy-y);if(d<Math.max(6,O.types[p.f.type][1]*camera.scale*.45)&&d<dist){best=p;dist=d}}return best}
function setSelected(f,mode,t,focus){selection=f;follow=!!focus;detailTick=-1;boardTick=-1;updateDetails(t,mode);return selectedPosition(t)}
function clear(){selection=null;follow=false;detailTick=-1;boardTick=-1;$('flightDetails').hidden=true;$('flightDetails').replaceChildren()}
let selectedKind='arr';
function updateDetails(t,mode){if(!selection)return;if(mode)selectedKind=mode;const p=selectedPosition(t),f=selection,u=p?t-p.shift:t;
 let direction=p?(p.flight===f.departure?'dep':'arr'):selectedKind;
 const from=direction==='arr'?f.iata:'NHA',to=direction==='arr'?'NHA':f.iata,fromCity=direction==='arr'?f.city:'Nordhaven',toCity=direction==='arr'?'Nordhaven':f.city;
 $('detailTitle').textContent=direction==='arr'?f.arrival:f.departure;
 $('detailText').textContent=f.airline+' · '+f.type+' · Simulated flight';
 const data=[['Ground speed',p?Math.round(p.speed)+' km/h':'—'],['Altitude AGL',p?Math.round(p.y)+' m':'—'],['Heading',p?Math.round(p.heading)+'°':'—'],['Gate',f.gate],['Passengers',f.freight?'Cargo only':f.pax+' / '+f.capacity],['Cargo',f.cargo+' t'],['Runway',f.runway],['Aircraft ID',f.id],['Model family',root.AIRPORT_VISUAL.models[f.type].family],['3D model',root.AIRPORT_AUTHENTIC?.status(f.type,f.code).variant||f.type],['Livery',(()=>{const a=root.AIRPORT_AUTHENTIC?.status(f.type,f.code);return a?.loaded?(a.authentic?'Imported airline texture':'Default / unpainted'):(a?.error?'Built-in fallback':'Loading / built-in')})()],['Gate arrival',O.hhmm(f.on)],['Gate departure',O.hhmm(f.off)]];
 const el=$('flightDetails');el.hidden=false;
 let content=$('flightDetailContent'),button=$('followFlight');
 if(!content||!button){el.replaceChildren();content=document.createElement('div');content.id='flightDetailContent';button=document.createElement('button');button.id='followFlight';el.append(content,button)}
 const markup='<div class="flight-route"><div>'+from+'<small>'+fromCity+'</small></div><i>→</i><div>'+to+'<small>'+toCity+'</small></div></div><div class="flight-state">'+(p?p.state:'Scheduled · not currently on map')+'</div><div class="flight-grid">'+data.map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>'+root.AIRPORT_GROUND_VIEW.taskHtml(f,t);
 if(content.innerHTML!==markup)content.innerHTML=markup;
 button.disabled=!p;const caption=follow?'Stop following':'Follow aircraft';if(button.textContent!==caption)button.textContent=caption;
 button.onclick=()=>{follow=!follow;detailTick=-1;if(follow&&p)root.AIRPORT_APP.focusAircraft(p);updateDetails(t)};

}
function taxiPosition(p){let best=null;for(const tx of root.AIRPORT_WORLD.taxiways)for(let i=1;i<tx.points.length;i++){const [x,z]=tx.points[i-1],[u,v]=tx.points[i],dx=u-x,dz=v-z,l=dx*dx+dz*dz;if(l<.01)continue;const q=Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/l)),dist=Math.hypot(p.x-x-q*dx,p.z-z-q*dz);if(!best||dist<best.dist)best={id:tx.id,dist,width:tx.width}}return best&&best.dist<=best.width/2+8?'TWY '+best.id:'Apron'}
function onGround(t){return O.active(t).filter(p=>p.state==='At gate'||(p.y<1&&p.speed>=0&&!['Approach','Airborne'].includes(p.state))).map(p=>({f:p.f,flight:p.flight,mode:p.flight===p.f.departure?'dep':'arr',position:p.state==='At gate'?p.f.gate:p.state==='Pushback'?p.f.gate+' · push':p.state==='Landing'||p.state==='Take-off'||p.state==='Entering runway'?'RWY '+p.f.runway:taxiPosition(p),status:p.state==='At gate'?(root.AIRPORT_GROUND.status(p.f,t)?.phase||p.state):p.state,parked:p.state==='At gate'})).sort((a,b)=>Number(b.parked)-Number(a.parked)||a.f.gate.localeCompare(b.f.gate))}
function updateBoard(t){const tick=Math.floor(t);if(tick===boardTick)return;boardTick=tick;const active=O.active(t);$('activeCount').textContent=active.length;$('movingCount').textContent=active.filter(p=>p.speed>0).length;$('dailyCount').textContent=O.flights.length*2;
 rows=kind==='ground'?onGround(t):O.board(t,kind,14).map(r=>({...r,status:root.AIRPORT_GROUND.boardStatus(r,t)}));const panel=$('flightBoard'),focused=document.activeElement?.dataset?.flightKey;
 panel.classList.toggle('on-ground',kind==='ground');const markup=kind==='ground'?'<div class="ground-board-count">'+rows.length+' aircraft on ground · '+rows.filter(r=>r.parked).length+' parked</div><div class="board-header"><span>FLIGHT</span><span>TYPE / AIRLINE</span><span>POSITION</span><span>STATUS</span></div>'+rows.map(r=>'<button class="board-row'+(selection?.id===r.f.id?' selected':'')+'" data-flight-key="'+r.f.id+'" title="'+r.f.airline+' · '+r.status+'"><span class="flight">'+r.flight+'</span><span class="city">'+r.f.type+'<small>'+r.f.airline+'</small></span><span class="gate">'+r.position+'</span><span class="status live">'+r.status+'</span></button>').join(''):'<div class="board-header"><span>TIME</span><span>FLIGHT</span><span>'+(kind==='arr'?'FROM':'TO')+'</span><span>GATE</span><span>STATUS</span></div>'+rows.map(r=>'<button class="board-row'+(selection?.id===r.f.id?' selected':'')+'" data-flight-key="'+r.f.id+'" title="'+r.f.city+' · '+r.f.airline+'"><span class="time">'+O.hhmm(r.time)+'</span><span class="flight">'+(kind==='arr'?r.f.arrival:r.f.departure)+'</span><span class="city">'+r.f.city+'</span><span class="gate">'+r.f.gate+'</span><span class="status '+(['Landed','At gate','Approach','Boarding','Taxiing','Pushback','Airborne'].includes(r.status)?'live':'')+'">'+r.status+'</span></button>').join('');
 if(markup!==boardMarkup){panel.innerHTML=markup;boardMarkup=markup;
 if(focused)panel.querySelector('[data-flight-key="'+focused+'"]')?.focus({preventScroll:true});}
 if(selection&&tick!==detailTick){detailTick=tick;updateDetails(t)}
}
function init(onSelect){for(const [k,id] of [['arr','arrivals'],['dep','departures'],['ground','onGround']])$(id).onclick=()=>{kind=k;boardTick=-1;for(const [v,b] of [['arr','arrivals'],['dep','departures'],['ground','onGround']]){$(b).classList.toggle('active',kind===v);$(b).setAttribute('aria-pressed',String(kind===v))}updateBoard(O.localSeconds())};$('flightBoard').onclick=e=>{const el=e.target.closest('[data-flight-key]');if(!el)return;const r=rows.find(x=>x.f.id===el.dataset.flightKey);if(r)onSelect(r.f,kind==='ground'?r.mode:kind,true)}}
root.AIRPORT_FLIGHT_VIEW={onGround,draw,pick,clear,setSelected,selectedPosition,updateBoard,init,get follow(){return follow},stopFollowing(){follow=false;detailTick=-1},get selection(){return selection}};
})(globalThis);
