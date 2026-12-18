# ZFT Dice 14.0.0-dev.1 development handoff

## Polyhedron import checkpoint, December 18, 2026

The standalone pack is `zr-realms-dsn-v1.0.0-dev.3.zip`. The working source baseline is `c35089757b4b05cc8576f6cd8c1adb5e28005cd7`. Preserve both Dice So Nice systems, all 18 original GLBs, the three textures, the manifest and the existing module packaging workflow. No helper module is needed. Never delete the imported models when removing the helper.

### Local pack build

Use a clean checkout on Linux with Python 3.11 or later and Node 24.24.0. Install P052 Roman and Liberation Sans Regular at the paths checked in `polyhedron/export.cjs` (Debian packages fonts-urw-base35 and fonts-liberation). Provide the original trusted Dice So Nice 6.4.6 and Polyhedron 1.0.0 ZIPs including source maps. The builder checks the exact archive hashes in `build.py` before executing selected upstream code in a temporary directory. A repack or version change requires reviewing those sources and the validation probe first.

Run from the repository root with an empty output location. The builder refuses to overwrite the ZIP.

```sh
npm install --prefix polyhedron --no-save --no-package-lock @napi-rs/canvas@0.1.100
python3 polyhedron/build.py /path/to/dice-so-nice.zip /path/to/polyhedron-3d-dice.zip
```

Keep node_modules, the original archives, generated models and build ZIP local. The pack is for local testing. Third party asset redistribution rights have not been verified. Only the source definitions and tooling belong in this checkpoint.

### Preservation and tests

The build reads the existing colorsets, palette and artwork. It uses original geometry and texture coordinates, preserves the Hexbound border crop and shares one byte-identical dc.glb. The four stable IDs in `polyhedron/dice-set.json` allow reimport. The individual manifests are generated from the combined one.

A clean staged build reproduced all 36 extracted files byte for byte, including the 29 unique GLB files. The validator uses selected Polyhedron parser and orientation functions with a simulated environment. It checked 72 result orientations per set through both combined and separate manifests. ZIP timestamps and ordering can differ.

The owner reported good visual results for the numbered dice. Polyhedron 1.0.0 discards df model entries. Each base theme supplies the native Fate die and any uncovered shapes. Full color Fate decals remain experimental and are excluded. Live acceptance of the combined dev.3 import, Fate styling, save and reload, and another client's view is pending. Check the d4 tip, percentile tens, coin faces and Fate symbols against chat. To roll back, reimport the previous packs from their original paths. No release or deployment accompanies this checkpoint.


Prepared December 2, 2026, America/New_York. Local V14 test candidate; not live verified or released.

## Baseline

Existing `LuvacZantor/zft-dice/develop-v14` and `main` both point to `0160ecccc0430c077e2b7d1170565d43bdbecd71`, a documentation-only commit above last runtime source `fbfa00a94e67bf3283f4bf8dcb3ea87452326b16`, version 1.4.2. The `package/zft-dice-1.2.1` branch is historical packaging, not the source baseline. Main's published 1.4.2 tag/history is retained. Actual installed V13/V14 package bytes were not inspected.

The original complete tree has 25 files, 40,439,543 bytes, including 18 GLB models and three 256x256 WebP textures. Original Git blob identities and sizes were verified against the current connector tree. No preexisting tests, handoff, status page or build recipe was present. Runtime boundary is the single script plus its literal model/texture paths. No CSS, templates, content packs, socket, external public JS API or world/user settings are owned by ZFT Dice.

## Dice So Nice 6.4.5 audit

Read pinned upstream tag 6.4.5, annotated tag `cd3d916a1eb7e583e802a1294076a6e68bdb524f`, source commit `b365efc7433eb2db2ccbd91da2029ac6c8b78ed5`. Its manifest requires Foundry 14 and declares verified 14.370; that is upstream metadata, not a local 14.371 rendering result.

Reviewed Dice3D, DiceSystem, DiceFactory, DicePreset, DiceDefaultPresets, colors, startup/preload and the matching customization/system/model/hook docs. Used APIs remain present: diceSoNiceReady, addSystem, addDicePreset(data, shape), addTexture, addColorset, showExtraDiceByDefault, getLoadedDiceSystems and registerProcessMaterialCallback(diceType, material, appearance).

DSN's 6.x role/default redesign treats every non-default legacy addSystem mode as a basic-role default. Using supported `preferred` instead of the old undocumented `force` produces the same role-default calls in exact 6.4.5 methods. Both registrations remain ordered Old then Realms, preserving the original default behavior. No new damage-role configuration or saved-flag migration is introduced.

addColorset is async, though it stores the theme synchronously before font loading. Original synchronous try/catch could miss rejected Promises. The narrow helper now catches both synchronous throws and later rejection while preserving immediate registration. All presets remain synchronous for DSN's preload pass. The material callback signature and mutable material.color.set path remain compatible; no GLB/texture conversion or shader rewrite is needed.

## Preservation and changes

All original binary files are unchanged, including chanced2c/chanced6f even though they are not currently referenced. Both IDs `zantor` and `zantor-realms`, display names, texture/colorset IDs, all labels/shapes, 13 Rainbow mappings and custom d2/dc/df materials remain unchanged. No roll calculation, world/Actor/Item data, permission, user flag or DSN appearance setting is changed directly. No ZFT Tools dependency/integration is added. Chat Bubbles and Raised Hands are being handled by other owner-directed chats.

Changed runtime paths: module.json and scripts/zft-dice.js. README is updated; LICENSE preserved. Supporting additions: CHANGELOG, provenance, docs, tests, tools. Full inclusion list is tools/package-files.json. The first candidate is now checkpointed on `develop-v14`; the commit containing this handoff is its source checkpoint. Main and the original V13 refs/history are unchanged. No merge, tag, release or deployment accompanies it.

The delivered test ZIP has SHA-256 `ca8458019b87fe255e4068f6093ccfbaecb19880888b243b384c6278ee692238`. Runtime code, tests and all assets were checked against that ZIP before committing. Only README, this handoff and changelog were then updated to record repository status. The immutable BUILD-PROVENANCE.json retains the original pre-commit build facts; its local/uncommitted fields are historical. Rebuilding this checkpoint produces documentation differences from the delivered test ZIP. Do not publish a newly modified binary under the same prerelease number.

## Validation and next action

20 offline regression tests pass. The separate tools/probe-dsn.mjs executes selected exact vendor class methods with mocked Foundry, graphics, loaders, fonts and role registry; both original 1.4.2 and candidate produce identical preset/theme/texture/role-default outputs. It confirms all 32 presets, four themes, three textures, 13 Rainbow tints, untinted coin/Fate models and retained saved user appearance. This is not WebGL, physics or full Foundry acceptance.

GLB v2 containers, embedded JSON/buffer bounds and external URI absence were checked; WebP files decoded/verified. Packaging checks every original asset SHA-256, paths, JSON, syntax, versions, complete file inventory, ZIP CRC/layout and extracted code tests. No installed asset deletion, seeding or content migration.

Target stays Foundry 14.371 / D&D5e 6.1.1 / DSN 6.4.5, with the migration automation pins unchanged. Owner already confirmed DDBI completed spells, items and monsters. No live server operation was performed. Owner installs only into independent V14, runs TEST-PLAN.md and reports graphics/results. Do not mark migration module 3 accepted from static checks. Any later zft-dice/develop-v14 or ZRI status/evidence write requires separate approval of repository, branch, paths and operation.

Rollback: keep the previous V14 module folder and DSN user configuration/appropriate V14 backup before installing. Revert only V14 files/settings if required. No schema migration is added. Never install this V14-only candidate into V13; original V13 refs/assets remain intact.
