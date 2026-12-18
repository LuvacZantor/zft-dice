import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
const src=fs.readFileSync('poly.js','utf8');
function cut(a,b,start=0) {
 const i=src.indexOf(a,start),j=src.indexOf(b,i+1);
 assert.ok(i>=0&&j>i&&j-i<24000,a);
 return src.slice(i,j);
}
const code=[
"const polyhedra_namespaceObject={tetrahedron,cube,octahedron,dodecahedron,icosahedron};",
cut("const EPS=1e-6,add=","const OUTPUT_DB",1484000),
cut("const SOUND_FAMILIES=","const FORMAT_VERSION=1",1489000),
cut("const FORMAT_VERSION=1,DIE_KEYS","const themes_PREFIX="),
cut("const colorKnob=" ,",pearl={",1040600)+";",
"const ARCHETYPES={opaque},DEFAULT_NUMERALS={},resolveEdges=()=>({}),isDefaultEdges=()=>true,edgeUniforms=()=>({});",
cut("const PHI=(1+Math.sqrt(5))","const RAMP=",1516000),
cut("function resolveTheme(ref)","const PHI=",1515000),
cut("const DICE_VERSION=1","function diceUserFor(",1661800),
cut("const coinLook=","function canEditDice("),
cut("function shapeIdsForDie","const ATTRIBUTES=",1562000),
"const main_MODULE_ID='polyhedron-3d-dice';({buildShape,normalizeRecord,clusterFaces,layoutFor,analyzeModel,resolveAppearance,appearanceFor,shapeIdsForDie,setImportedRecords,importedRecords,importedDie,quatRotate})"
].join('\n');
const p=vm.runInNewContext(code,{game:{settings:{get:()=>false},ready:true}},{filename:'probe',timeout:1500});
const shapes=Object.fromEntries(['d4','d6','d8','d10','d10t','d12','d20','coin'].map(k=>[k,p.buildShape(k)]));
fs.writeFileSync("shapes.json",JSON.stringify(shapes,(k,v)=>ArrayBuffer.isView(v)?[...v]:v));
const dialog=fs.readFileSync('ImportDialog.js','utf8');
const packRecords=vm.runInNewContext(dialog.slice(dialog.indexOf('function resolvePath'),dialog.indexOf('const isManifest'))+';packRecords');
const path=process.argv[2];
for(const raw of packRecords(JSON.parse(fs.readFileSync(path)),path)){
const rec=p.normalizeRecord(raw);
const key=raw.base;
const start=src.indexOf('theme("'+key+'"');
assert.ok(start>0);
const preset=vm.runInNewContext(src.slice(start,src.indexOf(',theme("',start)),{theme:(id,archetype,knobs,numerals)=>({id,archetype,knobs,numerals})});
const imported=vm.runInNewContext(cut('const themes_PREFIX=', 'const environment_cache=')+';importedTheme',{BUILTIN_THEME_MAP:{[key]:preset},foundry:{utils:{deepClone:structuredClone}}});
p.setImportedRecords([rec]);
const theme=imported(rec);
assert.equal(theme.archetype,preset.archetype);
assert.equal(p.importedDie(theme.imported,'df'),null);
assert.ok(p.importedDie(theme.imported,'coin'));
assert.ok(p.importedDie(theme.imported,'d6'));
assert.equal(p.normalizeRecord({...raw,dice:{df:{model:'df.glb',layout:'dsn'}}}),null);
console.log(key,theme.archetype,'PASS');
assert.equal(rec.id,raw.id);console.log(rec.name);
assert.equal(Object.keys(rec.dice).length,8);
let count=0;
for(const [k,die] of Object.entries(rec.dice)){
 const b=fs.readFileSync(die.model),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n));
 assert.equal(b.readUInt32LE(8),b.length);assert.ok(j.images[0].bufferView>=0);
 const prim=j.meshes[0].primitives[0];
 function data(i){
 const a=j.accessors[i],v=j.bufferViews[a.bufferView],o=28+n+(v.byteOffset||0)+(a.byteOffset||0);
 return new ({5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType])(b.buffer,b.byteOffset+o,a.count*({VEC3:3,VEC2:2,SCALAR:1}[a.type]));
 }
 const shape=shapes[k==='d2'?'coin':k==='d100'?'d10t':k];
 const layout=p.layoutFor(k,die),verts=data(prim.attributes.POSITION),indices=data(prim.indices);
 assert.ok(data(prim.attributes.TEXCOORD_0).every(Number.isFinite));assert.ok(Math.max(...indices)<verts.length/3);
 const a=p.analyzeModel(verts,indices,shape,layout,die.fit);
 assert.ok(a.scale.every(Number.isFinite));
 for(const {value,dir} of shape.reads){
 const entry=layout.find(l=>l.value==value);
 if(k!=='d2'){
 const uv=data(prim.attributes.TEXCOORD_0),T=k==='d20'?8:4;
 let best=0,cell;
 for(let i=0;i<indices.length;i+=3){
 let ids=indices.slice(i,i+3),[x,y,z]=Array.from(ids,id=>verts.slice(3*id,3*id+3)),u=y.map((v,h)=>v-x[h]),v=z.map((v,h)=>v-x[h]);
 let cross=u.map((_,j)=>u[(j+1)%3]*v[(j+2)%3]-u[(j+2)%3]*v[(j+1)%3]);
 let area=Math.hypot(...cross),dot=cross.reduce((s,b,h)=>s+b*entry.up[h],0)*(k==='d4'?-1:1)/area;
 if(dot>.999&&area>best){best=area;cell=[0,1].map(h=>ids.reduce((s,j)=>s+uv[j*2+h],0)*T/3)}
 }
 assert.ok(cell);assert.equal(Math.floor(cell[1])*Math.ceil(Math.sqrt(shape.reads.length+(k.startsWith("d10")?1:2)))+Math.floor(cell[0]),k==="d100"?(value/10||10):k==="d10"?value:value+1);
 }
 let d=p.quatRotate(a.orientations[value],entry.up).reduce((s,x,i)=>s+x*dir[i],0);
 assert.ok(d>.999,k+' '+value+' '+d);count++;
 }
 console.log(k,shape.reads.length,'PASS',a.scale.map(x=>x.toFixed(3)).join(' '));
}
assert.equal(count,72); console.log('Total orientations',count)
}
