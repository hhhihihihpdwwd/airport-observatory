/* On-demand local FlightGear UV-textured assets. Never substitutes another operator.
 * Fallback stays intact if a file is missing, a browser has no WebGL, or loading fails.
 */
(function(root){
 const meshes=new Map(),assets=new Map(),images=new Map(),pending=new Map(),failed=new Map();
 let manifest=null,manifestError=null,revision=0;
 const base=/^https?:/.test(document.baseURI)?new URL('authentic/',document.baseURI):null;
 function url(path){if(!/^(?:source|geometry)\/[A-Za-z0-9_./ -]+$/.test(path)||path.includes('..'))throw Error('Unsafe model asset path');return new URL(path,base)}
 async function json(){if(!base)throw Error('Local preview uses built-in models');const r=await fetch(new URL('manifest.json',base));if(!r.ok)throw Error('Aircraft asset manifest unavailable');const m=await r.json();if(m.version!==1||!m.types||!m.pairs)throw Error('Invalid manifest');manifest=m;revision++;return m}
 const ready=json().catch(e=>{manifestError=e.message;return null});
 function geometry(type){if(meshes.has(type))return meshes.get(type);
  const p=(async()=>{const def=manifest.types[type];if(!def)throw Error('Model type unavailable '+type);return Promise.all(def.groups.map(async g=>{const r=await fetch(url(g.file));if(!r.ok)throw Error('Geometry unavailable '+g.file);const data=new Float32Array(await r.arrayBuffer());if(data.length!==g.triangles*24||!data.every(Number.isFinite))throw Error('Malformed geometry '+g.file);return {key:'fg/'+g.file,data,stride:8,gear:g.gear,triangles:g.triangles}}))})();meshes.set(type,p);return p}
 function image(path){if(!path)return Promise.resolve(null);if(images.has(path))return images.get(path);
  const p=new Promise((resolve,reject)=>{const img=new Image();img.decoding='async';img.onload=()=>{try{if(!img.naturalWidth||!img.naturalHeight)throw Error('Empty texture '+path);const max=1024,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));if(scale<1){const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*scale);c.height=Math.round(img.naturalHeight*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);resolve(c)}else resolve(img)}catch(e){reject(e)}};img.onerror=()=>reject(Error('Texture unavailable '+path));img.src=url(path).href});images.set(path,p);return p}
 async function load(type,code){const key=type+'/'+code;if(assets.has(key))return assets.get(key);if(pending.has(key))return pending.get(key);if(failed.has(key))return null;
  const p=(async()=>{const m=await ready;if(!m)return null;const def=m.pairs[key];if(!def||!m.types[type])throw Error('No matching model '+key);const gs=await geometry(type),ts=await Promise.all(def.textures.map(image));if(gs.length!==ts.length)throw Error('Material count mismatch '+key);
   const parts=gs.map((g,i)=>({...g,texture:ts[i],textureKey:def.textures[i]}));const a={key:'fg/'+key,parts,variant:m.types[type].variant,livery:def.livery,authentic:def.authentic,paint:def.paint,gear:m.types[type].gear};
   assets.set(key,a);revision++;return a
  })().catch(e=>{failed.set(key,e.message);revision++;return null}).finally(()=>pending.delete(key));pending.set(key,p);return p;
 }
 function model(type,code,gear){const a=assets.get(type+'/'+code);if(a)return {...a,parts:gear?a.parts:a.parts.filter(p=>!p.gear)};if(manifest&&!failed.has(type+'/'+code))load(type,code);return null}
 function status(type,code){const key=type+'/'+code,a=assets.get(key),p=manifest?.pairs[key],d=manifest?.types[type];if(a)return {variant:a.variant,authentic:a.authentic,paint:a.paint,loaded:true,gear:a.gear};if(failed.has(key))return {variant:d?.variant||type,loaded:false,error:failed.get(key)};if(p)return {variant:d.variant,authentic:p.authentic,paint:p.paint,loaded:false};return {variant:type,loaded:false,error:manifestError}}
 root.AIRPORT_AUTHENTIC={ready,load,model,status,get manifest(){return manifest},get revision(){return revision},get loaded(){return assets.size},get failures(){return Object.fromEntries(failed)}};
})(globalThis);
