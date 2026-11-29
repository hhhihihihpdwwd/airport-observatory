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
function vehicle(role,working=false){const key='v/'+role+'/'+working;if(cache.has(key))return cache.get(key);const M=V.mesh(role,working),out={key,data:encode(M.faces),points:[],L:M.l,S:M.w};cache.set(key,out);return out}
function bridge(){const key='bridge';if(cache.has(key))return cache.get(key);const faces=[],add=(p,c,shade=1)=>faces.push({p,c,shade});const p=[[-3,0,4],[3,0,4],[3,1,4],[-3,1,4]],q=p.map(v=>[v[0],v[1],v[2]+3]);add(q,'#d0d8d6');add(p,'#829295');for(let i=0;i<4;i++){const j=(i+1)%4;add([p[i],p[j],q[j],q[i]],'#b2c0c2',.83)}const out={key,data:encode(faces)};cache.set(key,out);return out}
root.AIRPORT_MESHES={aircraft,vehicle,bridge,encode,cache,pal};
})(globalThis);
