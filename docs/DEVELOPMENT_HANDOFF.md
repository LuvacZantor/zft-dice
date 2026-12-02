# ZFT Dice 14.0.0-dev.1 development handoff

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
