# ZFT Dice 14.0.0-dev.1 live test plan

Prerequisites: independent Foundry 14.371, D&D5e 6.1.1, Dice So Nice 6.4.5 active; retain migration pins. No ZFT Tools requirement. Importing was owner-confirmed complete. Keep the existing V14 module directory and a record/backup of the user's DSN configuration. All cases remain NOT TESTED until observed in Foundry.

Expected module log contains `[ZFT]` and `v14.0.0-dev.1 | ZFT Dice module script loaded`, followed by successful system/preset/theme registration. No missing assets, model-load failures, rejected theme Promises or material callback errors. Missing optional Coin/Fate terms may be explicitly skipped with a warning rather than force-registered.

| Case | Action | Expected result |
| --- | --- | --- |
| D01 | Load world with DSN and ZFT Dice, open DSN settings | Both preserved presets `💤Zantor Old` and `💤Zantor's Realms` available. Existing saved choices retained; no forced reset. |
| D02 | Select Realms for the relevant Basic appearance scope and choose ZR Classic Rainbow; Save | Existing d4 blue, d6 green, d8 orange, d10 yellow, d12 ivory, d20 red, d100 purple. Check any intentional per-die/role override before diagnosing a color mismatch; do not reset all user settings. |
| D03 | Roll standard d4/d6/d8/d10/d12/d20 and percentile dice | Models render, animate and stop; visible results agree with chat, no duplicated dice/rolls. d100 tens are purple; its units follow existing d10 coloring. |
| D04 | Roll optional d5/d7/d14/d16/d24/d30 when available | Existing shapes, labels and extra-dice visibility retained; results agree with chat. |
| D05 | Select each Realms textured theme | Verdigris Sigil, Hexbound Slate and Ember Relic show their original textures/material directions; no missing textures/white fallback/console failures. Native DSN lighting may differ from the older renderer; record observed visual differences. |
| D06 | Choose Zantor Old and roll standard plus extra dice | Original baked GLBs and materials intact; no Rainbow tint applied to Old. |
| D07 | Test d2/coin and Fate/Fudge where system terms exist, with Rainbow and Old | Existing model/material visuals retained; no forced tint, unsupported term registration or wrong result. |
| D08 | Reload and test separate GM/player clients | Each saved user/role appearance retained; module does not push one user's configuration to others. |
| D09 | Representative D&D5e attack/save/damage roll under pinned automation stack | DSN displays the same custom style while system/automation own results, chat and timing; no roll alteration or duplicate animation. |
| D10 | Compare DSN preview, actual throw and optional persistent dice | No broken scales, unreadable faces or stale material caches. Confirm settings still open normally. |

Record world/client role, Core/system/DSN versions, module/archive hash, selected system/theme/scope, roll formula, screenshot/console evidence and PASS/FAIL/NOT TESTED. Initial test: D01-D03 and D06. Live acceptance is separate from the 20 offline tests and selected upstream contract probe. Stop and retain evidence if graphics or displayed results are wrong; do not overwrite V13 to troubleshoot.
