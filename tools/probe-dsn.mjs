// Execute selected methods from an external, exact DSN 6.4.5 source checkout.
// Graphics, asset loading, fonts, roles and Foundry are mocked. No vendor code
// is bundled or changed. This is an API contract probe, not live acceptance.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const dsnRoot=path.resolve(process.argv[2]??'');
const originalPath=process.argv[3];
assert.equal(JSON.parse(fs.readFileSync(path.join(dsnRoot,'module/module.json'))).version,'6.4.5');
const paths=['module/DiceSystem.js','module/engine/DicePreset.js','module/engine/DiceDefaultPresets.js','module/engine/DiceFactory.js','module/Dice3D.js'];
const moduleSource=fs.readFileSync(new URL('../scripts/zft-dice.js',import.meta.url),'utf8');
const expectedColors={d4:'#62B3FE',d6:'#38D40C',d8:'#F0920F',d10:'#FFEA05',d12:'#F7F4F8',d20:'#FF0A0A',d100:'#9F10FE',d5:'#FFEA05',d7:'#62B3FE',d14:'#62B3FE',d16:'#38D40C',d24:'#F0920F',d30:'#9F10FE'};
const plain=value=>JSON.parse(JSON.stringify(value));

async function probe(zftSource){
  const logs=[],roleDefaults=[],colorsets={},textures={},callbacks=new Map();
  const saved={global:{system:'existing-user-choice',colorset:'custom'},d20:{system:'zantor',colorset:'custom'}};
  const before=JSON.stringify(saved);
  const context=vm.createContext({
    game:{user:{getFlag:(namespace,key)=>key==='appearance'?saved:{}},settings:{get:()=>({})}},
    foundry:{utils:{mergeObject:(defaults,data)=>({...defaults,...data})},applications:{settings:{menus:{FontConfig:{getAvailableFonts:()=>['Arial','Palatino Linotype'],loadFont:async()=>{throw Error('unexpected font load');}}}}}},
    CONFIG:{Dice:{terms:{c:class Coin{},f:class FateDie{}}}},
    DiceShapeLibrary:{isBuiltin:()=>true,get:()=>null},DICE_SCALE:{d2:1,d6:1},
    TEXTURELIST:textures,COLORSETS:colorsets,
    DiceColors:{loadTextures:(entries,done)=>done({}),initColorSets:()=>{}},
    Hooks:{once:(event,fn)=>callbacks.set(event,fn)},
    console:Object.fromEntries(['log','warn','error'].map(level=>[level,(...args)=>logs.push({level,args})]))
  });
  for(const name of paths){
    const source=fs.readFileSync(path.join(dsnRoot,name),'utf8')
      .replace(/^\s*import\s[\s\S]*?;\s*$/gm,'')
      .replace(/\bexport\s+(?=(?:class|const|let|function)\b)/g,'');
    vm.runInContext(source,context,{filename:'dsn-6.4.5/'+name});
  }
  vm.runInContext('globalThis.classes={DiceSystem,DicePreset,DiceFactory,Dice3D,BASE_PRESETS_LIST};',context);
  const {DiceSystem,DiceFactory,Dice3D,BASE_PRESETS_LIST}=context.classes;
  const factory=Object.create(DiceFactory.prototype);
  factory.systems=new Map([['standard',new DiceSystem('standard','Standard')]]);
  factory.fontLoadingPromises=[];
  factory.roleRegistry={addRole:(role,options)=>roleDefaults.push(plain({role,options}))};
  for(const preset of BASE_PRESETS_LIST)factory.systems.get('standard').dice.set(preset.type,preset);
  const dsn=Object.create(Dice3D.prototype);dsn.DiceFactory=factory;
  vm.runInContext(zftSource,context,{filename:'zft-dice.js'});
  const result=callbacks.get('diceSoNiceReady')(dsn);assert.equal(result,undefined);
  assert.equal(factory.systems.get('zantor').dice.size,16);
  assert.equal(factory.systems.get('zantor-realms').dice.size,16);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(logs.filter(x=>x.level==='error').length,0);
  assert.equal(JSON.stringify(saved),before);
  const realms=factory.systems.get('zantor-realms'),tested=[];
  for(const [type,color]of Object.entries(expectedColors)){
    let actual;const material={color:{set:value=>actual=value},userData:{}};
    assert.equal(realms.processMaterial(type,material,{colorset:'zr-classic-rainbow'}),material);
    assert.equal(actual,color);assert.equal(material.userData.system,'zantor-realms');tested.push(type);
  }
  for(const type of ['d2','dc','df']){
    let calls=0;realms.processMaterial(type,{color:{set:()=>calls++},userData:{}},{colorset:'zr-classic-rainbow'});assert.equal(calls,0);
  }
  const systems=['zantor','zantor-realms'].map(id=>({id,presets:[...factory.systems.get(id).dice.values()].map(p=>({type:p.type,shape:p.shape,labels:p.labels,modelFile:p.modelFile,values:p.values,valueMap:p.valueMap}))}));
  assert.equal(Object.keys(colorsets).length,4);assert.equal(Object.keys(textures).length,3);assert.equal(dsn.defaultShowExtraDice,true);
  return plain({systems,roleDefaults,colorsets,textures,rainbowTypes:tested,savedUserAppearanceUnchanged:true});
}

const candidate=await probe(moduleSource);
let originalParity='NOT TESTED: no original source supplied';
if(originalPath){
  const original=await probe(fs.readFileSync(originalPath,'utf8'));
  assert.deepEqual(candidate,original);
  originalParity='PASS: original v1.4.2 and candidate produce identical presets/themes/role defaults/colors with DSN 6.4.5 methods';
}
const hashes=paths.map(p=>{const b=fs.readFileSync(path.join(dsnRoot,p));return {path:p,sha256:crypto.createHash('sha256').update(b).digest('hex'),gitBlobSha:crypto.createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex')};});
console.log(JSON.stringify({status:'PASS',vendor:'Dice So Nice 6.4.5',method:'selected exact vendor class methods with mocked platform/graphics/loading/role registry',upstreamFiles:hashes,registeredSystems:2,registeredPresets:32,themes:4,textures:3,rainbowTypes:candidate.rainbowTypes.length,legacyCoinFateUntinted:true,savedUserAppearanceUnchanged:true,originalParity,liveFoundry:'NOT TESTED'},null,2));
