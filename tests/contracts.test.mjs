import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import {boot,flush,plain} from './helpers.mjs';

const types=['d20','d6','d8','d4','d10','d5','d100','d12','d2','d14','d16','d24','d30','d7','dc','df'];
const modelNames=['chanced20','chanced6','chanced8','chanced4','chanced10','chanced5','chanced10x2','chanced12','2d','chanced14','chanced16','chanced24','chanced30','chanced7','dc','df'];
const colors={d4:'#62B3FE',d6:'#38D40C',d8:'#F0920F',d10:'#FFEA05',d12:'#F7F4F8',d20:'#FF0A0A',d100:'#9F10FE',d5:'#FFEA05',d7:'#62B3FE',d14:'#62B3FE',d16:'#38D40C',d24:'#F0920F',d30:'#9F10FE'};

test('two stable system IDs/names use supported preferred mode',()=>{
  const b=boot();b.fire();assert.deepEqual([...b.systems.keys()],['zantor','zantor-realms']);assert.equal(b.systems.get('zantor').name,'💤Zantor Old');assert.equal(b.systems.get('zantor-realms').name,"💤Zantor's Realms");assert.ok([...b.systems.values()].every(s=>s.mode==='preferred'));
});
test('all 32 presets register synchronously before deferred texture loading',async()=>{
  let release;const gate=new Promise(resolve=>release=resolve),b=boot({textureGate:gate});assert.equal(b.fire(),undefined);assert.equal(b.presets.length,32);assert.equal(b.textures.length,1);assert.ok(b.events.findIndex(e=>e[0]==='texture')>b.events.findLastIndex(e=>e[0]==='preset'));release();await flush();assert.equal(b.textures.length,3);
});
test('Old system retains every original GLB mapping and die type',()=>{
  const b=boot();b.fire();const old=b.presets.filter(x=>x.preset.system==='zantor');assert.deepEqual(old.map(x=>x.preset.type),types);assert.deepEqual(old.map(x=>x.preset.modelFile),modelNames.map(n=>`modules/zft-dice/assets/${n}.glb`));assert.ok(old.every(x=>!('labels'in x.preset)));
});
test('Realms keeps generated dice and preserves the three legacy coin/Fate models',()=>{
  const b=boot();b.fire();const modern=b.presets.filter(x=>x.preset.system==='zantor-realms');assert.deepEqual(modern.map(x=>x.preset.type),types);assert.equal(modern.filter(x=>x.preset.labels).length,13);assert.deepEqual(modern.filter(x=>x.preset.modelFile).map(x=>[x.preset.type,x.preset.modelFile]),[['d2','modules/zft-dice/assets/2d.glb'],['dc','modules/zft-dice/assets/dc.glb'],['df','modules/zft-dice/assets/df.glb']]);
});
test('Classic Rainbow retains all 13 exact per-die colors',()=>{
  const b=boot();b.fire();const fn=b.callbacks.get('zantor-realms');for(const [type,color]of Object.entries(colors)){let actual;const material={color:{set:value=>actual=value}};assert.equal(fn(type,material,{colorset:'zr-classic-rainbow'}),material);assert.equal(actual,color,type);assert.equal(material.needsUpdate,true);}
});
test('coin/Fate materials and other themes are not tinted',()=>{
  const b=boot();b.fire();const fn=b.callbacks.get('zantor-realms');for(const type of ['d2','dc','df']){let calls=0;const m={color:{set:()=>calls++}};fn(type,m,{colorset:'zr-classic-rainbow'});assert.equal(calls,0);assert.equal(m.needsUpdate,undefined);}let calls=0;const m={color:{set:()=>calls++}};fn('d20',m,{colorset:'zr-ember-relic'});assert.equal(calls,0);assert.equal(b.callbacks.has('zantor'),false);
});
test('unknown dice and missing material color API are safe no-ops',()=>{
  const b=boot();b.fire();const fn=b.callbacks.get('zantor-realms'),m={};assert.equal(fn('d20',m,{colorset:'zr-classic-rainbow'}),m);assert.equal(fn('d999',m,{colorset:'zr-classic-rainbow'}),m);assert.equal(fn('d20',null,{colorset:'zr-classic-rainbow'}),null);
});
test('four theme IDs and three texture IDs/materials remain unchanged',async()=>{
  const b=boot();b.fire();await flush();assert.deepEqual(b.colorsets.map(x=>x.name),['zr-classic-rainbow','zr-verdigris-sigil','zr-hexbound-slate','zr-ember-relic']);assert.deepEqual(b.colorsets.map(x=>x.material),['plastic','metal','stone','wood']);assert.deepEqual(b.textures.map(x=>x.id),['zr_arcane_sigil','zr_runic_hexes','zr_relic_veins']);assert.ok(b.textures.every(x=>x.data.source.startsWith('modules/zft-dice/assets/textures/')));
});
test('percentile labels and d5/d7 repeated shape labels are preserved',()=>{
  const b=boot();b.fire();const find=type=>b.presets.find(x=>x.preset.system==='zantor-realms'&&x.preset.type===type);assert.deepEqual(find('d100').preset.labels,['10','20','30','40','50','60','70','80','90','00']);assert.equal(find('d100').shape,'d10');assert.deepEqual(find('d5').preset.labels,['1','2','3','4','5','1','2','3','4','5']);assert.equal(find('d5').shape,'d10');assert.deepEqual(find('d7').preset.labels,['1','2','3','4','5','6','7','1','2','3','4','5','6','7']);assert.equal(find('d7').shape,'d14');
});
test('unavailable nonnumeric dice terms are skipped without failing numeric dice',()=>{
  const b=boot({terms:{}});b.fire();assert.equal(b.presets.length,28);assert.ok(b.presets.every(x=>!['dc','df'].includes(x.preset.type)));assert.equal(b.logs.filter(x=>x.level==='warn').length,4);
});
test('incomplete or absent required API fails clearly without partial registration',()=>{
  const b=boot({apiOverrides:{addDicePreset:undefined}});b.fire();assert.equal(b.systems.size,0);assert.ok(b.logs.some(x=>x.level==='error'));const c=boot();c.fire(null);assert.equal(c.presets.length,0);
});
test('failed Old system registration does not block Realms',()=>{
  const b=boot({failSystem:'zantor'});b.fire();assert.equal(b.systems.size,1);assert.ok(b.systems.has('zantor-realms'));assert.equal(b.presets.length,16);
});
test('one failed preset does not abort its neighbors or the other system',()=>{
  const b=boot({failPreset:'zantor:d6'});b.fire();assert.equal(b.presets.length,31);assert.ok(b.presets.some(x=>x.preset.system==='zantor-realms'&&x.preset.type==='d6'));assert.ok(b.logs.some(x=>x.level==='error'));
});
test('asynchronously rejected colorsets are caught without blocking presets',async()=>{
  const b=boot({rejectColors:true});b.fire();await flush();assert.equal(b.presets.length,32);assert.equal(b.logs.filter(x=>x.level==='error'&&String(x.args[0]).includes('Failed registering colorset')).length,4);assert.equal(b.logs.filter(x=>String(x.args[0]).includes('Registered colorset')).length,0);
});
test('synchronous colorset failures are isolated',async()=>{
  const b=boot({throwColors:true});b.fire();await flush();assert.equal(b.presets.length,32);assert.equal(b.colorsets.length,4);assert.equal(b.logs.filter(x=>x.level==='error').length,4);
});
test('failed texture loads log an error and allow remaining textures/themes',async()=>{
  const b=boot({failTexture:'zr_arcane_sigil'});b.fire();await flush();assert.equal(b.textures.length,3);assert.equal(b.colorsets.length,4);assert.ok(b.logs.some(x=>x.level==='error'&&String(x.args[0]).includes('texture zr_arcane_sigil')));
});
test('extra dice default failure is nonfatal',()=>{
  const b=boot({failExtra:true});b.fire();assert.equal(b.presets.length,32);assert.ok(b.logs.some(x=>x.level==='warn'&&String(x.args[0]).includes('showExtraDice')));
});
test('missing optional material callback warns while retaining both systems',()=>{
  const b=boot({noMaterialCallback:true});b.fire();assert.equal(b.presets.length,32);assert.ok(b.logs.some(x=>x.level==='warn'&&String(x.args[0]).includes('per-die colors disabled')));
});
test('registration requires no Foundry game/document/settings globals',async()=>{
  const b=boot();assert.equal('game'in b.context,false);b.fire();await flush();assert.equal(b.presets.length,32);assert.equal(b.logs.filter(x=>x.level==='error').length,0);assert.equal(b.handlers.size,0);
});
test('all registered model/texture paths are included and resolve',async()=>{
  const b=boot();b.fire();await flush();for(const {preset}of b.presets){if(preset.modelFile)assert.ok(fs.existsSync(new URL('../'+preset.modelFile.replace('modules/zft-dice/',''),import.meta.url)));}
  for(const {data}of b.textures)assert.ok(fs.existsSync(new URL('../'+data.source.replace('modules/zft-dice/',''),import.meta.url)));
});
