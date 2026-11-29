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
function profile(type,mesh,L){const key=type+'/'+(mesh.parts?'imported':'fallback');if(cache.has(key))return cache.get(key);const [sill,lower,body]=specs[type],r=body/2;
 // Imported variants can be a different length from the old scheduling dimensions.
 let min=Infinity,max=-Infinity;for(const part of pieces(mesh)){if(part.gear)continue;const d=part.data,k=part.stride||6;for(let i=0;i<d.length;i+=k){min=Math.min(min,d[i+2]);max=Math.max(max,d[i+2])}}
 const length=Number.isFinite(max-min)&&max-min>L*.65&&max-min<L*1.35?max-min:L,mid=Number.isFinite(max+min)?(max+min)/2:0;
 const door=(side,u,y,w,h)=>{let x=surface(mesh,u,y+h*.52,side,r);if(x===null)x=r*.91;return {x:side*x,u,y,w,h,side,radius:r}};
 const cargoWide=type.endsWith('F')?body*.49:body*.37, cargoHeight=type.endsWith('F')?1.7:Math.max(.92,body*.27);
 const result={left:door(-1,mid+length*.31,sill,1.02,1.9),right:door(1,mid+length*.31,sill,1.02,1.9),cargo:door(1,mid-length*.25,lower,cargoWide,cargoHeight),length};
 cache.set(key,result);return result
}
function bridge(s,p,d,q){const nose=Math.sign(s.z-s.taxiZ)||1,a=point(s.x+nose*13,s.pierZ+s.side*47,5.0),rest=point(s.x+nose*25,s.pierZ+s.side*67,5.0);
 const door=p&&d?world(p,d.x,d.u,d.y):rest,outer=p&&d?world(p,d.x-1.6,d.u,d.y):rest,center=mix(rest,outer,q);
 // End cabin faces the left fuselage door; the padded front is 1.6 m from its centre.
 const heading=nose>0?270:90,elbow=mix(a,center,.60);elbow.x+=nose*5*q;elbow.y=mix(a,center,.60).y;
 return {a,elbow,center,door,heading}
}
function endOfVehicle(v,length,height){return world(v,0,length,height)}
return {specs,profile,surface,world,mix,point,bridge,endOfVehicle,cache};
});
