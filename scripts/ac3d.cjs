/* AC3D importer for licensed FlightGear AI exterior models.
 * Retains original UVs, per-face material, and hierarchical transforms.
 * Output: interleaved local [right, up, forward, r,g,b,u,v], metres.
 */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const identity=[1,0,0,0,1,0,0,0,1],apply=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2],m[3]*p[0]+m[4]*p[1]+m[5]*p[2],m[6]*p[0]+m[7]*p[1]+m[8]*p[2]];
const mul=(a,b)=>Array.from({length:9},(_,i)=>{const r=Math.floor(i/3)*3,c=i%3;return a[r]*b[c]+a[r+1]*b[c+3]+a[r+2]*b[c+6]});
const plus=(a,b)=>a.map((v,i)=>v+b[i]),quote=s=>s.match(/"([^"]*)"/)?.[1]||s.trim().split(/\s+/).slice(1).join(' ');
const nums=s=>s.trim().split(/\s+/).map(Number);
function parse(text){
 const rows=text.replace(/\r/g,'').split('\n'),materials=[],objects=[];let i=0;
 const next=()=>{while(i<rows.length){let s=rows[i++].trim();if(s)return s}return ''},peek=()=>{let k=i,s=next();i=k;return s};
 if(!/^AC3D/.test(next()))throw Error('Not AC3D');
 while(peek().startsWith('MATERIAL ')){const s=next(),m=s.match(/\brgb\s+([-\d.eE]+)\s+([-\d.eE]+)\s+([-\d.eE]+)/),t=s.match(/\btrans\s+([-\d.eE]+)/);materials.push({rgb:m?m.slice(1).map(Number):[1,1,1],trans:t?+t[1]:0})}
 function obj(parent={m:identity,pos:[0,0,0],gear:false,skip:false}){
  const first=next();if(!first.startsWith('OBJECT '))throw Error('Expected OBJECT, got '+first);
  let name='',tex='',rep=[1,1],off=[0,0],loc=[0,0,0],rot=identity,verts=[],faces=[],children=0;
  while(i<rows.length){const s=next(),a=s.split(/\s+/),k=a[0];if(!s)break;
   if(k==='name')name=quote(s);else if(k==='texture')tex=quote(s);else if(k==='texrep')rep=nums(a.slice(1).join(' '));else if(k==='texoff')off=nums(a.slice(1).join(' '));else if(k==='loc')loc=nums(a.slice(1).join(' '));else if(k==='rot')rot=nums(a.slice(1).join(' '));
   else if(k==='data'){let remaining=+a[1];while(remaining>0&&i<rows.length){remaining-=Buffer.byteLength(rows[i++])+1}}
   else if(k==='numvert'){for(let j=0;j<+a[1];j++)verts.push(nums(next()).slice(0,3))}
   else if(k==='numsurf'){for(let j=0;j<+a[1];j++){let st=next();if(!st.startsWith('SURF '))throw Error('Expected SURF '+st);const flags=parseInt(st.split(/\s+/)[1],16);let mat=0,refs=[];while(i<rows.length){const line=next(),v=line.split(/\s+/);if(v[0]==='mat')mat=+v[1];else if(v[0]==='refs'){for(let r=0;r<+v[1];r++)refs.push(nums(next()));break}else throw Error('Unexpected surface line '+line)}if((flags&15)===0&&refs.length>=3)faces.push({mat,refs})}}
   else if(k==='kids'){children=+a[1];break}
   else if(k==='OBJECT')throw Error('Missing kids');
  }
  const m=mul(parent.m,rot),pos=plus(parent.pos,apply(parent.m,loc));
  const gear=parent.gear||/(?:landing.?gear|gear|undercarriage|bogie|wheel|tyre|tire|strut)/i.test(name)&&!/door|bay|cover/i.test(name);
  const skip=parent.skip||/(?:^|[_. -])(interior|cabin-interior|cockpit-interior|pilot|shadow|lightcone|light-cone|strobe|beacon|navlight|billboard|propdisc|propblur)(?:$|[_. -])/i.test(name);
  if(verts.length&&faces.length&&!skip)objects.push({name,tex,rep,off,gear,verts:verts.map(v=>plus(pos,apply(m,v))),faces});
  for(let n=0;n<children;n++)obj({m,pos,gear,skip});
 }
 while(peek().startsWith('OBJECT '))obj();
 if(!objects.length)throw Error('No polygon objects');return {objects,materials}
}
const bounds=pts=>{const b=[[Infinity,-Infinity],[Infinity,-Infinity],[Infinity,-Infinity]];for(const p of pts)for(let i=0;i<3;i++){b[i][0]=Math.min(b[i][0],p[i]);b[i][1]=Math.max(b[i][1],p[i])}return b};
function convert(parsed,L,S,opts={}){
 const pts=parsed.objects.flatMap(o=>o.verts);if(pts.length>150000)throw Error('Unexpectedly large exterior');const b=bounds(pts),size=b.map(x=>x[1]-x[0]);
 // AC3D uses Y up; FlightGear longitudinal axis is X. Verify against wingspan.
 const long=opts.longAxis??0,side=long===0?2:0,ratio=size[long]/size[side];if(Math.abs(ratio-L/S)>.35||size[long]<L*.65||size[long]>L*1.35||size[side]<S*.65||size[side]>S*1.35)throw Error('Model extent does not fit '+L+'/'+S+': '+size);
 const mid=(b[long][0]+b[long][1])/2,spanMid=(b[side][0]+b[side][1])/2;
 const high=pts.filter(p=>p[1]>b[1][0]+size[1]*.83);const aft=high.reduce((n,p)=>n+p[long],0)/(high.length||1);
 const nose=opts.noseSign??(aft>mid?-1:1);if(Math.abs(aft-mid)<size[long]*.10&&!opts.noseSign)throw Error('Cannot determine nose from vertical tail');
 // Right-handed local frame consistent with simulation, nose +forward.
 const right=long===0?nose:-nose;
 const sx=S/size[side],sl=L/size[long],sy=(sx+sl)/2,originY=b[1][0],at=p=>[(p[side]-spanMid)*right*sx,(p[1]-originY)*sy,(p[long]-mid)*nose*sl];
 const groups=new Map(),normal=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)};
 for(const o of parsed.objects){const key=o.tex+'|'+o.gear;if(!groups.has(key))groups.set(key,{texture:o.tex,gear:o.gear,data:[]});const out=groups.get(key).data;
  for(const f of o.faces){const mat=parsed.materials[f.mat]||{rgb:[1,1,1],trans:0};if(mat.trans>.85)continue;for(let j=1;j<f.refs.length-1;j++){
    const refs=[f.refs[0],f.refs[j],f.refs[j+1]],p=refs.map(r=>at(o.verts[r[0]]));if(p.some(v=>!v.every(Number.isFinite)))throw Error('Nonfinite coordinate');const n=normal(...p),shade=.75+.24*Math.abs(n[1])+.05*Math.abs(n[0]),col=o.tex?[shade,shade,shade]:mat.rgb.map(v=>v*shade);
    for(let k=0;k<3;k++){const r=refs[k],u=(r[1]||0)*(o.rep[0]||1)+(o.off[0]||0),v=(r[2]||0)*(o.rep[1]||1)+(o.off[1]||0);out.push(...p[k],...col,u,v)}
  }}
 }
 const out=[...groups.values()].filter(g=>g.data.length);if(!out.length)throw Error('No renderable mesh');
 return {groups:out,bounds:size,nose,tailOffset:aft-mid,triangles:out.reduce((s,g)=>s+g.data.length/24,0),gear:out.some(g=>g.gear),height:size[1]*sy}
}
module.exports={parse,convert};
