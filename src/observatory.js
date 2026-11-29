/* Solar shadows, night lighting, pavement markings and observation controls. */
(function(root){
const W=root.AIRPORT_WORLD,O=root.AIRPORT_OPS,V=root.AIRPORT_VISUAL,$=id=>document.getElementById(id);
let lightMode='auto',ambient=false,cinema=false,currentCamera='overview',nextShot=0,shot=0,target=null,api=null,lastMinute=-1,light=V.lighting('auto',new Date()),lastStats=-1,searchQuery='',searchOpen=false;
function polygon(ctx,pts,c){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=c;ctx.fill()}
function visible(p,w,h,margin=25){return p[0]>-margin&&p[0]<w+margin&&p[1]>-margin&&p[1]<h+margin}
function lightPoint(ctx,p,color,r,glow){if(glow){ctx.fillStyle=glow;ctx.beginPath();ctx.arc(...p,r*2.7,0,Math.PI*2);ctx.fill()}ctx.fillStyle=color;ctx.beginPath();ctx.arc(...p,r,0,Math.PI*2);ctx.fill()}
function updateLight(date=new Date(),force=false){let minute=Math.floor(date.getTime()/60000);if(force||minute!==lastMinute){lastMinute=minute;light=V.lighting(lightMode,date);$('lightStatus').textContent=light.label+' · Sun '+light.elevation.toFixed(1)+'°';$('scene').style.filter='brightness('+(1-.71*light.dark)+') saturate('+(1-.27*light.dark)+')';$('lightMode').value=lightMode;}}
function base(ctx,project,camera,w,h,t){
 if(light.daylight>.03){for(const b of W.buildings){const x=b.x,z=b.z,a=b.w/2,d=b.d/2,dx=V.clamp(b.h*light.shadowX,-270,270),dz=V.clamp(b.h*light.shadowZ,-270,270);
  // Only draw the extruded down-sun edge, never darken the roof itself.
  const sides=[dx>0?[[x+a,z-d],[x+a,z+d]]:[[x-a,z-d],[x-a,z+d]],dz>0?[[x-a,z+d],[x+a,z+d]]:[[x-a,z-d],[x+a,z-d]]];
  for(const [p,q] of sides){const ps=[project(...p),project(...q),project(q[0]+dx,q[1]+dz),project(p[0]+dx,p[1]+dz)];if(ps.some(v=>visible(v,w,h,200)))polygon(ctx,ps,'rgba(22,29,25,'+(.15*light.daylight)+')');}
 }}
 if(camera.scale>.43){ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 '+Math.max(4,camera.scale*3.1)+'px sans-serif';ctx.fillStyle='#ded9b8';for(const s of W.stands){const p=project(s.x,s.z+(s.z-s.taxiZ>0?1:-1)*36);if(visible(p,w,h))ctx.fillText(s.id,...p)}ctx.restore()}
 if(light.dark<.12)return;
 const d=light.dark,r=Math.max(.65,camera.scale*.68);
 ctx.save();ctx.globalAlpha=d;
 for(const rwy of W.runways){for(let x=-1960;x<=1960;x+=60){for(const s of [-1,1]){const p=project(x,rwy.z+s*29);if(visible(p,w,h))lightPoint(ctx,p,'#f8f6df',r,'#e5e9c32b')}}
 for(let x=-1900;x<=1900;x+=30){const p=project(x,rwy.z);if(visible(p,w,h))lightPoint(ctx,p,x>1300?'#ff8c76':'#ffffff',r*.68,'#ffffff24')}
 for(const s of [-1,1])for(let z=-24;z<=24;z+=8){const p=project(s*1975,rwy.z+z);if(visible(p,w,h))lightPoint(ctx,p,s<0?'#68ff97':'#ff585c',r*1.05,'#b3ffc13b')}}
 for(const tx of W.taxiways)for(let i=1;i<tx.points.length;i++){const [x,z]=tx.points[i-1],[a,b]=tx.points[i],len=Math.hypot(a-x,b-z),dx=(a-x)/len,dz=(b-z)/len;
  for(let j=12;j<len;j+=30){const p=project(x+dx*j,z+dz*j);if(visible(p,w,h))lightPoint(ctx,p,'#6bffb0',r*.52,'#63ffad28');for(const s of [-1,1]){const q=project(x+dx*j-dz*tx.width*.48*s,z+dz*j+dx*tx.width*.48*s);if(visible(q,w,h))lightPoint(ctx,q,'#538dff',r*.55,'#397bff28')}}
 }
 for(const s of W.stands){const nose=Math.sign(s.z-s.taxiZ),p=project(s.x,s.z+nose*43);if(!visible(p,w,h,100))continue;
  const rr=Math.max(9,camera.scale*66);const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],rr);g.addColorStop(0,'rgba(255,235,185,.24)');g.addColorStop(.55,'rgba(255,220,146,.10)');g.addColorStop(1,'rgba(255,220,146,0)');ctx.fillStyle=g;ctx.fillRect(p[0]-rr,p[1]-rr,rr*2,rr*2);
  if(s.kind==='contact'){const b=project(s.x+20,s.pierZ+s.side*35,12);lightPoint(ctx,b,'#fff5cd',r*1.1,'#ffecb44a')}
 }
 for(const b of W.buildings.filter(b=>b.type==='pier')){for(let x=b.x-b.w/2+12;x<b.x+b.w/2-10;x+=18){for(const s of [-1,1]){const p=project(x,b.z+s*(b.d/2+.4),b.h-5);if(visible(p,w,h))lightPoint(ctx,p,'#f1dba3',Math.max(.55,camera.scale*.8),null)}}}
 ctx.restore();
}
function updateStats(t){const tick=Math.floor(t);if(tick===lastStats)return;lastStats=tick;const s=V.stats(t);$('todayArr').textContent=s.arrived;$('todayDep').textContent=s.departed;$('todayPax').textContent=s.pax.toLocaleString('en-GB');$('todayCargo').textContent=s.cargo.toLocaleString('en-GB')+' t';$('todayAirlines').textContent=s.airlines;$('todayRoutes').textContent=s.destinations;}
function setLight(mode){lightMode=mode;updateLight(new Date(),true);api.request()}
function applyCam(c,smooth=false){api.clearSelection();currentCamera=c.id;$('cameraMode').value=c.id;target=smooth?{...c,yaw:c.yaw||0,scale:c.scale||api.fit()}:null;if(!smooth){Object.assign(api.camera,{x:c.x,z:c.z,yaw:c.yaw||0,scale:c.scale||api.fit()});api.setView(c.angle);api.request()}}
function stopMotion(){cinema=false;target=null;$('cinema').classList.remove('active');$('cinema').setAttribute('aria-pressed','false')}
function selectCam(id){stopMotion();const c=V.cameras.find(x=>x.id===id);if(c)applyCam(c)}
function setAmbient(on){ambient=on;document.body.classList.toggle('ambient',on);$('ambient').setAttribute('aria-pressed',String(on));$('ambientExit').hidden=!on;api.request();if(on){cinema=true;nextShot=0;$('cinema').classList.add('active');$('cinema').setAttribute('aria-pressed','true')}else{stopMotion();applyCam(V.cameras[0]);}}
function tick(t,now=performance.now()){
 updateLight();updateStats(t);
 if(cinema&&now>=nextShot){nextShot=now+18000;let a=O.active(t).filter(p=>p.state==='Landing'||p.state==='Take-off'||p.state==='Approach'||p.state==='Pushback');
  if(a.length&&shot%3!==2){let p=a[shot%a.length];applyCam({id:'',x:p.x,z:p.z,scale:.65,angle:.38},true)}else applyCam(V.cameras[1+shot%(V.cameras.length-1)],true);shot++;
 }
 if(target){const c=api.camera,k=.065;for(const p of ['x','z','scale','angle','yaw'])c[p]+=(target[p]-c[p])*k; if(Math.hypot(c.x-target.x,c.z-target.z)<1&&Math.abs(c.scale-target.scale)<.001){Object.assign(c,{x:target.x,z:target.z,scale:target.scale,yaw:target.yaw});api.setView(target.angle);target=null}}
}
function updateSearch(){const q=$('flightSearch').value;searchQuery=q;const res=V.search(q),e=$('searchResults');e.hidden=!q.trim();e.replaceChildren();if(!q.trim())return;const t=O.localSeconds();for(const f of res){const p=O.state(f,t),b=document.createElement('button');b.type='button';b.className='search-result';b.textContent=f.arrival+' / '+f.departure+' · '+f.city+' · '+f.type+' · '+f.gate+(p?' · '+p.state:'');b.onclick=()=>{stopMotion();api.selectFlight(f,p&&p.flight===f.departure?'dep':'arr',true);e.hidden=true;$('flightSearch').blur()};e.append(b)}if(!res.length)e.textContent='No matching flights';}
function init(a){api=a;const custom=document.createElement('option');custom.value='';custom.textContent='Free camera';$('cameraMode').append(custom);for(const c of V.cameras){let opt=document.createElement('option');opt.value=c.id;opt.textContent=c.name;$('cameraMode').append(opt)}$('cameraMode').value='overview';$('cameraMode').onchange=e=>selectCam(e.target.value);$('lightMode').onchange=e=>setLight(e.target.value);$('cinema').onclick=()=>{if(cinema)stopMotion();else{cinema=true;nextShot=0;$('cinema').classList.add('active');$('cinema').setAttribute('aria-pressed','true')}};$('ambient').onclick=()=>setAmbient(!ambient);$('ambientExit').onclick=()=>setAmbient(false);$('flightSearch').oninput=updateSearch;$('flightSearch').onfocus=updateSearch;window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(ambient){e.stopImmediatePropagation();setAmbient(false)}else stopMotion();$('searchResults').hidden=true}});updateLight(new Date(),true)}
root.AIRPORT_OBSERVATORY={init,tick,base,selectCam,setLight,setAmbient,stopMotion,get light(){return light},get cinema(){return cinema},get ambient(){return ambient}};
})(globalThis);
