# Changelog

## 14.0.0-dev.1

- Initial Foundry V14 candidate from the existing 1.4.2 implementation.
- Target Foundry 14.371 and Dice So Nice 6.4.5; system independent, acceptance world D&D5e 6.1.1.
- Use an ES module entrypoint to isolate constants from other packages.
- Use DSN's supported `preferred` mode in place of `force`. Exact 6.4.5 source probing confirms identical basic-role defaults for both systems and no saved user-appearance mutation.
- Observe colorset registration Promises so asynchronous failures are logged; retain synchronous preset registration before DSN preload.
- Preserve both system IDs/names, all 32 presets, four colorsets, three textures, original labels/shapes, per-die Rainbow colors and coin/Fate materials.
- Preserve all 18 original GLB and three WebP files byte-for-byte, including two unreferenced legacy models. No asset optimization/removal.
- Add provenance, 20 offline regression tests, an exact-upstream API probe, complete deterministic packaging and a live test plan.
- First source checkpoint committed to develop-v14 after delivery of the test ZIP. Runtime/tests/assets match that artifact; README/handoff/changelog record checkpoint status. No main merge, tag, release, live installation, V13 change or content migration. Live V14 graphics acceptance pending.

## 1.4.2 reference

Original implementation at runtime commit `fbfa00a94e67bf3283f4bf8dcb3ea87452326b16`, followed by documentation-only HEAD `0160ecccc0430c077e2b7d1170565d43bdbecd71`. Existing published tag remains unchanged. See the preserved source commit and BUILD-PROVENANCE.json for the original full tree and hashes.
