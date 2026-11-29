/* Shared camera math, metres, north-up at yaw 0. */
(function(root,factory){if(typeof module!=='undefined')module.exports=factory();else root.AIRPORT_CAMERA=factory()})(globalThis,function(){
const MAX_PITCH=82*Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function optics(c,w,h){const pitch=c.angle||0,yaw=c.yaw||0,D=Math.max(2,h/(2*Math.tan(24*Math.PI/180)*c.scale)),perspective=!!c.perspective&&pitch>.001;return {co:Math.cos(pitch),si:Math.sin(pitch),cy:Math.cos(yaw),sy:Math.sin(yaw),D,perspective,near:Math.max(.4,D*.006),far:D+30000}}
function project(c,w,h,x,z,y=0){const q=optics(c,w,h),dx=x-c.x,dz=z-c.z,X=dx*q.cy-dz*q.sy,Z=dx*q.sy+dz*q.cy,Y=Z*q.co-y*q.si,depth=y*q.co+Z*q.si,eye=q.D-depth;if(q.perspective&&eye<q.near)return [1e9,1e9];const k=q.perspective?q.D/eye:1;return [w/2+X*c.scale*k,h/2+Y*c.scale*k]}
function inverse(c,w,h,x,y){const q=optics(c,w,h),X=(x-w/2)/c.scale,Y=(y-h/2)/c.scale,den=q.co+(q.perspective?Y*q.si/q.D:0);if(den<.002)return [c.x,c.z];const Z=Y/den,k=q.perspective?1-Z*q.si/q.D:1;return [c.x+X*k*q.cy+Z*q.sy,c.z-X*k*q.sy+Z*q.cy]}
function depth(c,x,z,y=0){const a=c.angle||0,b=c.yaw||0;return y*Math.cos(a)+((x-c.x)*Math.sin(b)+(z-c.z)*Math.cos(b))*Math.sin(a)}
function local(project,p,x,u,h=0){const a=p.heading*Math.PI/180,s=Math.sin(a),c=Math.cos(a);return project(p.x+x*c+u*s,p.z+x*s-u*c,(p.y||0)+h)}
return {MAX_PITCH,wrap,clamp,optics,project,inverse,depth,local};
});
