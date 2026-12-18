# ZFT Dice 14.0.0-dev.1

## Polyhedron manual imports

The [Polyhedron pack](polyhedron/README.md) contains the four Zantor's Realms looks as a separate manual import workflow. Use the generated pack with Polyhedron 1.0.0. It works independently of the ZFT helper module and Dice So Nice at runtime. Keep the extracted models under Foundry User Data in `Data/dice/zr-realms-dsn/`.

The [development handoff](docs/DEVELOPMENT_HANDOFF.md) covers the local build, checks and Fate die limitations. The module version and installation instructions below still apply to Dice So Nice.


Complete V14 test candidate. Target: Foundry 14.371 and Dice So Nice 6.4.5; intended test-world system D&D5e 6.1.1. This is a system-independent graphics pack. Live Foundry rendering/acceptance is pending, so the manifest does not yet claim a verified V14 build.

Based on existing `develop-v14@0160ecccc0430c077e2b7d1170565d43bdbecd71`, the preserved V13 version 1.4.2. All 18 GLB models and three WebP textures remain byte-identical. Both system names/IDs, four themes, label/shape maps and Rainbow colors are retained. No ZFT Tools dependency, extra toolbar or changes to rolling mechanics are added.

V14 changes use an ES module entrypoint, supported DSN registration mode and observed colorset Promises. DSN 6.4.5's selected actual registration/material methods produce the same visual definitions and basic-role defaults as the original. User appearance flags are not rewritten. See [provenance](BUILD-PROVENANCE.json), [handoff](docs/DEVELOPMENT_HANDOFF.md) and [test plan](docs/TEST-PLAN.md).

## Development standards

Zantor's Realms maintains its authoritative Foundry module development, validation, compatibility, and release policies in a centrally managed, private ZFT standards repository. New feature development is **Foundry V14-first**; the existing version numbers, supported environments, and release history documented here remain unchanged. This documentation notice does not imply V14 compatibility for a previously V13-only build.


Custom Dice So Nice dice systems for Foundry VTT.

## Dice Presets

- `💤Zantor Old` preserves the original baked GLB dice.
- `💤Zantor's Realms` is the modern theme-driven dice system.

## Zantor's Realms Themes

- `Classic Rainbow`
  - d4 blue `#62B3FE`
  - d6 green `#38D40C`
  - d8 orange `#F0920F`
  - d10 yellow `#FFEA05`
  - d12 ivory/white `#F7F4F8`
  - d20 red `#FF0A0A`
  - d100 purple `#9F10FE`
  - optional extra die sizes extend the same palette
  - coin/d2, `dc`, and `df` intentionally retain their existing model materials
- `ZR Verdigris Sigil`
- `ZR Hexbound Slate`
- `ZR Ember Relic`

The Classic Rainbow base colors were sampled directly from the supplied classic dice-icon reference.

## Preserved v1.4.2 behavior

- Adds the `Classic Rainbow` theme under `💤Zantor's Realms`.
- Uses one Realms system and one selectable DSN Theme while assigning a fixed color by die type.
- Keeps the existing Zantor Old set unchanged.
- Keeps coin and Fate/Fudge model visuals unchanged.
- Retains the v1.4.1 synchronous preset registration fix.

## Install

1. Keep a copy of V14's existing zft-dice folder, if present, outside active modules. Retain a record/backup of the current DSN user appearance configuration.
2. Stop V14 only. Extract `zft-dice-v14.0.0-dev.1.zip` into its `Data/modules/`, replacing package files. Confirm the path is `Data/modules/zft-dice/module.json`, without double nesting. Do not delete unrelated custom files.
3. Start V14, enable Dice So Nice 6.4.5 and ZFT Dice if needed, then hard-refresh clients. Open DSN settings, select the desired preserved preset/theme, Save, and follow the live test plan.

This ZIP includes the complete module and assets. No source assembly or build tool is needed for installation. Do not install this V14-only candidate into V13. GitHub branches/releases and V13 are unchanged.

## Development validation

20 offline regression tests use Node 24.22.3: `node --test tests/contracts.test.mjs`.

The optional `tools/probe-dsn.mjs` checks an external exact DSN 6.4.5 source checkout. It executes selected vendor class methods with mocked platform, graphics, loaders, fonts and role registry; it does not certify WebGL, physics or live Foundry. No vendor code is bundled here.

Rebuild the complete deterministic manual package with Python 3 and Node 24: `python3 tools/build.py --out-dir ../dist`. The recipe validates every original asset hash and GLB container, manifest paths, JSON, syntax, versions and complete package inclusion, then tests clean extracted code. Actual WebP decoding and detailed GLB buffer validation are recorded in provenance. No pip/npm dependency is required by the module or standard builder.

The first `14.0.0-dev.1` source checkpoint is stored on `develop-v14`. Runtime code, tests and assets match the delivered test ZIP, SHA-256 `ca8458019b87fe255e4068f6093ccfbaecb19880888b243b384c6278ee692238`. README, handoff and changelog were updated for this repository checkpoint; rebuilding the source therefore differs from the original ZIP in those documentation files. Keep the original test ZIP and its build report as the install-artifact reference.

BUILD-PROVENANCE.json is the immutable as-built record from before this commit; its local/uncommitted fields describe that original build, not current repository status. Live acceptance is pending. No main merge, tag, release or deployment accompanies this checkpoint.
