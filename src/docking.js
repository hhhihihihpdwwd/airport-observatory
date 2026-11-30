/* Ground equipment attachments: metre-scale docking using sampled fuselage surface.
   Door stations/heights are representative engineering estimates per family,
   not manufacturer door-coordinate drawings. */
(function(root,factory){if(typeof module!=='undefined')module.exports=factory();else root.AIRPORT_DOCKING=factory()})(globalThis,function(){
'use strict';
const specs={A319:[3.3,1.35,3.95],A320:[3.3,1.35,3.95],A321:[3.3,1.35,3.95],A220:[2.9,1.25,3.5],B737:[2.65,1.15,3.76],E190:[2.65,1.15,3],E195:[2.65,1.15,3],CRJ900:[1.95,.95,2.7],Q400:[1.5,.9,2.7],A330:[4.55,2.05,5.64],A350:[4.65,2.2,5.96],B747:[4.85,2.3,6.5],B787:[4.5,2.1,5.77],B777:[4.65,2.1,6.19],A380:[5.05,2.3,7.14],B777F:[4.65,2.1,6.19],B767F:[4.15,1.85,5.03],B747F:[4.85,2.3,6.5]};
const cache=new Map(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const point=(x,z,y=0)=>({x,z,y}),mix=(a,b,q)=>point(a.x+(b.x-a.x)*q,a.z+(b.z-a.z)*q,a.y+(b.y-a.y)*q);
function world(p,x,u,y=0){const a=p.heading*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return point(p.x+x*c+u*s,p.z+x*s-u*c,(p.y||0)+y)}
function pieces(m){return m.parts||[m]}
function surface(mesh,u,h,side,radius){let best=-Infinity;
 for(const part of pieces(mesh)){if(part.gear)continue;const d=part.data,k=part.stride||6;for(let i=0;i<d.length;i+=k*3){
  const a=i,b=i+k,c=i+2*k,y0=d[a+1],z0=d[a+2],dy1=d[b+1]-y0,dz1=d[b+2]-z0,dy2=d[c+1]-y0,dz2=d[c+2]-z0,det=dy1*dz2-dy2*dz1;if(Math.abs(det)<1e-8)continue;
  const v=((h-y0)*dz2-(u-z0)*dy2)/det,w=(dy1*(u-z0)-dz1*(h-y0))/det;if(v<-.00001||w<-.00001||v+w>1.00001)continue;
  const x=side*(d[a]+v*(d[b]-d[a])+w*(d[c]-d[a]));if(x>radius*.35&&x<radius*1.35)best=Math.max(best,x)
 }}return Number.isFinite(best)?best:null}
// Fit lower hold opening to the real sidewall, not the belly.
function cargoProfile(mesh,u,sill,lower,r,w,h){
 let best=null;const target=Math.max(lower+h/2,sill-.28);
 for(let y=Math.max(.85,lower);y<=sill+2.5;y+=.15){
  const center=surface(mesh,u,y+h*.5,1,r),edge=[surface(mesh,u-w*.43,y+.08,1,r),surface(mesh,u+w*.43,y+.08,1,r),surface(mesh,u-w*.43,y+h-.08,1,r),surface(mesh,u+w*.43,y+h-.08,1,r)];
  if(center===null||edge.some(x=>x===null||x<r*.57)||center<r*.76)continue;
  const score=Math.abs(y+h/2-target)+Math.abs(center-r)*.18;
  if(!best||score<best.score)best={x:Math.max(center,...edge),u,y,w,h,side:1,radius:r,score,fitted:true};
 }
 if(best)return best;
 const y=Math.max(lower,sill-h*.72),x=surface(mesh,u,y+h*.5,1,r);
 return {x:x??r*.95,u,y,w,h,side:1,radius:r,fitted:x!==null};
}
// Vertical triangle intersection for the lower wing surface.
function underside(mesh,x,u){let best=Infinity;for(const part of pieces(mesh)){if(part.gear)continue;const d=part.data,k=part.stride||6;for(let i=0;i<d.length;i+=k*3){
 const a=i,b=i+k,c=i+2*k,dx1=d[b]-d[a],dz1=d[b+2]-d[a+2],dx2=d[c]-d[a],dz2=d[c+2]-d[a+2],det=dx1*dz2-dx2*dz1;if(Math.abs(det)<1e-8)continue;
 const v=((x-d[a])*dz2-(u-d[a+2])*dx2)/det,w=(dx1*(u-d[a+2])-dz1*(x-d[a]))/det;if(v<0||w<0||v+w>1)continue;
 const y=d[a+1]+v*(d[b+1]-d[a+1])+w*(d[c+1]-d[a+1]);if(y>.65&&y<best)best=y;
 }}return Number.isFinite(best)?best:null}
function fuelProfile(mesh,L,S,r,sill){let best=null;for(const x of [-Math.max(r+1.5,S*.115),-Math.max(r+1.8,S*.15),-S*.20,-S*.25])for(const u of [L*.035,0,-L*.04,L*.09,-L*.10]){const y=underside(mesh,x,u);if(y===null||y<1.0||y>sill+4)continue;const score=y-.12*Math.abs(x)-.025*Math.abs(u);if(!best||score>best.score)best={x,u,y,fitted:true,score}}if(best)return best;return {x:-Math.max(r+1.5,S*.21),u:0,y:sill*.76,fitted:false}}
function gpuProfile(mesh,L,r,sill){for(const u of [L*.30,L*.25,L*.35])for(const y of [sill*.65,sill*.77,sill*.9,sill+0.5,sill+1.0,sill+1.5]){const x=surface(mesh,u,y,-1,r);if(x!==null&&x>r*.53)return {x:-x,u,y,fitted:true}}return {x:-r*.85,u:L*.30,y:sill*.78,fitted:false}}
function local(p,v){const a=p.heading*Math.PI/180,c=Math.cos(a),s=Math.sin(a),dx=v.x-p.x,dz=v.z-p.z;return {x:dx*c+dz*s,u:dx*s-dz*c,y:v.y-(p.y||0)}}
function serviceRoute(p,vehicle,port,kind,len){
 const start=world(vehicle,0,-len*.34,kind==='gpu'?.85:1.04),a=local(p,start),ground=.46;
 const side=Math.sign(port.x)||-1,clear=kind==='gpu'?port.x+side*.65:port.x;
 // Both services stay on the same side of the aircraft. GPU approaches the
 // sidewall horizontally from outside; fuel approaches the wing from below.
 const outside=side*Math.max(Math.abs(a.x),Math.abs(clear)+1);
 const points=[start,world(p,a.x,a.u,ground),world(p,outside,a.u,ground),world(p,outside,port.u,ground),world(p,clear,port.u,ground)];
 if(kind==='gpu')points.push(world(p,clear,port.u,port.y));
 points.push(world(p,port.x,port.u,port.y));
 return points.filter((v,i)=>!i||Math.hypot(v.x-points[i-1].x,v.z-points[i-1].z,v.y-points[i-1].y)>.025)
}
function profile(type,mesh,L,S){const key=type+'/'+(mesh.parts?'imported':'fallback');if(cache.has(key))return cache.get(key);const [sill,lower,body]=specs[type],r=body/2;
 // Imported variants can be a different length from the old scheduling dimensions.
 let min=Infinity,max=-Infinity;for(const part of pieces(mesh)){if(part.gear)continue;const d=part.data,k=part.stride||6;for(let i=0;i<d.length;i+=k){min=Math.min(min,d[i+2]);max=Math.max(max,d[i+2])}}
 const length=Number.isFinite(max-min)&&max-min>L*.65&&max-min<L*1.35?max-min:L,mid=Number.isFinite(max+min)?(max+min)/2:0;
 const door=(side,u,y,w,h)=>{let x=surface(mesh,u,y+h*.52,side,r);if(x===null)x=r*.91;return {x:side*x,u,y,w,h,side,radius:r}};
 const cargoWide=type.endsWith('F')?body*.49:body*.37, cargoHeight=type.endsWith('F')?1.7:Math.max(.92,body*.27);
 let span=S; if(!span){let maxX=0;for(const part of pieces(mesh)){const d=part.data,k=part.stride||6;for(let i=0;i<d.length;i+=k)maxX=Math.max(maxX,Math.abs(d[i]))}span=maxX*2||L}
 const wide=span>40,main=type.endsWith('F')?door(-1,mid+length*(type==='B767F'?.22:-.32),sill,3.4,2.85):null;
 const result={left:door(-1,mid+length*.31,sill,1.02,1.9),left2:wide&&!main?door(-1,mid+length*.12,sill,1.06,1.95):null,right:door(1,mid+length*.31,sill,1.02,1.9),catering:door(-1,mid-length*.38,sill,1.02,1.9),cargoMain:main,cargoForward:cargoProfile(mesh,mid+length*.23,sill,lower,r,cargoWide,cargoHeight),cargo:cargoProfile(mesh,mid-length*.25,sill,lower,r,cargoWide,cargoHeight),gpu:gpuProfile(mesh,length,r,sill),fuel:fuelProfile(mesh,length,span,r,sill),length};
 cache.set(key,result);return result
}
function bridge(s,p,d,q,index=0){const nose=Math.sign(s.z-s.taxiZ)||1,offset=index?37:13,a=point(s.x+nose*offset,s.pierZ+s.side*47,5.0),rest=point(s.x+nose*(offset+12),s.pierZ+s.side*(index?79:67),5.0);
 const door=p&&d?world(p,d.x,d.u,d.y):rest,outer=p&&d?world(p,d.x-1.6,d.u,d.y):rest,center=mix(rest,outer,q);
 // End cabin faces the left fuselage door; the padded front is 1.6 m from its centre.
 const heading=nose>0?270:90,elbow=mix(a,center,.60);elbow.x+=nose*5*q;elbow.y=mix(a,center,.60).y;
 return {a,elbow,center,door,heading}
}
function endOfVehicle(v,length,height){return world(v,0,length,height)}
return {specs,profile,surface,underside,world,local,serviceRoute,mix,point,bridge,endOfVehicle,cache};
});
