// Run with Node.js 24 from a clean Mazat 1.1.0 checkout after npm ci --ignore-scripts.
// node /path/to/mazat/rebuild.mjs ./dist-luna
// Upstream source is untouched. Copy the resulting files beside this script.
import {gzipSync} from 'node:zlib';
import * as fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const sha = '3e302c4f6d75c6895d992b9645b46f5bff89cb81';
const assets = 'https://raw.githubusercontent.com/maravillalabs/mazat/'+sha+'/public/library/';
const out = path.resolve(process.argv[2] || './dist-luna');
const req = createRequire(path.resolve('package.json'));
if(req('./package.json').name!=='mazat'||req('./package.json').version!=='1.1.0')
  throw Error('Use https://github.com/maravillalabs/mazat/tree/'+sha);
const {build} = await import(pathToFileURL(req.resolve('vite')).href);
const dir=fs.mkdtempSync(path.resolve('.luna-build-'));
const file=x=>path.join(dir,x);
const read=x=>fs.readFileSync(x,'utf8');
const write=(x,s)=>fs.writeFileSync(x,s,'utf8');
function edit(p,fn){
 const before=read(file(p)), after=fn(before);
 if(before===after)throw Error('Cannot adapt '+p);
 write(file(p),after);
}
try {
for(const path of ['index.html','src','package.json'])fs.cpSync(path,file(path),{recursive:true});
edit('index.html',s=>s.replace('<html lang="en">','<html data-stock="'+assets+'" lang="ja">')
 .replace(/<link rel="preload"[^>]+>/,'')
 .replace('id="templates"','id="templates" hidden').replace('href="/src/marks/mazat.ico"','href="data:,"')
 .replace('<i data-lucide="download"></i>Export VRM\n            </button>',`<i data-lucide="download"></i>Export VRM
            </button><button id="prize" class="primary" hidden disabled>景品にする</button>`));
edit('src/i18n.js',s=>s.replace('let choice = "system";','let choice = "ja";'));
edit('src/style.css',s=>s.replaceAll('../public/library/',assets)
  .replace('url("../docs/media/marigold/Harvest.webp")','radial-gradient(ellipse at 70% 30%,#532c5b,#191932)'));
edit('src/locale.css',s=>s+`
#editor-actions #prize{background:#ac2c64;color:white;white-space:nowrap;font-weight:700;}
#editor-actions #prize:hover{background:#8e164c}
#editor-actions input#name{min-width:0;max-width:100%}
#editor-actions .row{flex-shrink:0}
#prize:disabled{opacity:.52}
#loading{max-width:92%;text-align:center}
@media(max-width:900px){
 #editor-actions #save,#editor-actions #export{font-size:0;gap:0;padding:0;min-height:32px;width:34px;margin:0}
 #prize{min-height:32px;padding:0 10px;font-size:12px}
}
@media(max-width:480px){
 #editor-actions .row{gap:2px}#editor-actions #save,#editor-actions #export,#editor-actions .icon{width:29px}
 #home{width:36px}#home img{width:24px}
 #prize{padding:0 7px;font-size:11px}
 #editor-actions #name{padding:8px 4px;font-size:12px}
}
@media(max-width:355px){#home{width:28px}#home img{width:20px}
 #editor-actions #save,#editor-actions #export,#editor-actions .icon{width:25px}
 #prize{padding:0 5px}
}
`);
// Keep the source editor's save and export operations. Both destinations use its VRM packer.
edit('src/editor.js',s=>s
 .replace(/^import "@fontsource.*$/gm,'')
 .replaceAll('"./library/','"'+assets)
 .replace(/  try \{\n    if \(\n      !webSamples &&[\s\S]*?  \} catch \{\}/,'')
 .replace(/function templates\(root,[\s\S]+?\n\}/,'function templates(root) { root.replaceChildren(); }')
 .replace('$("save").disabled = $("export").disabled =','$("prize").disabled = $("save").disabled = $("export").disabled =')
 .replace('bind("export", () => {','function exportedVRM() {')
 .replace(/  download\(\s+packAvatar\([\s\S]+?\n\}\);/,`
  return packAvatar(doc, [binary], binary.length, portrait);
}
bind("export", () => {
  if (output) download(exportedVRM(), recipe.name.trim() + ".vrm");
});
if (window.parent !== window) {
  window.addEventListener("message", event => {
    if (event.source !== parent || event.origin !== location.origin || event.data?.type !== "mazat-open") return;
    $("prize").hidden = false;
    if (event.data.project == null) {
      if (recipe) goHome();
      if (!lib.importOnly) styles();
    } else openProject(event.data.project);
  });
  bind("prize", () => {
    if (!output || !recipe.name.trim()) return;
    try {
      const blob = new Blob([exportedVRM()], { type: "model/gltf-binary" });
      parent.postMessage({type:"mazat-prize", project:recipe, blob}, location.origin);
    } catch(e) { notify(e.message); }
  });
}
`)
 .replace('    $("integrate").disabled = false;',`    if (window.parent !== window) parent.postMessage({type:"mazat-ready"}, location.origin);
    $("integrate").disabled = false;`));
// Preserve metadata on VRMs submitted by their owners.
edit('src/avatar.js',s=>s.replace('const meta = minimalMeta(vrm.meta);','const meta = vrm.meta?.authors?.length ? { ...vrm.meta } : minimalMeta(vrm.meta);')
 .replace('asset: cleanAsset(doc.asset),','asset: doc.asset,')
 .replace('extras: withoutCredits(doc.extras),','extras: doc.extras,'));
for(const p of ['controls','library','playback','integration/panel'])edit('src/'+p+'.js',s=>s.replaceAll('"./library/','"'+assets));
edit('src/worker.js',s=>s.replace('"../library/"','"'+assets+'"'));
// The two catalogs are metadata only. The worker requests geometry and
// textures on demand from the exact revision matching these catalogs.
const catalogs = path.resolve(process.argv[3] || './public/library');
const embedded=['index.json','pieces/index.json'].map(p=>[p, gzipSync(fs.readFileSync(path.join(catalogs,p)),{level:9,mtime:0}).toString('base64')]);
write(file('src/luna-catalog.js'),`
import {gunzipSync} from 'fflate';
const compressed = ${JSON.stringify(Object.fromEntries(embedded))};
const cached = new Map();
export function local(file) {
  if(!Object.hasOwn(compressed,file))return;
  if(!cached.has(file))cached.set(file,gunzipSync(Uint8Array.from(atob(compressed[file]),x=>x.charCodeAt(0))));
  return cached.get(file);
}`);
edit('src/editor.js',s=>"import {local} from './luna-catalog.js';\n"+s
 .replace('async function bytes(file) {','async function bytes(file) { if(local(file)) return local(file);')
 .replace('data: { ticket, bytes: result, error, source }','data: { ticket, bytes: result, error, source, progress }')
 .replace('if (ticket !== sequence) return;','if (ticket !== sequence) return; if (progress) { if(!loaded) $("loading").textContent = "素材を読み込み中　"+progress; return; }')
 .replace('notify(e.message);\n    if (!loaded) goHome();','notify(e.message.includes("fetch") || e.message.includes("asset") ? "素材を取得できません。接続を確認してもう一度お試しください。" : e.message);\n    if (!loaded) goHome();'));
edit('src/worker.js',s=>`import {local} from './luna-catalog.js';
import {defaultScalp} from './hair.js';
import {skinFor,findModel} from './catalog.js';
const rows=JSON.parse(new TextDecoder().decode(local('pieces/index.json')));
let currentTicket, completed, total;
function warm(recipe,lib){
 if(recipe.base==='import')return;
 const request=file=>{if(file)load(file).catch(()=>{});};
 const part=file=>{if(file)request('pieces/'+file)};
 const image=file=>request(lib.solar?.[file]||'pieces/'+file);
 const rig=findModel(recipe.base)?.body==='Male'?'Rimor':'Astrid';
 const skin=skinFor(lib,recipe.tone);
 request(skin?.body);request(skin?.face);
 request(lib.hair.find(x=>x.label===recipe.hair)?.file);
 if(recipe.iris)request('features/iris-'+recipe.iris+'.png');
 if(recipe.brow)request('features/brow-'+recipe.brow+'.png');
 const active=new Set([...Object.values(recipe.wear||{}),...Object.values(recipe.locks||{})]);
 for(const item of rows){
   if(item.id===(recipe.locks?.Base||defaultScalp)&&recipe.hair)part(item.cap);
   if(!active.has(item.id))continue;
   part(item.shape?.file);
   item.layers?.forEach(image);
   item.mask?.forEach(part);
   item.parts?.forEach(x=>{part(x[rig]?.file);image(x.map);});
 }
}
` + s
 .replace('function load(file) {',`function load(file) {
   if(local(file))return Promise.resolve(local(file));
   if(!cache.has(file))total++;`)
 .replace('fetch("'+assets+'" + file)','fetch("'+assets+'" + file,{cache:"force-cache",referrerPolicy:"no-referrer"})')
 .replace('return new Uint8Array(await r.arrayBuffer());',`const body=new Uint8Array(await r.arrayBuffer());
         self.postMessage({ticket:currentTicket,progress: (++completed)+" / "+total});
         return body;`)
 .replace('    let source;', '    currentTicket=ticket; completed=total=0; warm(recipe,lib); let source;'));

const deps = new Set();
const collect=()=>({name:'licenses',moduleParsed({id}) {
 const split=id.split('/node_modules/');
 if(split.length<2)return;
 const parts=split.at(-1).split('/');
 deps.add(parts.slice(0,parts[0].startsWith('@')?2:1).join('/'));
}});
await build({root:dir,base:'./',publicDir:false,configFile:false,plugins:[collect()],
 worker:{format:'es',plugins:()=>[collect()]},
 build:{outDir:out,target:'es2022',emptyOutDir:false,assetsInlineLimit:48000,cssCodeSplit:false,
  chunkSizeWarningLimit:2900,rollupOptions:{output:{entryFileNames:'editor.js',chunkFileNames:'[name].js',assetFileNames:'[name][extname]'}}}});
const licenses = new Map();
for(const pkg of Array.from(deps).sort()){
 const base='node_modules/'+pkg;
 const name=fs.readdirSync(base).find(i=>/^licen[cs]e(\.md|\.txt)?$/i.test(i));
 if(!name) throw Error('Include a license for '+pkg);
 const txt=read(base+'/'+name).trim();
 const label=pkg+' '+JSON.parse(read(base+'/package.json')).version;
 licenses.set(txt,[...(licenses.get(txt)||[]),label]);
}
write(path.join(out,'NOTICES.txt'),[
 'Mazat 1.1.0 · Luna Catch! integration\nhttps://github.com/maravillalabs/mazat/tree/'+sha,
 read('LICENSE').trim(),...Array.from(licenses,([txt,names])=>names.join('\n')+'\n\n'+txt)
].join('\n\n')+'\n');
} finally {fs.rmSync(dir,{recursive:true,force:true});}
