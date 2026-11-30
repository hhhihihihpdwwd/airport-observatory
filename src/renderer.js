(function(root){
const W=root.AIRPORT_WORLD;
const color=s=>[parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255];
const data=[],faces=[],emissiveData=[];let seed=317;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
function tri(a,b,c,col){const rgb=typeof col==='string'?color(col):col;for(const p of [a,b,c])data.push(...p,...rgb)}
function quad(a,b,c,d,col){faces.push({pts:[a,b,c,d],col});tri(a,b,c,col);tri(a,c,d,col)}
function rect(x,z,w,d,y,col){quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],col)}
function line(x1,z1,x2,z2,width,y,col){const len=Math.hypot(x2-x1,z2-z1);if(!len)return;let dx=(z2-z1)/len*width/2,dz=-(x2-x1)/len*width/2;quad([x1+dx,y,z1+dz],[x2+dx,y,z2+dz],[x2-dx,y,z2-dz],[x1-dx,y,z1-dz],col)}
function path(points,width,y,col){for(let i=1;i<points.length;i++){line(...points[i-1],...points[i],width,y,col);rect(...points[i],width,width,y,col)}}
function box(x,z,w,d,h,col='#a3b2b1',base=0){const c=color(col),shade=k=>c.map(v=>v*k);let a=x-w/2,b=x+w/2,n=z-d/2,s=z+d/2,t=base+h;quad([a,t,n],[b,t,n],[b,t,s],[a,t,s],c);quad([a,base,s],[b,base,s],[b,t,s],[a,t,s],shade(.64));quad([a,base,n],[a,t,n],[b,t,n],[b,base,n],shade(.83));quad([a,base,n],[a,base,s],[a,t,s],[a,t,n],shade(.72));quad([b,base,n],[b,t,n],[b,t,s],[b,base,s],shade(.53));}
function dashed(x1,z1,x2,z2,w,y,col,len=17,gap=15){let l=Math.hypot(x2-x1,z2-z1),dx=(x2-x1)/l,dz=(z2-z1)/l;for(let i=0;i<l;i+=len+gap){let j=Math.min(i+len,l);line(x1+dx*i,z1+dz*i,x1+dx*j,z1+dz*j,w,y,col)}}
function glowRect(x,z,w,d,y,col){const c=color(col),a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],e=[x+w/2,y,z+d/2],f=[x-w/2,y,z+d/2];for(const p of [a,b,e,a,e,f])emissiveData.push(...p,...c)}
function nightFixtures(){
 for(const s of W.stands){const side=s.kind==='contact'?s.side:Math.sign(s.z),z=s.kind==='contact'?s.pierZ+side*32:s.kind==='cargo'?side*881:side*255,y=s.kind==='remote'?18:s.kind==='cargo'?24:21.5,x=s.x+48;
  if(s.kind==='remote')box(x,z,.35,.35,y,'#849194');
  box(x,z,2.1,.9,.45,'#59666a',y);glowRect(x,z,1.9,.75,y+.46,'#ecf5ff');
 }
 for(const r of W.runways){for(let x=-1960;x<=1960;x+=60)for(const s of [-1,1])glowRect(x,r.z+s*29,.85,.85,.43,'#fff8df');for(let x=-1900;x<=1900;x+=30)glowRect(x,r.z,.72,.72,.43,x>1300?'#ff8c76':'#ffffff');for(const s of [-1,1])for(let z=-24;z<=24;z+=8)glowRect(s*1975,r.z+z,1,1,.43,s<0?'#68ff97':'#ff585c')}
 for(const tx of W.taxiways)for(let i=1;i<tx.points.length;i++){const [x,z]=tx.points[i-1],[a,b]=tx.points[i],len=Math.hypot(a-x,b-z),dx=(a-x)/len,dz=(b-z)/len;if(!len)continue;for(let j=12;j<len;j+=30){glowRect(x+dx*j,z+dz*j,.65,.65,.43,'#6bffb0');for(const s of [-1,1])glowRect(x+dx*j-dz*tx.width*.48*s,z+dz*j+dx*tx.width*.48*s,.75,.75,.43,'#538dff')}}
}
function world(){
 rect(9000,0,78000,78000,-2,'#52634a');
 rect(9500,0,49000,12000,-1.8,'#5e714a');
 // Mown strips and the airport perimeter.
 rect(0,0,6200,2740,-1,'#697454');for(let z=-1350;z<1350;z+=42)rect(0,z,6190,20,-.9,'#687352');
 for(let s of [-1,1]){rect(0,s*1430,6200,9,0,'#7c8070');rect(s*3100,0,9,2860,0,'#7c8070');}
 for(const a of W.aprons){rect(a.x,a.z,a.w,a.d,0,'#929693');for(let x=a.x-a.w/2+40;x<a.x+a.w/2;x+=18)line(x,a.z-a.d/2,x,a.z+a.d/2,.23,.03,'#818784');for(let z=a.z-a.d/2+35;z<a.z+a.d/2;z+=18)line(a.x-a.w/2,z,a.x+a.w/2,z,.23,.03,'#818784')}
 for(const r of W.roads){path(r.points,r.width+3,.12,'#515a59');path(r.points,r.width,.14,'#69706e');for(let i=1;i<r.points.length;i++)dashed(...r.points[i-1],...r.points[i],.45,.16,'#c7c8b7',4,4)}
 for(const t of W.taxiways)path(t.points,t.width+10,.16,'#555d58');for(const t of W.taxiways)path(t.points,t.width,.18,'#676e6a');
 for(const t of W.taxiways){for(let i=1;i<t.points.length;i++)line(...t.points[i-1],...t.points[i],1.2,.22,'#d7bd64')}
 for(const r of W.runways){rect(r.x,r.z,r.length+180,82,.24,'#696e68');rect(r.x,r.z,r.length,r.width,.26,'#353e40');for(let side of [-1,1]){line(-1994,r.z+side*28,1994,r.z+side*28,1.3,.28,'#e1e2d9');for(let i=0;i<6;i++)rect(side*1965,r.z-21+i*8.4,28,2.7,.3,'#e1e2d9');for(let i=0;i<3;i++){rect(side*(1750-i*140),r.z-15,25,2.6,.3,'#d8dbd2');rect(side*(1750-i*140),r.z+15,25,2.6,.3,'#d8dbd2')}rect(side*1600,r.z-13,42,5,.3,'#e1e2d9');rect(side*1600,r.z+13,42,5,.3,'#e1e2d9')}
 dashed(-1900,r.z,1900,r.z,1.7,.3,'#e0e0d9',30,30);}
 for(const s of W.stands){const wide=s.size==='wide',w=wide?77:56,d=wide?104:82;rect(s.x,s.z,w,d,.31,'#a0a29f');for(let sign of [-1,1]){line(s.x+sign*w/2,s.z-d/2,s.x+sign*w/2,s.z+d/2,1.1,.34,'#d3b64f');line(s.x-w/2,s.z+sign*d/2,s.x+w/2,s.z+sign*d/2,1.1,.34,'#d3b64f')}
 line(s.x,s.z,s.x,s.taxiZ,.65,.36,'#dfbd48');const sign=Math.sign(s.z-s.taxiZ);for(const off of [-1,1]){dashed(s.x+off*(w/2+3),s.z-d/2,s.x+off*(w/2+3),s.z+d/2,.27,.365,'#e1e2d9',2.2,2);line(s.x+off*9,s.z+sign*25,s.x+off*9,s.z+sign*31,.31,.365,'#e6c45b');}rect(s.x+18,s.z+sign*28,2.2,1.4,.37,'#747b79');line(s.x-6,s.z+(s.heading===0?-1:1)*20,s.x+6,s.z+(s.heading===0?-1:1)*20,1.2,.36,'#f3d16e');
 if(s.kind==='contact'){const b=s.side;for(const offset of (s.bridges===2?[13,37]:[13])){box(s.x+Math.sign(s.z-s.taxiZ)*offset,s.pierZ+b*39,9,14,5,'#b4c3bf',5);box(s.x+Math.sign(s.z-s.taxiZ)*offset,s.pierZ+b*47,8,8,5,'#a7b5b4',5);box(s.x+Math.sign(s.z-s.taxiZ)*offset,s.pierZ+b*48,2.5,2.5,5,'#6a7777')}}
 }
 for(const b of W.buildings){rect(b.x+9,b.z+11,b.w+10,b.d+10,.4,'#626b63');box(b.x,b.z,b.w,b.d,b.h,b.type==='pier'?'#aab9ba':b.type==='cargo'?'#909d9c':'#a0aeac');if(b.type==='pier'){box(b.x,b.z,b.w-12,9,1.7,'#c8d1cc',b.h);for(let x=b.x-b.w/2+38;x<b.x+b.w/2;x+=62){box(x,b.z,31,17,1.2,'#778d92',b.h+.1);for(let side of [-1,1])box(x,b.z+side*(b.d/2+.2),40,.8,4,'#526d75',b.h-7)}}else if(b.type==='tower'){box(b.x,b.z,52,52,10,'#78929a',b.h);box(b.x,b.z,56,56,2,'#cad2ce',b.h+10)}else{for(let x=b.x-b.w/2+24;x<b.x+b.w/2-10;x+=45)box(x,b.z,19,12,2,'#78898c',b.h);}}
 // Roof equipment, glazing mullions, painted apron lanes and runway rubber.
 for(const b of W.buildings){if(b.type==='pier'){
  for(let x=b.x-b.w/2+18;x<b.x+b.w/2-12;x+=12){rect(x,b.z,0.65,b.d-5,b.h+.02,'#859797');for(let s of [-1,1])box(x,b.z+s*(b.d/2+.5),.65,.5,5.5,'#c1ceca',b.h-7);}
  for(let x=b.x-b.w/2+70;x<b.x+b.w/2-50;x+=145){box(x,b.z-13,13,9,2.4,'#a9b5b2',b.h);box(x+14,b.z-13,8,7,2.0,'#78898a',b.h);rect(x,b.z+15,24,9,b.h+.04,'#69838b');}
 }else if(b.type==='hangar'){for(let x=b.x-b.w/2+12;x<b.x+b.w/2;x+=16)rect(x,b.z,.9,b.d-5,b.h+.03,'#778686');}}
 for(const r of W.runways){for(let side of [-1,1])for(let i=0;i<78;i++){let x=side*(1420+rand()*380),z=r.z+(rand()-.5)*18;rect(x,z,10+rand()*34,.4+rand()*1.7,.275,[.15+rand()*.035,.18,.18]);}}
 for(const s of W.stands){const nose=Math.sign(s.z-s.taxiZ);for(const off of [-1,1]){const x=s.x+off*47;dashed(x,s.z+nose*36,x,s.z+nose*75,.75,.38,'#d3d5c9',3.5,2.5);}
  for(let k=0;k<6;k++){let x=s.x-30+k*12;rect(x,s.z+nose*92,6,.7,.39,'#c4c6b8');}
  for(let i=0;i<7;i++){const x=s.x+(rand()-.5)*7,z=s.z+(rand()-.5)*12;rect(x,z,1.7+rand()*2,.45,.37,'#777c73');}
 }
 // Staging lots, service buildings, perimeter vegetation.
 for(let side of [-1,1])for(let i=0;i<14;i++){let x=side*(3150+rand()*170),z=-1300+i*195;box(x,z,9,9,11,'#465b41');}
}

function landside(){
 const L=root.AIRPORT_LANDSIDE;if(!L)return;
 const shades=['#647a49','#73844e','#8b8b53','#556f43','#7e8856'];
 for(const f of L.fields){for(let i=0;i<12;i++){const w=f.w/12;rect(f.x-f.w/2+w*(i+.5),f.z,w-.6,f.d,-1.45,shades[i%shades.length]);for(let k=0;k<8;k++)rect(f.x-f.w/2+w*(i+.5),f.z-f.d/2+k*f.d/8,w-.9,.8,-1.42,'#78835c')}}
 for(const r of L.roads){path(r.points,r.width+5,.01,'#8a9081');path(r.points,r.width,.07,'#41494d');for(let i=1;i<r.points.length;i++){dashed(...r.points[i-1],...r.points[i],.24,.09,'#e6e5d7',7,9);const [x,z]=r.points[i-1],[u,v]=r.points[i],len=Math.hypot(u-x,v-z);for(let j=25;j<len;j+=(x+(u-x)*j/len>8000?280:85)){const q=j/len,px=x+(u-x)*q,pz=z+(v-z)*q,ox=(v-z)/len*(r.width/2+2),oz=-(u-x)/len*(r.width/2+2);box(px+ox,pz+oz,.28,.28,9,'#737c7e');box(px+ox,pz+oz,1.8,.65,.25,'#b1b8b7',9);glowRect(px+ox,pz+oz,1.5,.5,9.26,'#eef5ff')}}}
 for(const track of L.rail){const [[x,z],[u,v]]=track;line(x,z,u,v,5,.03,'#79766d');for(let j=x;j<u;j+=(j>8500?15.2:3.8))rect(j,z,.6,3.8,.12,'#8e8471');for(const off of [-.73,.73])line(x,z+off,u,v+off,.11,.21,'#bfc4c1');for(let j=x+20;j<u;j+=(j>8500?210:70)){box(j,z-3,.25,.25,7,'#889294');box(j,z-1.6,.18,2.8,.15,'#899394',6.8)}line(x,z,u,v,.06,6.8,'#929b9b')}
 const st=L.station;rect(st.x,st.z,st.w,st.d,.48,'#a4a8a2');box(st.x,st.z,st.w-8,st.d-1,.55,'#879ca4',5);for(let x=st.x-st.w/2+8;x<st.x+st.w/2;x+=16)box(x,st.z,.3,.3,5,'#adb5b4');
 for(const q of L.plazas){rect(q.x,q.z,q.w,q.d,.05,'#b3b0a2');for(let x=q.x-q.w/2+6;x<q.x+q.w/2;x+=6)line(x,q.z-q.d/2,x,q.z+q.d/2,.045,.065,'#96968e');for(let z=q.z-q.d/2+6;z<q.z+q.d/2;z+=6)line(q.x-q.w/2,z,q.x+q.w/2,z,.045,.065,'#96968e')}
 // Entry from airport district, with separate security gate and a passenger transfer hall.
 path([[-3100,0],[-3170,0],[-3900,0],[-4240,0],[-5500,-750],[-34000,-750]],14,.06,'#484f4e');
 // Covered tunnel structures: dark interior, concrete retaining wings, planted deck.
 for(const p of [{x:L.network.roadPortal,z:0,w:26,h:6.5},{x:L.network.railPortal,z:531,w:22,h:9}]){
 const len=110,mid=p.x-len/2;
 rect(mid,p.z,len,p.w,.19,'#262d30');
 for(const s of [-1,1]){box(mid,p.z+s*(p.w/2+1.5),len,3,p.h+1,'#858d88');box(p.x+12,p.z+s*(p.w/2+1.5),24,2.4,2.8,'#9da39c');}
 box(mid,p.z,len,p.w+6,1.8,'#aab0a7',p.h);box(mid-4,p.z,len-8,p.w+9,1.2,'#74885b',p.h+1.8);
 box(p.x-1,p.z,p.w*.08,p.w+7,1.1,'#b1b8ae',p.h);
 for(const side of [-1,1])glowRect(p.x+1,p.z+side*(p.w/2-2),.9,.8,p.h-.2,'#e5e9d8');
 }
 // Mark the existing level crossing so the rail alignment stays readable.
 for(const z of [514,548]){rect(5580,z,27,1,.23,'#d7d9d3');for(const s of [-1,1])box(5580+s*15,z,.5,.5,3.8,'#adb5b1');}
 for(let i=0;i<6;i++)rect(3270+i*.8,0,.4,16,.11,'#e5e3d7');
 // Dedicated bus bays at the covered bus terminal, with benches and curb.
 rect(3900,290,240,16,.1,'#646e72');for(let x=3790;x<4010;x+=35){line(x,282,x,298,.22,.13,'#e8c96e');box(x+7,279,12,2.1,2.9,'#718f97');box(x+7,279,12.5,2.7,.3,'#b1c2c3',2.9)}
 
 for(const b of L.buildings){rect(b.x,b.z,b.w+10,b.d+10,.08,'#a1a39a');box(b.x,b.z,b.w,b.d,b.h,b.kind==='parking'?'#a1a8a8':b.kind==='hotel'?'#c3b9a6':b.kind==='office'?'#a1b7bf':'#b0babb');
  for(let y=3;y<b.h-1;y+=3.5)for(let side of [-1,1]){box(b.x,b.z+side*(b.d/2+.1),b.w-4,.24,1.55,b.kind==='parking'?'#39464c':'#536e7c',y);for(let x=b.x-b.w/2+5;x<b.x+b.w/2;x+=12)box(x,b.z+side*(b.d/2+.25),.65,.32,1.8,'#bcc6c4',y-.1)}
  if(b.kind==='office'){for(let y=4;y<b.h-1;y+=3.5)for(const side of [-1,1])box(b.x+side*(b.w/2+.1),b.z,.24,b.d-4,1.55,'#536e7c',y);if(b.h>65){box(b.x,b.z,b.w*.75,b.d*.75,3,'#d1d8d6',b.h);box(b.x,b.z,1,1,9,'#bac5c7',b.h+3);glowRect(b.x,b.z,.8,.8,b.h+12,'#dc5551')}}
  if(b.kind==='station'||b.kind==='entrance'||b.kind==='bus'){box(b.x,b.z+b.d/2+3,b.w*.65,5,3.8,'#486674',.1);box(b.x,b.z+b.d/2+3,b.w*.7,6,.45,'#9faeae',4);for(let x=b.x-b.w*.3;x<b.x+b.w*.3;x+=13)box(x,b.z+b.d/2+5.5,.4,.5,4,'#bec9c8');}if(b.kind==='parking'){for(const dx of [-50,50]){rect(b.x+dx,b.z+b.d/2+4,10,9,.12,'#41494d');box(b.x+dx,b.z+b.d/2+.25,8,.35,3.8,'#354148');box(b.x+dx,b.z+b.d/2+1.1,10,2.4,.35,'#c1c6c1',4)}for(let x=b.x-b.w/2+5;x<b.x+b.w/2-5;x+=3.1){rect(x,b.z-20,.10,5.5,b.h+.03,'#e0e0d9');rect(x,b.z+20,.10,5.5,b.h+.03,'#e0e0d9')}box(b.x+b.w/2-15,b.z,18,22,4,'#a5adac',b.h);for(let j=0;j<20;j++){const x=b.x-b.w/2+10+j*5.2;box(x,b.z-20,1.8,4.2,1.4,['#b1b7bb','#384e5b','#9c524b'][j%3],b.h+.1);box(x,b.z-20,1.6,2.1,.23,'#506c78',b.h+1.5)}}
  else{for(let x=b.x-b.w/2+18;x<b.x+b.w/2-10;x+=25)box(x,b.z,10,7,1.5,'#7c9094',b.h)}
 }
 for(const l of L.lots){rect(l.x,l.z,l.w,l.d,.06,'#565e60');for(let z=l.z-l.d/2+8;z<l.z+l.d/2-8;z+=18)for(let x=l.x-l.w/2+5;x<l.x+l.w/2-5;x+=3.4){if(l.aisle&&(Math.abs(z-l.aisle.z)<12||Math.abs(x-l.aisle.left)<12||Math.abs(x-l.aisle.right)<12))continue;rect(x,z,.11,5.5,.09,'#d7d9d3');if(rand()<.68){box(x+1.6,z,1.85,4.4,1.35,['#abb3b4','#4b5c65','#a56459','#d7d9d2'][Math.floor(rand()*4)],.10);box(x+1.6,z-.2,1.65,2.1,.3,'#53666e',1.45)}}}
 for(const l of L.lots)if(l.aisle){const q=l.aisle;path([[q.left,l.z-l.d/2],[q.left,q.z],[q.right,q.z],[q.right,l.z+l.d/2]],8,.10,'#41494d');}
 // Layered irregular tree crowns rather than rectangular vegetation.
 for(const t of L.trees){box(t.x,t.z,.36,.36,t.h*.55,'#665a45',-1.7);const n=7,base=t.h*.30-1.7,mid=t.h*.60-1.7,top=t.h-1.7,c=[.18+t.c*.075,.32+t.c*.095,.15+t.c*.06];for(let i=0;i<n;i++){const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,A=[t.x+Math.cos(a)*t.r,mid,t.z+Math.sin(a)*t.r],B=[t.x+Math.cos(b)*t.r,mid,t.z+Math.sin(b)*t.r];quad(A,B,[t.x,top,t.z],[t.x,top,t.z],c.map(v=>v*(.85+i*.045)));quad(B,A,[t.x,base,t.z],[t.x,base,t.z],c.map(v=>v*.72))}}
 for(let x=-3100;x<=3100;x+=24)for(const z of [-1470,1470])box(x,z,.15,.15,2.5,'#7a827d');
 for(let z=-1470;z<=1470;z+=24)for(const x of [-3100,3100])box(x,z,.15,.15,2.5,'#7a827d');
 for(const z of [-1470,1470])for(const y of [.5,1.3,2.2])line(-3100,z,3100,z,.055,y,'#828b83');
 for(const x of [-3100,3100])for(const y of [.5,1.3,2.2]){line(x,-1470,x,-12,.055,y,'#828b83');line(x,12,x,1470,.055,y,'#828b83');}
}
function transportMesh(kind,col,variant=''){
 const start=data.length,faceStart=faces.length,l=kind==='train'?22:kind==='bus'?12:kind==='van'?5.7:4.5,w=kind==='train'?2.9:kind==='bus'?2.55:1.85,h=kind==='train'?3.7:kind==='bus'?3.1:kind==='van'?2.25:1.38,glass='#344e5b',metal='#a6b0b1';
 function wheel(x,z,radius,thick){const n=10,y=radius+.02;for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,p=[x-thick/2,y+radius*Math.sin(a),z+radius*Math.cos(a)],q=[x-thick/2,y+radius*Math.sin(b),z+radius*Math.cos(b)],u=[x+thick/2,q[1],q[2]],v=[x+thick/2,p[1],p[2]];quad(p,q,u,v,'#252b2e');tri([x+thick/2,y,z],v,u,'#475159');tri([x-thick/2,y,z],q,p,'#475159')}}
 if(variant==='simple'){box(0,0,w,l,h-.35,col,.35);box(0,0,w-.12,l*.66,.24,glass,h);for(const s of [-1,1])box(s*w*.5,0,.045,l*.65,.52,glass,h-.64);box(0,l*.5,w*.8,.06,.24,'#b6d2dd',h-.66);box(0,-l*.5,w*.8,.06,.14,'#923d38',.65)}
 else if(kind==='train'){
  box(0,0,w,l-.36,h-.62,col,.43);box(0,0,w-.16,l-.8,.22,'#d7dcdb',h-.19);box(0,0,w*.74,l-.7,.32,'#3b4549',.22);
  for(const s of [-1,1]){for(let u=-l*.39;u<l*.43;u+=2.05)box(s*w*.503,u,.04,1.66,.82,glass,1.91);for(const u of [-l*.29,l*.29]){box(s*w*.508,u,.045,1.35,1.94,'#80959a',.91);box(s*w*.514,u,.03,1.1,.81,glass,1.91);box(s*w*.518,u,.035,.038,1.85,metal,.95)}box(s*w*.502,0,.045,l-.7,.17,'#7f9ca8',1.64);
   for(const u of [-l*.31,l*.31]){box(s*w*.28,u,.46,2.4,.32,'#49575d',.25);for(const du of [-.78,.78])wheel(s*w*.31,u+du,.37,.22)}}
  for(const dir of [-1,1]){box(0,dir*l*.487,w*.78,.10,.9,glass,2.14);box(0,dir*l*.51,.6,.35,.30,'#444e50',.60);for(const s of [-1,1])box(s*w*.33,dir*l*.49,.32,.06,.17,dir===1?'#fff5cd':'#bb403b',.96)}
  box(0,-2,w*.68,2.6,.24,'#8f9a9e',h+.03);if(variant==='middle'){for(const s of [-1,1]){box(s*.45,0,.16,2.1,.13,'#525e63',h+.08);quad([s*.45,h+.22,-.8],[s*.45,h+1.5,0],[s*.45,h+1.5,.1],[s*.45,h+.22,-.7],'#4c5659')}box(0,0,1.5,.15,.08,'#4c5659',h+1.48)}
 }else if(kind==='bus'){
  box(0,0,w,l-.15,h-.50,col,.37);box(0,0,w-.14,l-.4,.18,'#cad3d3',h-.12);for(const s of [-1,1]){for(let u=-l*.37;u<l*.41;u+=1.38)box(s*w*.502,u,.04,1.15,.88,glass,1.67);for(const u of [l*.32,-l*.18]){box(s*w*.508,u,.04,1.15,1.86,'#78929b',.72);box(s*w*.514,u,.03,.87,1.00,glass,1.54);box(s*w*.518,u,.03,.04,1.78,metal,.74)}for(const u of [-l*.32,l*.32])wheel(s*w*.45,u,.47,.29)}box(0,l*.499,w*.86,.05,1.04,glass,1.57);box(0,-l*.499,w*.70,.05,.80,glass,1.82);box(0,l*.502,w*.70,.03,.26,'#2d4149',2.76);box(0,-.8,w*.60,1.6,.18,'#a1adb0',h+.07);
 }else{
  const roof=h-.18,bodyH=kind==='van'?1.05:.60;
  box(0,0,w,l-.12,bodyH,col,.30);box(0,kind==='van'?-.27:-.12,w*.84,kind==='van'?l*.72:l*.49,roof-bodyH-.28,col,bodyH+.28);
  const winY=kind==='van'?h-.82:.93,winH=kind==='van'?.61:.33;for(const s of [-1,1]){box(s*w*.425,l*.075,.04,l*(kind==='van'?.20:.42),winH,glass,winY);box(s*w*.46,l*.17,.14,.24,.14,'#45545a',winY+.10);for(const u of [-l*.30,l*.30])wheel(s*w*.45,u,kind==='van'?.35:.31,.22)}
  box(0,l*(kind==='van'?.34:.24),w*.76,.055,winH,glass,winY);box(0,-l*.27,w*.70,.045,winH,glass,winY);
 }
 if(kind!=='train'){for(const s of [-1,1]){box(s*w*.33,l*.499,.31,.05,.15,'#fff0c8',.59);box(s*w*.35,-l*.499,.25,.05,.15,'#ae4140',.63)}box(0,l*.506,w*.39,.04,.12,'#27383f',.36);box(0,-l*.506,w*.35,.04,.13,'#c7cdca',.42)}
 const d=new Float32Array(data.splice(start));faces.splice(faceStart);return {key:'land/'+kind+'/'+col+'/'+variant,data:d};
}
const transportCache=new Map();
world();landside();nightFixtures();
const vs=`attribute vec3 aPos;attribute vec3 aColor;attribute vec2 aUV;
uniform vec2 center,viewport,yawCS,pitchCS,headingCS;
uniform vec3 origin,stretch;uniform vec2 rollCS;uniform float rise;
uniform float scale,dist,nearPlane,farPlane,perspective,isModel,shadow;
uniform vec2 shadowDir;
varying vec3 vColor;varying vec3 vWorld;varying float vModel;varying vec2 vUV;varying vec3 vLocal;
void main(){
 vec3 p=aPos;
 if(isModel>.5){vec3 a=aPos*stretch;a.y+=aPos.z*rise;a.xy=vec2(a.x*rollCS.x-a.y*rollCS.y,a.x*rollCS.y+a.y*rollCS.x);p=origin+vec3(a.x*headingCS.x+a.z*headingCS.y,a.y,a.x*headingCS.y-a.z*headingCS.x);}
 if(shadow>.5){p.xz+=p.y*shadowDir;p.y=.40;}
 vWorld=p;vColor=aColor;vModel=isModel;vUV=aUV;vLocal=aPos;
 vec2 d=p.xz-center;float x=d.x*yawCS.x-d.y*yawCS.y,z=d.x*yawCS.y+d.y*yawCS.x;
 float sy=z*pitchCS.x-p.y*pitchCS.y,dep=p.y*pitchCS.x+z*pitchCS.y;
 float eye=dist-dep;float w=perspective>.5?eye/dist:1.0;
 float depth=perspective>.5?((farPlane+nearPlane)/(farPlane-nearPlane)*eye-2.0*farPlane*nearPlane/(farPlane-nearPlane))/dist:-dep/max(2500.0,viewport.y/scale*2.0+500.0);
 gl_Position=vec4(x*scale*2.0/viewport.x,-sy*scale*2.0/viewport.y,depth,w);
}`;
const fs=`precision highp float;varying vec3 vColor;varying vec3 vWorld;varying float vModel;varying vec2 vUV;varying vec3 vLocal;uniform vec4 hatchBounds,hatchBounds2;uniform vec2 hatchY,hatchY2;uniform float cutEnabled,cutEnabled2;uniform sampler2D livery;uniform float textured;uniform float scale,shadow;uniform float shadowAlpha;uniform float daylight,emissive,detailQuality;float hash(vec2 p){return fract(sin(dot(mod(p,1024.0),vec2(12.9898,78.233)))*4375.8545);}void main(){if(shadow>.5){gl_FragColor=vec4(.10,.14,.12,shadowAlpha);return;}if(cutEnabled>.5&&vModel>.5&&vLocal.x>hatchBounds.x&&vLocal.x<hatchBounds.y&&abs(vLocal.z-hatchBounds.z)<hatchBounds.w&&vLocal.y>hatchY.x&&vLocal.y<hatchY.y)discard;if(cutEnabled2>.5&&vModel>.5&&vLocal.x>hatchBounds2.x&&vLocal.x<hatchBounds2.y&&abs(vLocal.z-hatchBounds2.z)<hatchBounds2.w&&vLocal.y>hatchY2.x&&vLocal.y<hatchY2.y)discard;vec2 p=vWorld.xz;float grain=0.0;if(detailQuality>.5){float fine=hash(floor(p*1.6))-.5;float coarse=hash(floor(p/7.0))-.5;float grass=step(vColor.r+.025,vColor.g)*step(vColor.b+.04,vColor.g)*step(vWorld.y,.1);vec2 cell=floor(p/56.0),fr=fract(p/56.0);fr=fr*fr*(3.0-2.0*fr);float n=mix(mix(hash(cell),hash(cell+vec2(1,0)),fr.x),mix(hash(cell+vec2(0,1)),hash(cell+vec2(1,1)),fr.x),fr.y);float mottled=(n-.5)*.26+(hash(floor(p/3.5))-.5)*.065;grain=(fine*.07+coarse*.046+grass*mottled)*smoothstep(.06,.65,scale)*(1.0-vModel);}else if(detailQuality>.1){grain=(hash(floor(p/5.0))-.5)*.045*smoothstep(.06,.65,scale)*(1.0-vModel);}
 vec3 paint=textured>.5?texture2D(livery,vUV).rgb:vec3(1.0);
 if(emissive>.5){gl_FragColor=vec4(vColor,1.0);return;}
 if(daylight>.999){gl_FragColor=vec4(clamp(vColor*paint*(1.0+grain),0.0,1.0),1.0);return;}
 float ax=abs(p.x),az=abs(p.y),row=abs(az-390.0);
 float edge=(1.0-smoothstep(1790.0,1960.0,ax))*smoothstep(230.0,365.0,ax);
 float dx=abs(mod(p.x+1795.0-48.0+65.0,130.0)-65.0);
 if(p.x>0.0)dx=abs(mod(p.x-365.0-48.0+65.0,130.0)-65.0);
 float dx2=130.0-dx;float spread=clamp(.79*exp(-(dx*dx)/(70.0*70.0))+.79*exp(-(dx2*dx2)/(70.0*70.0)),0.0,1.0);
 float beam=smoothstep(25.0,72.0,row)*(1.0-smoothstep(135.0,240.0,row));
 float terminal=edge*spread*beam*(1.0-.12*clamp(vWorld.y/25.0,0.0,1.0));
 float remote=smoothstep(2300.0,2440.0,ax)*(1.0-smoothstep(2870.0,3030.0,ax))*exp(-((az-145.0)*(az-145.0))/(86.0*86.0))*.78;
 float cargo=smoothstep(2300.0,2440.0,ax)*(1.0-smoothstep(2870.0,3030.0,ax))*exp(-((az-790.0)*(az-790.0))/(96.0*96.0))*.82;
 float lit=clamp(terminal+remote+cargo,0.0,1.0);
 float landside=smoothstep(3100.0,3310.0,p.x)*(1.0-smoothstep(4750.0,5300.0,p.x))*(1.0-smoothstep(800.0,1200.0,abs(p.y)));lit=max(lit,landside*.65);vec3 night=vec3(.23,.27,.33)+lit*vec3(.72,.72,.67);
 vec3 illum=mix(night,vec3(1.0),daylight);
 vec3 result=vColor*paint*(1.0+grain)*illum;
 result+=(textured>.5?1.0:0.0)*lit*(1.0-daylight)*.025*paint;
 gl_FragColor=vec4(clamp(result,0.0,1.0),1.0);}`;
class AirportRenderer{
 constructor(canvas){this.canvas=canvas;const gl=this.gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL unavailable');this.mode='WebGL · depth-tested 3D';this.gpu=true;const shader=(type,source)=>{let sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh};const p=this.program=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,vs));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);this.aPos=gl.getAttribLocation(p,'aPos');this.aColor=gl.getAttribLocation(p,'aColor');this.aUV=gl.getAttribLocation(p,'aUV');gl.enableVertexAttribArray(this.aPos);gl.enableVertexAttribArray(this.aColor);this.buffers=new Map();this.textures=new Map();this.white=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.white);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);this.static=this.upload(new Float32Array(data));this.nightLights=this.upload(new Float32Array(emissiveData));this.uniform={};for(const k of ['center','viewport','scale','yawCS','pitchCS','headingCS','origin','stretch','dist','nearPlane','farPlane','perspective','isModel','shadow','shadowDir','shadowAlpha','textured','livery','rise','rollCS','cutEnabled','hatchBounds','hatchY','cutEnabled2','hatchBounds2','hatchY2','daylight','emissive','detailQuality'])this.uniform[k]=gl.getUniformLocation(p,k);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);this.drawn={aircraft:0,vehicles:0,bridges:0,imported:0,branded:0,docked:0,openHatches:0,connectedStairs:0,connectedBelts:0,fuelHoses:0,gpuCables:0,groundActors:0,aircraftLights:0};}
 upload(data,stride=6){const gl=this.gl,buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return {buffer,count:data.length/stride,stride}}
 bind(b){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);const bytes=b.stride*4;gl.vertexAttribPointer(this.aPos,3,gl.FLOAT,false,bytes,0);gl.vertexAttribPointer(this.aColor,3,gl.FLOAT,false,bytes,12);if(b.stride===8){gl.enableVertexAttribArray(this.aUV);gl.vertexAttribPointer(this.aUV,2,gl.FLOAT,false,bytes,24)}else{gl.disableVertexAttribArray(this.aUV);gl.vertexAttrib2f(this.aUV,0,0)}}
 buffer(m){if(!this.buffers.has(m.key))this.buffers.set(m.key,this.upload(m.data,m.stride||6));return this.buffers.get(m.key)}
 texture(m){const gl=this.gl,key=m.textureKey;if(this.textures.has(key)){const t=this.textures.get(key);this.textures.delete(key);this.textures.set(key,t);return t}
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m.texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const pot=n=>n>0&&(n&(n-1))===0,w=m.texture.naturalWidth||m.texture.width,h=m.texture.naturalHeight||m.texture.height;if(pot(w)&&pot(h)){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);this.textures.set(key,tex);
 if(this.textures.size>40){const k=this.textures.keys().next().value;gl.deleteTexture(this.textures.get(k));this.textures.delete(k)}return tex}
 instance(m,x,z,y,heading,len=1){if(m.parts){for(const p of m.parts)this.instance(p,x,z,y,heading,len);return}const opt=typeof len==='number'?{length:len}:len;const gl=this.gl,u=this.uniform,b=this.buffer(m),a=heading*Math.PI/180;this.bind(b);gl.uniform1f(u.textured,m.texture?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.texture?this.texture(m):this.white);gl.uniform1i(u.livery,0);gl.uniform3f(u.origin,x,y,z);gl.uniform2f(u.headingCS,Math.cos(a),Math.sin(a));gl.uniform3f(u.stretch,opt.width||1,opt.height||1,opt.length||1);gl.uniform1f(u.rise,opt.rise||0);gl.uniform2f(u.rollCS,Math.cos(opt.roll||0),Math.sin(opt.roll||0));gl.drawArrays(gl.TRIANGLES,0,b.count)}
 render(c,w,h,dpr,t=0,light={daylight:1,dark:0,shadowX:0,shadowZ:0}){
  const gl=this.gl,u=this.uniform,C=root.AIRPORT_CAMERA,q=C.optics(c,w,h),M=root.AIRPORT_MESHES,G=root.AIRPORT_GROUND,O=root.AIRPORT_OPS,GV=root.AIRPORT_GROUND_VIEW;
  gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.clearColor((q.perspective?.58:.32)*(.25+.75*light.daylight),(q.perspective?.69:.39)*(.30+.70*light.daylight),(q.perspective?.76:.29)*(.39+.61*light.daylight),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(u.center,c.x,c.z);gl.uniform2f(u.viewport,w,h);gl.uniform1f(u.scale,c.scale);gl.uniform2f(u.yawCS,q.cy,q.sy);gl.uniform2f(u.pitchCS,q.co,q.si);gl.uniform1f(u.dist,q.D);gl.uniform1f(u.nearPlane,q.near);gl.uniform1f(u.farPlane,q.far);gl.uniform1f(u.perspective,q.perspective?1:0);gl.uniform1f(u.isModel,0);gl.uniform1f(u.daylight,light.daylight);gl.uniform1f(u.detailQuality,c.quality==='performance'?0:c.quality==='balanced'?.35:1);gl.uniform1f(u.emissive,0);gl.uniform1f(u.cutEnabled,0);gl.uniform1f(u.cutEnabled2,0);gl.uniform1f(u.shadow,0);gl.uniform1f(u.textured,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.white);gl.uniform1i(u.livery,0);
  this.bind(this.static);gl.drawArrays(gl.TRIANGLES,0,this.static.count);if(light.dark>.12){gl.uniform1f(u.emissive,1);this.bind(this.nightLights);gl.drawArrays(gl.TRIANGLES,0,this.nightLights.count);gl.uniform1f(u.emissive,0);}this.drawn={aircraft:0,vehicles:0,bridges:0,imported:0,branded:0,docked:0,openHatches:0,connectedStairs:0,connectedBelts:0,fuelHoses:0,gpuCables:0,groundActors:0,aircraftLights:0};
  this.drawn.dualDocked=0;this.drawn.connectedCatering=0;this.drawn.mainDeckHatches=0;this.drawn.uldTransfers=0;this.drawn.landsideVehicles=0;this.drawn.landsideTrains=0;this.drawn.landsideBuses=0;if(root.AIRPORT_LANDSIDE){gl.uniform1f(u.isModel,1);for(const v of root.AIRPORT_LANDSIDE.active(t)){if(v.hidden)continue;const pos=C.project(c,w,h,v.x,v.z,0);if(pos[0]<-70||pos[0]>w+70||pos[1]<-70||pos[1]>h+70)continue;const variant=(c.scale<.23||c.quality==='performance'&&c.scale<1.6||c.quality==='balanced'&&c.scale<.8)?'simple':v.kind==='train'&&['1','2'].includes(v.id.split('-').at(-1))?'middle':'',key=v.kind+'/'+v.color+'/'+variant;if(!transportCache.has(key))transportCache.set(key,transportMesh(v.kind,v.color,variant));this.instance(transportCache.get(key),v.x,v.z,v.kind==='train'?.22:.13,v.heading);this.drawn.landsideVehicles++;if(v.kind==='train')this.drawn.landsideTrains++;if(v.kind==='bus')this.drawn.landsideBuses++; }gl.uniform1f(u.isModel,0);}
  if(!c.gpuModels||!M)return;
  const seen=(x,z,y=0,margin=150)=>{const a=C.project(c,w,h,x,z,y);return a[0]>-margin&&a[0]<w+margin&&a[1]>-margin&&a[1]<h+margin};
  const aa=O.active(t).filter(p=>seen(p.x,p.z,p.y,240)).map(p=>{const size=O.types[p.f.type][0]*c.scale,imported=(c.quality==='performance'?size>=125:c.quality==='balanced'?size>=48:true)?root.AIRPORT_AUTHENTIC?.model(p.f.type,p.f.code,p.y<105):null;return {p,imported,m:imported||M.aircraft(p.f.type,p.f.code,p.y<105,['Approach','Landing','Entering runway','Take-off'].includes(p.state))}});
  const gv=GV.visible?G.vehicles(t):[],vv=GV.visible?(c.scale>.85?gv.concat(G.staged(gv)):gv).filter(v=>seen(v.x,v.z,0,45)).map(p=>({p,m:M.vehicle(p.role,p.stage==='Working'||p.stage==='Passenger transfer')})):[];
  gl.uniform1f(u.isModel,1);
  // One translucent footprint per object; no per-triangle accumulation in the depth buffer.
  if(light.daylight>.15&&c.quality!=='performance'&&c.scale>(c.quality==='balanced'?.9:.35)){gl.enable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.uniform1f(u.shadow,1);gl.uniform2f(u.shadowDir,Math.max(-3,Math.min(3,light.shadowX)),Math.max(-3,Math.min(3,light.shadowZ)));gl.uniform1f(u.shadowAlpha,.045*light.daylight);for(const {p,m} of aa)this.instance(m,p.x,p.z,p.y,p.heading);gl.uniform1f(u.shadow,0);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);}
  const noseRise=p=>p.state==='Climb'?Math.tan(.115*Math.min(1,p.y/35)):p.state==='Approach'?Math.tan(.055*Math.min(1,p.y/30)):0;
  const D=root.AIRPORT_DOCKING,stands=new Map(G.activeStands(t).map(e=>[e.p.f.gate,e])),byFlight=new Map(aa.map(e=>[e.p.f.id,e]));
  for(const e of aa){if(e.p.state==='At gate'){e.door=D.profile(e.p.f.type,e.m,...O.types[e.p.f.type]);e.status=stands.get(e.p.f.gate)?.status}}
  const segment=(name,a,b,width=1)=>{const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(Math.hypot(l,b.y-a.y)<.025)return;this.instance(M.detail(name),a.x,a.z,a.y,Math.atan2(dx,-dz)*180/Math.PI,{length:Math.max(.018,l),rise:b.y-a.y,width})};
  if(GV.visible)for(const s of W.stands){if(s.kind!=='contact'||!seen(s.x,s.z,0,120))continue;const e=stands.get(s.id),entry=e&&byFlight.get(e.p.f.id),progress=e?.status.bridge||0;
   for(let index=0;index<(s.bridges||1);index++){const door=index?entry?.door?.left2:entry?.door?.left,q=door?progress:0,b=D.bridge(s,e?.p,door,q,index);
   this.instance(M.detail('rotunda'),b.a.x,b.a.z,b.a.y,0);this.instance(M.detail('column'),b.a.x,b.a.z,0,0,{height:b.a.y});segment('tunnelOuter',b.a,b.elbow);segment('tunnelInner',b.elbow,b.center);this.instance(M.detail('column'),b.elbow.x,b.elbow.z,.8,0,{height:Math.max(.5,b.elbow.y-.8)});this.instance(M.detail('bogie'),b.elbow.x,b.elbow.z,0,b.heading);this.instance(M.detail('cabin'),b.center.x,b.center.z,b.center.y,b.heading);this.drawn.bridges+=2;if(q>.99&&door){this.drawn.docked++;if(index===1)this.drawn.dualDocked++}}
  }
  for(const e of aa){const {p,m,imported,door,status}=e;
   const openings=GV.visible&&door&&status?[[door.cargo,status.cargoAft,'aft'],[door.cargoForward,status.cargoForward,'forward'],[door.cargoMain,status.cargoMain,'main']].filter(([h,q])=>h&&q>.08).slice(0,2):[];
   for(const [index,[h,q]] of openings.entries()){const sign=Math.sign(h.x),lo=h.radius*.40,hi=h.radius*1.38,enabled=index?u.cutEnabled2:u.cutEnabled,bounds=index?u.hatchBounds2:u.hatchBounds,ys=index?u.hatchY2:u.hatchY;gl.uniform1f(enabled,1);gl.uniform4f(bounds,sign<0?-hi:lo,sign<0?-lo:hi,h.u,h.w/2);gl.uniform2f(ys,h.y,h.y+h.h)}
   this.instance(m,p.x,p.z,p.y,p.heading,{rise:noseRise(p)});gl.uniform1f(u.cutEnabled,0);gl.uniform1f(u.cutEnabled2,0);
   for(const [h,q,kind] of openings){const sign=Math.sign(h.x),a=D.world(p,h.x*.86,h.u,h.y),b=D.world(p,h.x+sign*.035,h.u,h.y+h.h),heading=p.heading+(sign<0?180:0);this.instance(M.detail('hold'),a.x,a.z,a.y,heading,{height:h.h,length:h.w});this.instance(M.detail('hatch'),b.x,b.z,b.y,heading,{height:h.h,length:h.w,roll:q*1.78});this.drawn.openHatches++;if(kind==='main')this.drawn.mainDeckHatches++}
   this.drawn.aircraft++;if(imported){this.drawn.imported++;if(imported.authentic)this.drawn.branded++}
  }
  if(c.scale>.25)for(const {p,m} of aa){if(p.state==='At gate')continue;gl.uniform1f(u.emissive,1);for(const nav of root.AIRPORT_VISUAL.navPoints(m)){if(nav.name==='navBeacon'&&t%1.1>.18)continue;const pos=D.world(p,nav.p[0],nav.p[2],nav.p[1]+.015+nav.p[2]*noseRise(p));this.instance(M.detail(nav.name),pos.x,pos.z,pos.y,p.heading);this.drawn.aircraftLights++}gl.uniform1f(u.emissive,0);}
  if(GV.visible&&c.scale>(c.quality==='performance'?.85:c.quality==='balanced'?.48:.32))for(const entry of stands.values()){if(!seen(entry.p.x,entry.p.z,0,130))continue;for(const actor of GV.actors(entry,t,gv)){this.instance(M.detail(actor.name),actor.x,actor.z,actor.y,actor.heading);this.drawn.groundActors++}}
  for(const {p,m} of vv){const a=byFlight.get(p.flight),door=a?.door,working=p.stage==='Working',stair=working&&p.role==='stairs'&&door,handling=p.role==='belt'||p.role==='loader',port=door&&(p.port==='main'?door.cargoMain:p.port==='forward'?door.cargoForward:door.cargo),containerised=handling&&a&&O.types[a.p.f.type][1]>40,catering=working&&p.role==='catering'&&door;
   const visualRole=containerised?'loader':p.role==='bags'&&a?.p.f.freight?'cargoDolly':p.role;
   const lift=p.lift??1,deckHeight=working&&port&&handling?1.04+(port.y-1.04)*lift:2.85,catHeight=catering ? .88+(door.catering.y-.88)*lift:2.85;
   const model=stair?M.vehicle('stairs',true,door.right.y):catering?M.vehicle('catering',true,catHeight):handling&&working&&port?M.vehicle(visualRole,true,deckHeight):visualRole!==p.role?M.vehicle(visualRole,working):m;
   this.instance(model,p.x,p.z,0,p.heading);this.drawn.vehicles++;
   if(!working||!a||!door||c.scale<.4)continue;
   if(stair){const from=D.endOfVehicle(p,G.kinds.stairs.l*.45,door.right.y),to=D.world(a.p,door.right.x+.04,door.right.u,door.right.y);segment('stairLanding',from,to);this.drawn.connectedStairs++}
   if(catering&&lift>.97){const h=door.catering,from=D.endOfVehicle(p,G.kinds.catering.l*.44,h.y),to=D.world(a.p,h.x-.04,h.u,h.y),panel=D.world(a.p,h.x-.045,h.u,h.y);segment('stairLanding',from,to,.75);this.instance(M.detail('hold'),panel.x,panel.z,panel.y,a.p.heading+180,{height:h.h,length:h.w});this.drawn.connectedCatering++;}
   const open= p.port==='main'?a.status?.cargoMain:p.port==='forward'?a.status?.cargoForward:a.status?.cargoAft;
   if(handling&&port&&open>.75&&lift>.97){const from=D.endOfVehicle(p,G.kinds[visualRole].l*.42,port.y),to=D.world(a.p,port.x+Math.sign(port.x)*.04,port.u,port.y);segment('beltRamp',from,to,containerised?2.15:1);this.drawn.connectedBelts++;
    const inbound=p.action.toLowerCase().includes('unloading'),count=containerised?1:3;for(let i=0;i<count;i++){const f=((t*(containerised?.075:.19)+i/count)%1+1)%1,b=D.mix(from,to,inbound?1-f:f);this.instance(M.detail(containerised?'uld':'bag'),b.x,b.z,b.y+.08,p.heading,containerised&&p.port==='main'?{width:1.55,height:1.45,length:1.4}:1);if(containerised)this.drawn.uldTransfers++}
   }
   if(p.role==='fuel'||p.role==='gpu'){
    const port=door[p.role],route=D.serviceRoute(a.p,p,port,p.role,G.kinds[p.role].l),name=p.role==='gpu'?'powerCable':'hose';
    for(let i=1;i<route.length;i++)segment(name,route[i-1],route[i]);
    const end=route.at(-1);this.instance(M.detail(p.role==='gpu'?'powerPlug':'fuelCoupling'),end.x,end.z,end.y,a.p.heading);
    this.drawn[p.role==='gpu'?'gpuCables':'fuelHoses']++
   }
  }
 }
}
// Portable fallback: project the same 3D mesh onto a canvas, drawing ground first
// and elevated geometry back-to-front. WebGL remains the preferred renderer.
class CanvasAirportRenderer {
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');if(!this.ctx)throw Error('Canvas unavailable');this.mode='Canvas 3D projection';this.ground=[];this.elevated=[];for(const f of faces){const pts=f.pts,rgb=typeof f.col==='string'?color(f.col):f.col;const col=`rgb(${rgb.map(v=>Math.round(v*255)).join(',')})`;const y=pts.reduce((a,p)=>a+p[1],0)/pts.length,z=pts.reduce((a,p)=>a+p[2],0)/pts.length;(pts.every(p=>p[1]<.5)?this.ground:this.elevated).push({pts,col,y,z});}this.ground.sort((a,b)=>a.y-b.y);}
 render(c,w,h,dpr){const ctx=this.ctx,co=Math.cos(c.angle),si=Math.sin(c.angle),scale=c.scale;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#52634a';ctx.fillRect(0,0,w,h);const C=root.AIRPORT_CAMERA,proj=p=>C.project(c,w,h,p[0],p[2],p[1]);const paint=t=>{const ps=t.pts.map(proj),xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]);if(Math.max(...xs)<0||Math.min(...xs)>w||Math.max(...ys)<0||Math.min(...ys)>h)return;ctx.beginPath();ctx.moveTo(...ps[0]);for(const p of ps.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fillStyle=t.col;ctx.fill();};for(const t of this.ground)paint(t);this.elevated.sort((a,b)=>C.depth(c,a.pts.reduce((n,p)=>n+p[0],0)/a.pts.length,a.z,a.y)-C.depth(c,b.pts.reduce((n,p)=>n+p[0],0)/b.pts.length,b.z,b.y));for(const t of this.elevated)paint(t);}
}
root.AirportRenderer=AirportRenderer;root.CanvasAirportRenderer=CanvasAirportRenderer;
})(globalThis);
