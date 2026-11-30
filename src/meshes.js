/* GPU-ready indexed-by-model buffers and physical geometry variants.
 * Local model axes: right, forward, height. GPU data axes: right, up, forward.
 * Aircraft/vehicle meshes share the world depth buffer; no photo stickers. */
(function(root){
const O=root.AIRPORT_OPS,G=root.AIRPORT_GROUND,A=root.AIRPORT_AIRFRAMES,V=root.AIRPORT_VEHICLE_MODELS;
const cache=new Map(),pal={LH:'#263d79',KL:'#2aa5d2',AF:'#27386c',BA:'#274d94',SK:'#175099',LX:'#bd292f',OS:'#cf3d40',LO:'#234884',AY:'#1f3469',TK:'#c33638',EK:'#c13135',QR:'#792d53',EY:'#b3a060',UA:'#285e9a',DL:'#a7343e',AA:'#b4b8bf',AC:'#bf3438',SQ:'#cfaa55',NH:'#316cb3',JL:'#b52635',KE:'#62a4d5',CX:'#467f77',ET:'#27844a',MS:'#2b5b95',AT:'#af3437',TP:'#4b9849',IB:'#d84a38',AZ:'#257ec5',A3:'#2e4e93',EI:'#23956e',U2:'#e87924',FR:'#244989',EW:'#98285e',BT:'#9aaf36',LG:'#289bb2',WF:'#2d8d6a',KM:'#c83f3c',OU:'#4767a0',JU:'#a43a4b',RO:'#365b9d',EN:'#3d9d8b',DE:'#d9af49',X3:'#53a4ca',D0:'#e3c635',FX:'#74479b','5X':'#64462f',CV:'#ba3840'};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function encode(faces,lines=[]){const arr=[];
 const triangle=(a,b,c,shade,col)=>{const cs=rgb(col).map(x=>Math.max(0,Math.min(1,x*shade)));for(const p of [a,b,c])arr.push(p[0],p[2],p[1],...cs)};
 for(const f of faces)for(let i=1;i<f.p.length-1;i++)triangle(f.p[0],f.p[i],f.p[i+1],f.shade||1,f.c);
 for(const l of lines){let dx=l.b[0]-l.a[0],du=l.b[1]-l.a[1],dh=l.b[2]-l.a[2],d=Math.hypot(dx,du,dh);if(d<.01)continue;let w=l.width*.5;const a=l.a,b=l.b,k=Math.hypot(dx,du)||1,n=[-du/k*w,dx/k*w,0],p=a.map((x,i)=>x+n[i]),q=a.map((x,i)=>x-n[i]),r=b.map((x,i)=>x-n[i]),s=b.map((x,i)=>x+n[i]);triangle(p,q,r,1,l.c);triangle(p,r,s,1,l.c)}
 return new Float32Array(arr);
}
function gearFaces(M){const faces=[];for(const q of M.points.filter(q=>q.kind==='gear')){const [x,u,h]=q.p,r=q.r;for(let i=0;i<12;i++){const a=i*Math.PI/6,b=(i+1)*Math.PI/6,at=(x,t)=>[x,u+Math.cos(t)*r,r+.12+Math.sin(t)*r];faces.push({p:[at(x-r*.43,a),at(x-r*.43,b),at(x+r*.43,b),at(x+r*.43,a)],c:'#252b2e',shade:.9});faces.push({p:[[x+r*.43,u,r+.12],at(x+r*.43,a),at(x+r*.43,b)],c:'#626e72',shade:.8})}faces.push({p:[[x-.13,u,0.3],[x+.13,u,0.3],[x+.13,u,h+.7],[x-.13,u,h+.7]],c:'#79898e',shade:.9})}return faces}
function aircraft(type,code,gear=true,flaps=false){const key='a/'+type+'/'+code+'/'+gear+'/'+flaps;if(cache.has(key))return cache.get(key);const M=A.mesh(type,code,pal[code]||'#365b7a'),faces=M.faces.slice();if(gear)faces.push(...gearFaces(M));if(flaps)for(const s of [-1,1])faces.push({p:[[s*M.m.body*.8,M.rootBack+.6,M.wingH+.06],[s*M.S*.30,M.rootBack+M.L*.05,M.wingH+.4],[s*M.S*.30,M.rootBack+M.L*.017,M.wingH-.45],[s*M.m.body*.8,M.rootBack-M.L*.045,M.wingH-.3]],c:'#abb5b7',shade:.93});
 const data=encode(faces,M.lines),out={key,data,points:M.points,L:M.L,S:M.S};cache.set(key,out);return out}
function vehicle(role,working=false,doorHeight=2.85){const h=['stairs','catering','belt','loader'].includes(role)&&working?Math.round(doorHeight*10)/10:2.85,key='v/'+role+'/'+working+'/'+h;if(cache.has(key))return cache.get(key);const M=V.mesh(role,working,h),out={key,data:encode(M.faces),points:[],L:M.l,S:M.w};cache.set(key,out);return out}
function bridge(){const key='bridge';if(cache.has(key))return cache.get(key);const faces=[],add=(p,c,shade=1)=>faces.push({p,c,shade});const p=[[-3,0,4],[3,0,4],[3,1,4],[-3,1,4]],q=p.map(v=>[v[0],v[1],v[2]+3]);add(q,'#d0d8d6');add(p,'#829295');for(let i=0;i<4;i++){const j=(i+1)%4;add([p[i],p[j],q[j],q[i]],'#b2c0c2',.83)}const out={key,data:encode(faces)};cache.set(key,out);return out}
// Dedicated volumetric apron equipment. Forward is the normalized segment axis.
function detail(name){const key='detail/'+name;if(cache.has(key))return cache.get(key);const f=[],add=(p,c,shade=1)=>f.push({p,c,shade});
 const box=(x,u,h,w,l,y,c)=>{const a=[[x-w/2,u-l/2,h],[x+w/2,u-l/2,h],[x+w/2,u+l/2,h],[x-w/2,u+l/2,h]],b=a.map(p=>[p[0],p[1],p[2]+y]);add(a,c,.70);add(b,c);for(let i=0;i<4;i++){const j=(i+1)%4;add([a[i],a[j],b[j],b[i]],c,i%2?.83:.91)}};
 const cyl=(x,u,h,r,len,c,axis='x')=>{const ring=d=>Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return axis==='x'?[x+d,u+r*Math.cos(a),h+r*Math.sin(a)]:[x+r*Math.cos(a),u+r*Math.sin(a),h+d]});const a=ring(-len/2),b=ring(len/2);add(a,c,.8);add(b,c,.9);for(let i=0;i<16;i++){const j=(i+1)%16;add([a[i],a[j],b[j],b[i]],c,.75+.25*Math.abs(Math.sin(i*Math.PI/8)))}};
 const steel='#a6b0b3',white='#e1e6e3',dark='#26353b',glass='#648994';
 if(name==='tunnelOuter'||name==='tunnelInner'){const w=name==='tunnelOuter'?3.4:2.9,h=name==='tunnelOuter'?2.8:2.55;box(0,.5,-.21,w,1,.28,steel);box(0,.5,h-.10,w,1,.18,white);for(const s of [-1,1]){box(s*w*.47,.5,0,.11,1,.63,white);box(s*w*.47,.5,.65,.075,1,h-1.0,glass);box(s*w*.485,.5,.65+(h-1.0)*.62,.028,1,.06,'#9db7be');box(s*w*.47,.5,h-.36,.12,1,.34,steel);for(let i=0;i<=7;i++){box(s*w*.47,i/7,.56,.14,.012,h-.75,white)}box(s*w*.49,.5,-.35,.17,1,.16,dark);box(s*w*.42,.5,-.48,.13,1,.15,steel)}}
 else if(name==='cabin'){box(0,0,-.18,3.8,3.2,.26,steel);box(0,-.06,2.62,3.8,3.2,.20,white);for(const s of [-1,1]){box(s*1.82,-.10,.03,.13,3.0,.62,white);box(s*1.82,-.12,.68,.12,2.85,1.58,glass);box(s*1.82,-.10,2.25,.13,2.95,.38,white);box(s*1.48,1.45,.07,.45,.28,2.53,dark)}for(let i=0;i<5;i++){const u=1.04+i*.11;box(0,u,2.35,3.2,.055,.28,dark);for(const s of [-1,1])box(s*1.5,u,.06,.12,.055,2.3,dark)}box(0,1.50,-.03,3.25,.21,.17,dark);box(0,-1.62,.45,2.7,.12,1.95,steel)}
 else if(name==='rotunda'){cyl(0,0,2.5,1.77,.22,white,'y');cyl(0,0,-.15,1.74,.25,steel,'y');cyl(0,0,1.12,1.59,2.3,glass,'y');for(let i=0;i<12;i++){let a=i*Math.PI/6;box(Math.cos(a)*1.59,Math.sin(a)*1.59,0,.12,.12,2.45,white)}}
 else if(name==='column'){box(0,0,0,.65,.65,1,steel);box(0,0,.08,.92,.92,.08,dark);box(0,0,.83,.88,.88,.12,steel)}
 else if(name==='bogie'){box(0,0,.35,2.8,1.7,.43,steel);for(const s of [-1,1]){cyl(s*1.17,0,.48,.48,.40,dark);cyl(s*1.40,0,.48,.23,.05,steel)}box(0,0,.80,.85,.85,.23,steel)}
 else if(name==='beltRamp'||name==='stairLanding'){const w=name==='beltRamp'?1.1:1.55;box(0,.5,-.11,w,1,.12,name==='beltRamp'?dark:steel);for(const s of [-1,1]){box(s*w*.51,.5,0,.085,1,name==='beltRamp'?.15:.85,steel);if(name==='stairLanding')for(const u of [0,.5,1])box(s*w*.51,u,0,.06,.01,.9,steel)}if(name==='beltRamp')for(let i=1;i<14;i++)box(0,i/14,.015,w*.86,.018,.018,'#627079')}
 else if(name==='hatch'){box(0,0,-1,.075,1,1,white);box(.055,0,-.96,.025,.90,.92,'#c7cecb');for(const u of [-.42,.42])box(.075,u,-.92,.025,.035,.83,steel)}
 else if(name==='hold'){box(0,0,0,.035,1,1,'#151c20');box(.02,0,0,.035,1,.09,'#49575d')}
 else if(name==='uld'){box(0,0,0,1.54,1.53,.10,steel);box(0,0,.10,1.52,1.51,1.35,'#b2c1c5');box(0,0,1.45,1.36,1.45,.10,'#cbd3d3');box(0,.761,.20,1.30,.04,1.17,'#73868d');for(const s of [-1,1]){box(s*.766,0,.18,.04,1.46,.12,'#65797e');box(s*.64,.77,.24,.055,.045,1.11,steel)}box(0,.79,1.04,.38,.04,.16,'#e1e4dc')}
 else if(name==='bag'){box(0,0,0,.55,.72,.37,'#555d6c');box(0,0,.37,.22,.07,.09,dark);box(.18,0,.02,.08,.68,.35,'#9b7955')}
 else if(name==='hose'){box(0,.5,-.045,.085,1,.085,'#293337')}
 else if(name==='cone'){box(0,0,0,.40,.40,.055,'#3e4543');const a=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6)*.18,Math.sin(i*Math.PI/6)*.18,.05]),b=a.map(p=>[p[0]*.37,p[1]*.37,.46]),c=a.map(p=>[p[0]*.10,p[1]*.10,.66]);for(let i=0;i<12;i++){const j=(i+1)%12;add([a[i],a[j],b[j],b[i]],'#f38b32');add([b[i],b[j],c[j],c[i]],'#efbd8e')}add(c,'#f28a32')}
 else if(name==='crew'||name.startsWith('passenger')){const uniform=name==='crew',col=uniform?'#d9cd42':['#4d6879','#bab5a7','#865f6a','#547e7e'][Number(name.at(-1))]||'#547e7e';for(const side of [-1,1]){box(side*.11,0,0,.16,.28,.14,'#26343a');box(side*.11,0,.14,.15,.15,.65,'#394950');box(side*.235,0,.77,.13,.16,.55,col)}box(0,0,.78,.40,.25,.58,col);box(0,0,1.36,.22,.21,.23,'#d7bca2');if(uniform){box(0,0,1.57,.28,.27,.12,'#e6d44c');box(0,0,1.03,.41,.26,.055,'#d6e0d1')}}
 else if(name.startsWith('nav')){const c={navRed:'#ff464a',navGreen:'#59ff9d',navWhite:'#f4ffff',navBeacon:'#ff5845'}[name]||'#ffffff';box(0,0,-.055,.15,.15,.15,c)}
 else if(name==='powerCable'){box(0,.5,-.025,.065,1,.065,'#343c37')}
 else if(name==='powerPlug'){box(-.10,0,-.10,.22,.21,.20,'#d7b743');box(-.24,0,-.065,.13,.12,.13,dark)}
 else if(name==='fuelCoupling'){cyl(0,0,-.10,.12,.25,steel,'y');cyl(0,0,-.23,.09,.13,dark,'y')}
 const out={key,data:encode(f)};cache.set(key,out);return out
}
root.AIRPORT_MESHES={aircraft,vehicle,bridge,detail,encode,cache,pal};
})(globalThis);
