"""Build the standalone pack in a temporary directory. Requires the two original ZIPs."""
from pathlib import Path
import hashlib, json, shutil, subprocess, sys, tempfile, zipfile

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
NAME = 'zr-realms-dsn'
DSN = '2fabb90b96fd9d2a28250388cdd32f1b0d1de1d57a902aedf51b2e91e9d44662'
POLY = '14dd22a33e4cc24ca5ff499d2ee67384765aa630777450b0e960a7415dba5813'


def sources(path, digest, key):
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Unexpected ZIP version or content: {path}')
    with zipfile.ZipFile(path) as z:
        data = json.loads(z.read(key))
    return {Path(k).name: v for k, v in zip(data['sources'], data['sourcesContent'])}


def prepare(tmp, dsn, poly):
    src = sources(dsn, DSN, 'dice-so-nice/main.js.map')
    check = sources(poly, POLY, 'polyhedron-3d-dice/index.js.map')
    with zipfile.ZipFile(poly) as z:
        (tmp/'poly.js').write_bytes(z.read('polyhedron-3d-dice/index.js'))
    (tmp/'ImportDialog.js').write_text(check['ImportDialog.js'])
    with zipfile.ZipFile(dsn) as z:
        for ext in ('webp','json'):
            (tmp/f'pbr.{ext}').write_bytes(z.read(f'dice-so-nice/textures/pbr-maps.{ext}'))
    for key in ('three.core.js','DiceModels.js'):
        (tmp/key).write_text(src[key])
    (tmp/'package.json').write_text('{"type":"module"}')
    (tmp/'localPreset.mjs').write_text('\n'.join(src['DicePreset.js'].splitlines()[3:]))
    # Load only the geometry and material paths. No Foundry client or worker is started.
    colors = src['DiceColors.js']
    factory = src['DiceFactory.js']
    shim = """import {DicePreset,D4_TRIPLET_VALUES} from './localPreset.mjs';
import {DICE_MODELS} from './DiceModels.js';
const ShaderUtils={}, Hooks={callAll(){}}, game={dice3d:{box:{anisotropy:4}}};
"""
    scale = colors[colors.index('export const DICE_SCALE'):colors.index('export class DiceColors')]
    body = factory[factory.index('import {\n\tMixOperation'):].replace("from 'three';","from './three.core.js';")
    (tmp/'factory.mjs').write_text(shim+scale+body)
    code = (REPO/'scripts/zft-dice.js').read_text().split('function hasDiceTerm')[0]
    (tmp/'styles.cjs').write_text(code+"""
require('fs').writeFileSync('styles.json',JSON.stringify({
    styles:[...STATIC_REALMS_COLORSETS,...REALMS_COLORSETS],colors:CLASSIC_RAINBOW_COLORS
}));
""")
    for file in (REPO/'assets/textures').glob('zr-*.webp'):
        shutil.copy(file,tmp)
    for file in ('validate.mjs','export.cjs'):
        shutil.copy(HERE/file,tmp)


def build(tmp, destination):
    pack = tmp/NAME
    (pack/'models').mkdir(parents=True)
    shutil.copy(REPO/'assets/dc.glb',pack/'models/coin.glb')
    for file in ('README.md','dice-set.json'):
        shutil.copy(HERE/file,pack)
    shutil.copy(REPO/'LICENSE',pack)
    def node(*args):
        subprocess.run(['node',*args],cwd=tmp,check=True)
    node('styles.cjs')
    styles = json.loads((tmp/'styles.json').read_text())['styles']
    records = json.loads((pack/'dice-set.json').read_text())['sets']
    if len(records)!=4 or {r['id'] for r in records}!={s['name']+'-dsn' for s in styles}:
        raise ValueError('Theme inventory changed')
    for idx in range(len(styles)):
        node('export.cjs',str(idx))
    for record in records:
        (pack/(record['id'][3:-4]+'.json')).write_text(json.dumps(record,indent=2)+'\n')
    for file in sorted(pack.glob('*.json')):
        node('validate.mjs',str(file.relative_to(tmp)))
    if len(list(pack.rglob('*.glb')))!=29:
        raise ValueError('Expected 28 dice plus one shared coin')
    with zipfile.ZipFile(tmp/'output.zip','w',zipfile.ZIP_DEFLATED) as archive:
        for file in sorted(pack.rglob('*')):
            if file.is_file():
                archive.write(file,file.relative_to(tmp))
    with zipfile.ZipFile(tmp/'output.zip') as archive:
        if archive.testzip():
            raise ValueError('ZIP integrity error')
    with destination.open('xb') as out:
        out.write((tmp/'output.zip').read_bytes())
    print(destination)


if __name__=='__main__':
    if len(sys.argv)!=3:
        sys.exit('Usage: python3 build.py dice-so-nice.zip polyhedron-3d-dice.zip')
    with tempfile.TemporaryDirectory(dir=HERE) as temp:
        prepare(Path(temp),Path(sys.argv[1]),Path(sys.argv[2]))
        build(Path(temp),Path.cwd()/'zr-realms-dsn-v1.0.0-dev.3.zip')
