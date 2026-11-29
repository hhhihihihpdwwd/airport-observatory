/* 3D procedural airframes projected into the existing orthographic camera.
   Model families have distinct cross-sections, engine layout, wing planform,
   tail geometry and fuselage details. Approximate, not certified CAD assets. */
(function(root){
const O=root.AIRPORT_OPS,V=root.AIRPORT_VISUAL,rad=Math.PI/180,clamp=V.clamp;
const cache=new Map();
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const color=(h,k)=>'rgb('+rgb(h).map(v=>Math.round(clamp(v*k,0,255))).join(',')+')';
const bodyColors={KL:'#69bfe7',D0:'#edca29',FX:'#e9e9ee',KE:'#79bbdf',AZ:'#397fcb',BT:'#e1e9d8',X3:'#69b7e5',AA:'#cdd3d5',EY:'#ded6bd',QR:'#e8e4de',OS:'#f6f5f0',U2:'#f3f3ed',FR:'#f1f1e9',DE:'#eff0ec',EW:'#f6f3f0'};
function mesh(type,code,tail){
 const key=type+code;if(cache.has(key))return cache.get(key);
 const [L,S]=O.types[type],m=V.models[type],r=m.body/2,l=L/2,w=S/2,faces=[],lines=[],points=[];
 const add=(p,c)=>{const [a,b,d]=p,ab=b.map((x,i)=>x-a[i]),ac=d.map((x,i)=>x-a[i]),n=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]],l=Math.hypot(...n)||1;const center=[0,1,2].map(i=>p.reduce((v,q)=>v+q[i],0)/p.length);faces.push({p,c,center,shade:.78+.22*Math.abs(n[2]/l)+.07*n[0]/l})};const line=(a,b,c,width=.14)=>lines.push({a,b,c,width});const ring=(u,rx,ry,h,n=24)=>Array.from({length:n},(_,i)=>{let a=i*2*Math.PI/n;return [Math.cos(a)*rx,u,h+Math.sin(a)*ry]});
 const skin=bodyColors[code]||'#f1f2eb',wing='#b8c0c0',dark='#56646b',tailCol=tail||'#365b7a',base=m.high?3.4:r+1.15;
 function tube(rings,c,choose){for(let j=1;j<rings.length;j++)for(let i=0;i<rings[j].length;i++){let k=(i+1)%rings[j].length;add([rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],choose?choose(j,i):c)}}
 const rings=[[-l,.025],[-l+L*.025,.17],[-l+L*.055,.35],[-l+L*.10,.62],[-l+L*.15,.84],[-l+L*.21,.98],[-l+L*.25,1],[-L*.08,1],[L*.19,1],[l-L*.16,1],[l-L*.12,.97],[l-L*.09,.86],[l-L*.06,.66],[l-L*.035,.43],[l-L*.015,.24],[l,.025]].map(([u,k])=>ring(u,r*k,r*k,base));
 tube(rings,skin,(j,i)=>j<4&&i>=0?tailCol:skin);
 if(m.hump||m.double){const a=m.hump?[[L*.04,.35],[L*.15,.8],[L*.31,.92],[L*.41,.55]]:[[-L*.27,.3],[-L*.17,.83],[L*.23,.85],[L*.37,.5]];tube(a.map(([u,k])=>ring(u,r*k,r*.48*k,base+r*.72)),skin)}
 const wingH=m.high?base+r*.8:base-r*.43,tipSweep=m.wing*w,rootFront=L*.18,rootBack=-L*.19,tipFront=rootFront-tipSweep-L*.09,tipBack=tipFront-L*.045;
 for(const sign of [-1,1]){
  const X=x=>sign*x, p0=[X(r*.8),rootFront,wingH],p1=[X(w*.46),rootFront-tipSweep*.43-L*.04,wingH+.38],p2=[X(w),tipFront,wingH+(m.prop?.15:1.55)],p3=[X(w),tipBack,wingH+(m.prop?.15:1.48)],p4=[X(w*.42),rootBack+L*.045,wingH+.24],p5=[X(r*.8),rootBack,wingH];
  const edge=[p0,p1,p2,p3,p4,p5],lower=edge.map((p,i)=>[p[0],p[1],p[2]-(i===0||i===5?.55:.15)]);
  const ridge=[X(w*.37),L*.005,wingH+.70];for(let i=0;i<edge.length;i++){const j=(i+1)%edge.length;add([edge[i],edge[j],ridge],i<3?'#c9cecd':'#b8c2c3');add([edge[i],lower[i],lower[j],edge[j]],'#a1aeb0')}add(lower,'#a0a9aa');
  for(const frac of [.25,.47,.68]){const xx=X(w*frac),yy=rootBack+(tipBack-rootBack)*frac;add([[xx-.33,yy+.4,wingH-.05],[xx+.33,yy+.4,wingH-.05],[xx+.23,yy-2.1,wingH-.36],[xx-.23,yy-2.1,wingH-.36]],'#8f9c9f')}

  line(p4,p5,'#677679',.17);line(p3,p4,'#748282',.14);line(p0,p1,'#e1e3df',.16);line(p1,p2,'#d7dcda',.14);
  if(m.tip&&m.tip!=='raked'){let tip=m.tip==='fence'?1.1:m.tip==='split'?1.8:2.4;add([p2,p3,[p3[0],p3[1]+.5,p3[2]+tip],[p2[0]-sign*.5,p2[1]-.5,p2[2]+tip]],tailCol)}
  const tH=m.tTail?base+r+Math.max(3,L*.075):base+.6;
  add([[X(r*.75),-L*.27,tH],[X(w*.27),-L*.40,tH+.25],[X(w*.27),-L*.44,tH+.25],[X(r*.5),-L*.39,tH]],wing);
  const positions=m.engines===4?[w*.35,w*.65]:[m.rear?r+1:w*(m.prop?.36:.36)];
  for(const x of positions){const cx=X(x),u=m.rear?-L*.28:rootFront-tipSweep*(x/w)-L*.027,er=m.prop?.68:m.engines===4?1.55:r*.49,el=m.prop?4.8:Math.max(4.1,L*.098),h=m.rear?base+r*.45:wingH-er-0.25;
   function ering(y,rr){return ring(y,rr,rr,h,20).map(p=>[p[0]+cx,p[1],p[2]])}
   const nacelle=code==='KL'?'#65b9df':code==='D0'?'#e7c331':code==='U2'?'#e77d24':skin;
   tube([ering(u-el*.55,er*.47),ering(u-el*.42,er*.77),ering(u-el*.25,er*.97),ering(u+el*.22,er),ering(u+el*.44,er*.96),ering(u+el*.52,er*.87)],nacelle);
   tube([ering(u+el*.52,er*.87),ering(u+el*.545,er*.75),ering(u+el*.36,er*.72)],'#b9c3c4');
   add(ering(u+el*.35,er*.71),'#232b30');add(ering(u+el*.37,er*.19),'#808a8c');
   if(!m.prop)for(let k=0;k<12;k++){let a=k*Math.PI/6;const a1=a+.17;add([[cx+Math.cos(a)*er*.20,u+el*.38,h+Math.sin(a)*er*.20],[cx+Math.cos(a1)*er*.67,u+el*.38,h+Math.sin(a1)*er*.67],[cx+Math.cos(a1+.12)*er*.67,u+el*.38,h+Math.sin(a1+.12)*er*.67]],'#657278')}
   add(ering(u-el*.56,er*.40),'#343f44');
   add([[cx-.40,u+.5,h+er*.8],[cx+.40,u+.5,h+er*.8],[cx+.27,u-1.6,wingH+.3],[cx-.27,u-1.6,wingH+.3]],'#a8b4b7');
   line([cx,u,h+er],[cx,u-.5,wingH+.2],'#a0a9aa',.5);
   if(m.prop)points.push({kind:'prop',p:[cx,u+el*.65,h],r:3.3});
  }
  if(!type.endsWith('F')&&code!=='D0'&&code!=='FX')for(let u=-L*.29;u<L*.34;u+=Math.max(.7,L*.018)){if(Math.abs(u-L*.28)<L*.02||Math.abs(u+L*.25)<L*.02)continue;add([[X(r*.982),u-.16,base+r*.27],[X(r*.982),u+.16,base+r*.27],[X(r*.953),u+.16,base+r*.34],[X(r*.953),u-.16,base+r*.34]],'#344852');if(m.double)add([[X(r*.86),u-.14,base+r*.89],[X(r*.86),u+.14,base+r*.89],[X(r*.82),u+.14,base+r*.96],[X(r*.82),u-.14,base+r*.96]],'#344852')}
  for(const u of [L*.33,-L*.31]){line([X(r*.96),u,base-r*.42],[X(r*.96),u,base+r*.51],'#6f8588',.22);line([X(r*.96),u,base+r*.51],[X(r*.94),u-.85,base+r*.51],'#6f8588',.22)}
  points.push({kind:sign<0?'red':'green',p:[X(w),tipFront,wingH+1.3]});
  points.push({kind:'strobe',p:[X(w),tipBack,wingH+1.1]});
  points.push({kind:'gear',p:[X(r*.8),-L*.035,1.0],r:m.double?.75:.55});
 }
 const tailTop=base+r+Math.max(3.2,L*.105);
 add([[0,-L*.23,base+r*.72],[0,-L*.405,tailTop],[0,-L*.465,tailTop],[0,-L*.465,base+r*.35]],tailCol);
 add([[0,-L*.23,base+r*.72],[.17,-L*.405,tailTop],[.17,-L*.465,tailTop],[.17,-L*.465,base+r*.35]],tailCol);
 add([[-.20,-L*.23,base+r*.72],[-.20,-L*.405,tailTop],[-.20,-L*.465,tailTop],[-.20,-L*.465,base+r*.35]],tailCol);
 add([[-.20,-L*.405,tailTop],[.17,-L*.405,tailTop],[.17,-L*.465,tailTop],[-.20,-L*.465,tailTop]],tailCol);
 if(m.tTail)add([[-w*.23,-L*.4,tailTop],[w*.23,-L*.4,tailTop],[w*.23,-L*.45,tailTop],[-w*.23,-L*.45,tailTop]],wing);
 // Cockpit glazing follows the curved nose rather than a rectangular icon.
 for(const sign of [-1,1])add([[0,l-L*.068,base+r*.70],[sign*r*.72,l-L*.095,base+r*.58],[sign*r*.65,l-L*.122,base+r*.75],[0,l-L*.091,base+r*.93]],'#253c49');
 if(m.family==='A350'||m.family==='787')line([-r*.58,l-L*.09,base+r*.72],[r*.58,l-L*.09,base+r*.72],'#24343d',.44);
 points.push({kind:'beacon',p:[0,L*.04,base+r+.12]},{kind:'white',p:[0,-l+1,base+.5]},{kind:'gear',p:[0,L*.34,.7],r:.48});
 const out={faces,lines,points,m,L,S,base,skin,wingH,rootBack,tipBack};cache.set(key,out);return out;
}
function polygon(ctx,p,fill){ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
function render(ctx,project,camera,p,tail,light,t,lightsOnly=false){
 const f=p.f,M=mesh(f.type,f.code,tail),a=p.heading*rad,s=Math.sin(a),c=Math.cos(a),angle=camera.angle;
 const gear=p.y<105,flaps=['Approach','Landing','Entering runway','Take-off'].includes(p.state);
 const scale=camera.scale;
 const transform=v=>[p.x+v[0]*c+v[1]*s,p.z+v[0]*s-v[1]*c,p.y+v[2]];
 const pr=v=>project(...transform(v));const depth=v=>{let q=transform(v);return root.AIRPORT_CAMERA?root.AIRPORT_CAMERA.depth(camera,...q):q[2]*Math.cos(angle)+q[1]*Math.sin(angle)};
 const brightness=.46+.54*light.daylight;
 if(!lightsOnly){
 if(light.daylight>.05){const shadow=M.faces.filter((_,i)=>i%2===0);ctx.fillStyle='rgba(20,29,25,'+(.16*light.daylight)+')';ctx.beginPath();for(const f of shadow){let ps=f.p.map(v=>{let [x,z,y]=transform(v);return project(x+clamp(y*light.shadowX,-380,380),z+clamp(y*light.shadowZ,-380,380),0)});ctx.moveTo(...ps[0]);for(const q of ps.slice(1))ctx.lineTo(...q);ctx.closePath()}ctx.fill()}
 const list=M.faces.map(f=>{let d=depth(f.center);return {f,d}}).sort((a,b)=>a.d-b.d);
 for(const {f} of list){let k=f.shade*brightness;polygon(ctx,f.p.map(pr),color(f.c,k))}
 if(flaps){for(const sign of [-1,1]){let w=M.S/2;polygon(ctx,[[sign*M.m.body*.8,M.rootBack+.6,M.wingH+.06],[sign*w*.60,M.rootBack+M.L*.05,M.wingH+.4],[sign*w*.60,M.rootBack+M.L*.05-M.L*.033,M.wingH-.45],[sign*M.m.body*.8,M.rootBack-M.L*.045,M.wingH-.3]].map(pr),color('#a1aaad',brightness))}}
 if(scale>.48)for(const l of M.lines){const a=pr(l.a),b=pr(l.b);ctx.strokeStyle=color(l.c,brightness);ctx.lineWidth=Math.max(.35,l.width*scale);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
 if(scale>.75&&M.L>33){const q=pr([0,M.L*.14,M.base+M.m.body*.5+.12]);ctx.save();ctx.translate(...q);ctx.rotate(a+(camera.yaw||0)-Math.PI/2);ctx.font='600 '+Math.max(3,Math.min(11,scale*2.7))+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color(tail,brightness);ctx.fillText(f.code,0,0);ctx.restore()}
 if(gear&&scale>.45)for(const q of M.points.filter(q=>q.kind==='gear')){const a=pr(q.p),b=pr([q.p[0],q.p[1],.13]);ctx.strokeStyle='#4b5255';ctx.lineWidth=Math.max(.5,scale*.33);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.fillStyle='#252b2d';ctx.beginPath();ctx.ellipse(b[0],b[1],Math.max(.7,q.r*scale*.65),Math.max(.65,q.r*scale),0,0,Math.PI*2);ctx.fill()}
 }
 for(const q of M.points){if(q.kind==='prop'){const center=pr(q.p);ctx.strokeStyle='#49575dbb';ctx.lineWidth=Math.max(.5,scale*.17);for(let i=0;i<4;i++){let a=(p.state==='At gate'?0:t*24)+i*Math.PI/2;const end=pr([q.p[0]+Math.cos(a)*q.r,q.p[1],q.p[2]+Math.sin(a)*q.r]);ctx.beginPath();ctx.moveTo(...center);ctx.lineTo(...end);ctx.stroke()}continue}
  if(q.kind==='gear'||p.state==='At gate'||lightsOnly)continue;const blink=q.kind==='strobe'?p.speed>0&&t%1.35<.13:q.kind==='beacon'?p.state!=='At gate'&&t%1.1<.18:true;if(!blink)continue;
  const [x,y]=pr(q.p),col=q.kind==='red'||q.kind==='beacon'?'#ff5257':q.kind==='green'?'#67ffac':'#f1ffff',r=light.dark>.4?Math.max(1.3,scale*.4):Math.max(.55,scale*.25);
  ctx.save();if(light.dark>.25){ctx.shadowBlur=Math.min(5,2+scale*.4);ctx.shadowColor=col}ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore()
 }
}
root.AIRPORT_AIRFRAMES={mesh,render,cache};
})(globalThis);
