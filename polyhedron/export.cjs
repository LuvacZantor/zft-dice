global.HTMLImageElement=require("@napi-rs/canvas").Image;
const fs=require('fs'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
if (!GlobalFonts.registerFromPath('/usr/share/fonts/opentype/urw-base35/P052-Roman.otf','Palatino Linotype')) throw Error('Missing P052');
global.document={createElement:()=>createCanvas(1,1)};
if (!GlobalFonts.registerFromPath('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf','Arial')) throw Error('Missing Liberation Sans');
const {styles,colors}=require('./styles.json'),style=styles[+process.argv[2]],id=style.name+'-dsn',plastic=style.material==='plastic';
const root='zr-realms-dsn/models/'+style.name.slice(3)+'/';
fs.mkdirSync(root,{recursive:true});
const u32=n=>{let b=Buffer.alloc(4);b.writeUInt32LE(n);return b};
const align=(b,p=0)=>Buffer.concat([b,Buffer.alloc((-b.length)&3,p)]);
function write(name,pos,nrm,uv,idx,png,normal,metal){
 const views=[],data=[],acc=[];
 function add(b,target){views.push({buffer:0,byteLength:b.length,byteOffset:data.reduce((n,v)=>n+v.length,0),target});data.push(align(b))}
 for(const [a,d] of [[pos,3],[nrm,3],[uv,2],[idx,1]]){
 const ar=d===1?new Uint16Array(a):new Float32Array(a);
 acc.push({bufferView:views.length,componentType:d===1?5123:5126,count:a.length/d,type:d===1?'SCALAR':'VEC'+d,...(a===pos?Object.fromEntries(['min','max'].map(op=>[op,[0,1,2].map(j=>Math[op](...ar.filter((_,i)=>i%3===j)))])):{})});add(Buffer.from(ar.buffer),d===1?34963:34962)}
 add(png);add(normal);add(metal);const bin=Buffer.concat(data);
 const gltf={asset:{version:'2.0',generator:style.material==='metal'?'ZFT Verdigris Sigil':'ZFT Realms'},scene:0,scenes:[{nodes:[0]}],nodes:[{name,mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},indices:3,material:0}]}],materials:[{normalTexture:{index:1},name:style.material==='metal'?'Verdigris and antique gold':style.description,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:1,roughnessFactor:1,metallicRoughnessTexture:{index:2}}}],images:[4,5,6].map(bufferView=>({bufferView,mimeType:"image/png"})),textures:[0,1,2].map(source=>({source})),buffers:[{byteLength:bin.length}],bufferViews:views,accessors:acc};
 if(plastic)gltf.materials[0].pbrMetallicRoughness.baseColorFactor=[...colors[name].slice(1).match(/../g).map(x=>{let v=parseInt(x,16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}),1];
 const j=align(Buffer.from(JSON.stringify(gltf)),32);
 fs.writeFileSync(root+name+'.glb',Buffer.concat([Buffer.from('glTF'),u32(2),u32(28+j.length+bin.length),u32(j.length),Buffer.from('JSON'),j,u32(bin.length),u32(0x004e4942),bin]))
}
(async()=>{
const {DiceFactory}=await import('./factory.mjs'),{DicePreset}=await import('./localPreset.mjs');
const f=Object.assign(Object.create(DiceFactory.prototype),{realisticLighting:true,normalMapStrength:1.5,baseMaterialCache:{}});
f.initializeMaterials();
const source=plastic?null:await loadImage(style.texture.replaceAll('_','-')+'.webp'),pbr=await loadImage("pbr.webp"),frames=require('./pbr.json').frames;
function crop(k){let {x,y,w,h}=frames[k+'.webp'].frame,c=createCanvas(w,h);c.getContext('2d').drawImage(pbr,x,y,w,h,0,0,w,h);return c}
const typ=style.material,metal=crop('roughnessMap_'+typ),surface=plastic?null:crop('normalMap_'+typ);
const material={...style,texture:plastic?{name:'none'}:{name:style.texture,texture:{source,frame:typ==='stone'?{x:42,y:42,w:172,h:172}:{x:0,y:0,w:256,h:256}},bump:'',composite:'source-over'}};
for(let n of [4,6,8,10,100,12,20]){
 const name='d'+n,shape=n===100?'d10':name,die=new DicePreset(name,shape),count=n===100?10:n;
 die.setValues(1,count);die.registerFaces({labels:Array.from({length:count},(_,i)=>n===100?String((i+1)*10%100).padStart(2,'0'):String(i+1))});
 const geo=await f.createGeometry(shape,1,1);
 const mat=f.createMaterial({['normalMap_'+typ]:{image:surface},['roughnessMap_'+typ]:{image:metal}},name,die,material);
 const {position,normal,uv}=geo.attributes;
 const tile=mat.map.image,detail=(mat.userData.detailNormalMap||mat.normalMap).image;
 console.log(name,position.count,geo.index.count,tile.width,tile.getContext('2d').getImageData(33,33,1,1).data);
 write(name,position.array,normal.array,uv.array,geo.index.array,tile.toBuffer('image/png'),detail.toBuffer('image/png'),metal.toBuffer('image/png'));
}
})();
