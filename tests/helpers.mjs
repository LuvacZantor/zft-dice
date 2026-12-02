import fs from 'node:fs';
import vm from 'node:vm';

export const source=fs.readFileSync(new URL('../scripts/zft-dice.js',import.meta.url),'utf8');
export const plain=value=>JSON.parse(JSON.stringify(value));
export const flush=()=>new Promise(resolve=>setImmediate(resolve));

export function boot(options={}) {
  const handlers=new Map(),systems=new Map(),presets=[],textures=[],colorsets=[],events=[],logs=[];
  const Hooks={once(event,fn){handlers.set(event,fn);}};
  const callbacks=new Map();
  const dsn={
    showExtraDiceByDefault(value){events.push(['extra',value]);if(options.failExtra)throw Error('default failed');},
    addSystem(system,mode){if(system.id===options.failSystem)throw Error('system failed');systems.set(system.id,{...system,mode,registerProcessMaterialCallback(fn){callbacks.set(system.id,fn);}});events.push(['system',system.id]);},
    addDicePreset(preset,shape){if(`${preset.system}:${preset.type}`===options.failPreset)throw Error('preset failed');presets.push({preset:plain(preset),shape});events.push(['preset',preset.system,preset.type]);},
    addTexture(id,data){textures.push({id,data:plain(data)});events.push(['texture',id]);if(id===options.failTexture)return Promise.reject(Error('texture failed'));return options.textureGate??Promise.resolve();},
    addColorset(data){colorsets.push(plain(data));events.push(['colorset',data.name]);if(options.throwColors)throw Error('sync colorset failure');return options.rejectColors?Promise.reject(Error('async colorset failure')):Promise.resolve();},
    getLoadedDiceSystems(){return systems;}
  };
  if(options.noMaterialCallback)dsn.getLoadedDiceSystems=()=>new Map();
  Object.assign(dsn,options.apiOverrides??{});
  const context=vm.createContext({Hooks,CONFIG:{Dice:{terms:options.terms??{c:class Coin{},f:class FateDie{}}}},console:Object.fromEntries(['log','warn','error'].map(level=>[level,(...args)=>logs.push({level,args})]))});
  vm.runInContext(options.source??source,context,{filename:'scripts/zft-dice.js'});
  function fire(value=dsn){const callback=handlers.get('diceSoNiceReady');handlers.delete('diceSoNiceReady');return callback?.(value);}
  return {dsn,context,handlers,systems,presets,textures,colorsets,events,logs,callbacks,fire};
}
