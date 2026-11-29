/* Build-time conversion of the pinned FlightGear AI package.
 * Run after scripts/build.cjs: node scripts/import-flightgear.cjs <extracted Debian root>.
 * Original sources, attribution and license are retained in the public asset bundle.
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {parse,convert}=require('./ac3d.cjs'),{types,codes}=require('./flightgear-map.cjs'),O=require('../src/operations.js');
const root=path.resolve(process.argv[2]||'.flightgear'),src=path.join(root,'usr/share/games/flightgear/AI/Aircraft'),out=path.resolve(process.argv[3]||'dist/authentic');
const mkdir=p=>fs.mkdirSync(p,{recursive:true}),write=(p,d)=>{mkdir(path.dirname(p));fs.writeFileSync(p,d)},copy=(a,b)=>{mkdir(path.dirname(b));fs.copyFileSync(a,b)};
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),base=s=>s.replace(/\\/g,'/').split('/').pop();
const files=(dir)=>fs.existsSync(dir)?fs.readdirSync(dir,{withFileTypes:true}):[];
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const manifest={version:1,textureHashes:{},source:'FlightGear AI data, Debian flightgear-data-ai 2024.1.5+dfsg-1',license:'GPL-2.0-or-later',sourceUrl:'https://packages.debian.org/sid/flightgear-data-ai',sourcePackage:'https://deb.debian.org/debian/pool/main/f/flightgear-data/flightgear-data_2024.1.5+dfsg.orig.tar.bz2',types:{},pairs:{},missing:[],coverage:{}};
const allPairs=new Map();for(const f of O.flights){const k=f.type+'/'+f.code,p=allPairs.get(k)||{type:f.type,code:f.code,airline:f.airline,rotations:0};p.rotations++;allPairs.set(k,p)}
for(const [type,def] of Object.entries(types)){
 const dir=path.join(src,def.dir),file=path.join(dir,'Models',def.file),text=fs.readFileSync(file,'utf8'),q=convert(parse(text),...O.types[type]);
 if(q.triangles<300||q.triangles>70000)throw Error(type+' unexpected triangles '+q.triangles);
 const textures=path.join(dir,'Textures'),liveries=files(textures).filter(d=>d.isDirectory()).map(d=>d.name);
 
 const primary=q.groups.filter(g=>g.texture&&!g.gear).sort((a,b)=>b.data.length-a.data.length)[0];
 if(!primary)throw Error(type+' has no primary UV texture');
 const mainTex=base(primary.texture);
 const find=(folder,name)=>{const dir2=path.join(textures,folder),d=files(dir2).find(e=>e.isFile()&&e.name.toLowerCase()===name.toLowerCase());return d?path.join(dir2,d.name):null};
 const direct=name=>{const d=files(path.join(dir,'Models')).find(e=>e.isFile()&&e.name.toLowerCase()===name.toLowerCase());return d?path.join(dir,'Models',d.name):null};
 const folder=(aliases,name)=>{for(const a of aliases||[]){const d=liveries.find(l=>norm(l)===norm(a));if(d&&find(d,name))return d}return null};
 const neutral=folder(['Default','default','Airbus','Boeing'],mainTex);
 const groups=q.groups.map((g,i)=>{const rel='geometry/'+type+'-'+i+'.bin',buf=Buffer.from(new Float32Array(g.data).buffer);write(path.join(out,rel),buf);return {file:rel,gear:g.gear,texture:base(g.texture),triangles:g.data.length/24,sha256:digest(path.join(out,rel))}});
 const sourcePath='source/'+def.dir+'/Models/'+def.file;copy(file,path.join(out,sourcePath));
 // Include model configuration and attribution documents adjacent to original geometry.
 for(const d of files(dir))if(d.isFile()&&(/\.xml$/i.test(d.name)||/^(readme|authors|copying|license|thanks)/i.test(d.name)))copy(path.join(dir,d.name),path.join(out,'source',def.dir,d.name));
 manifest.types[type]={variant:def.variant,source:sourcePath,groups,triangles:q.triangles,bounds:q.bounds,gear:q.gear,height:q.height};
 const saveTexture=(source)=>{if(!source)return null;const rel='source/'+path.relative(src,source).split(path.sep).join('/');copy(source,path.join(out,rel));manifest.textureHashes[rel]=digest(path.join(out,rel));return rel};
 const assignments=(selected)=>groups.map(g=>{if(!g.texture)return null;return saveTexture((selected&&find(selected,g.texture))||(neutral&&find(neutral,g.texture))||direct(g.texture))});
 for(const [key,p] of allPairs){if(p.type!==type)continue;
  const aliases=p.code==='LH'&&type==='B777F'?['LufthansaCargo']:codes[p.code];
  const selected=folder(aliases,mainTex),fallback=neutral,paint=selected||fallback;
  const tex=assignments(paint);
  if(!selected)manifest.missing.push({key,airline:p.airline,rotations:p.rotations,available:liveries.filter(l=>find(l,mainTex))});
  manifest.pairs[key]={type,code:p.code,airline:p.airline,rotations:p.rotations,authentic:!!selected,livery:selected||null,paint:paint||null,textures:tex};
 }
 console.log(type,def.variant,q.triangles+' triangles',q.bounds.map(x=>x.toFixed(2)).join(' × '),'gear='+q.gear);
}
const pairs=Object.values(manifest.pairs),actual=pairs.filter(p=>p.authentic);
manifest.coverage={types:Object.keys(manifest.types).length,pairs:pairs.length,authenticPairs:actual.length,rotations:O.flights.length,authenticRotations:actual.reduce((n,p)=>n+p.rotations,0)};
if(manifest.coverage.types!==18||pairs.length!==allPairs.size||manifest.coverage.authenticRotations<280)throw Error('Insufficient verified coverage '+JSON.stringify(manifest.coverage));
const copyright=path.join(root,'usr/share/doc/flightgear-data-ai/copyright');copy(copyright,path.join(out,'COPYRIGHT.txt'));const license=path.join(root,'usr/share/common-licenses/GPL-2');copy(fs.existsSync(license)?license:'/usr/share/common-licenses/GPL-2',path.join(out,'GPL-2.txt'));
write(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
write(path.join(out,'index.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aircraft model credits</title><style>body{background:#10191d;color:#e5efeb;font:16px system-ui;max-width:950px;margin:40px auto;padding:0 20px}a{color:#a4d5b9}table{border-collapse:collapse;width:100%}td,th{padding:9px;border-bottom:1px solid #35454a;text-align:left}small{color:#a6b8bd}</style><a href="../">← Live observatory</a><h1>Aircraft model credits and coverage</h1><p>FlightGear AI models and liveries, copyright FlightGear team and contributors. Converted AC3D geometry with original UV texture coordinates; centred for this fictional simulator. <a href="GPL-2.txt">GPL v2</a> · <a href="COPYRIGHT.txt">Copyright notices</a> · <a href="'+manifest.sourcePackage+'">Complete upstream source package</a> · <a href="https://github.com/hhhihihihpdwwd/airport-observatory/blob/main/scripts/import-flightgear.cjs">Conversion script</a>. Airline trademarks belong to their respective owners; no affiliation or endorsement. Some older liveries may differ from current real aircraft.</p><p>'+manifest.coverage.types+' aircraft types; '+manifest.coverage.authenticPairs+'/'+pairs.length+' exact airline-texture pairs; '+manifest.coverage.authenticRotations+'/'+manifest.coverage.rotations+' scheduled rotations. Unavailable liveries explicitly use default or unpainted geometry, never another airline.</p><table><thead><tr><th>Aircraft</th><th>Airline</th><th>Texture</th><th>Source</th></tr></thead><tbody>'+pairs.map(p=>'<tr><td>'+esc(manifest.types[p.type].variant)+'</td><td>'+esc(p.airline)+'</td><td>'+(p.authentic?'Imported '+esc(p.livery):'Unavailable · default')+'</td><td><a href="'+manifest.types[p.type].source+'">AC3D</a> '+(p.textures.find(Boolean)?'<a href="'+p.textures.find(Boolean)+'">Texture</a>':'')+'</td></tr>').join('')+'</tbody></table><p><a href="manifest.json">Asset manifest</a></p></html>');
console.log('AUTHENTIC COVERAGE '+JSON.stringify(manifest.coverage));console.log('MISSING LIVERIES '+JSON.stringify(manifest.missing.map(p=>p.key)));
