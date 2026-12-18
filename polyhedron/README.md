# Zantor’s Realms for Polyhedron 1.0.0

Manual import version 1.0.0-dev.3

Extract zr-realms-dsn into Data/dice/. In Manage Imported Dice, use Import Dice Set and enter `dice/zr-realms-dsn/dice-set.json` in Dice Set File. Leave the other fields blank. The four individual JSON files are alternatives to the combined import.

This updates the same four DSN import IDs in the world. It also works after removing the earlier imports. Keep the folder in place. Reopen My Dice and select a set from Imported. If Fate already has its own look, clear that override to inherit the set theme. Check a Fate roll with /r 4df and compare the symbols with chat.

Polyhedron ignores df models in its manual importer. These built in base themes supply the native Fate die and any other uncovered shapes. They also provide fallback styling if a model fails to load.

* Classic Rainbow uses Lime Rubber Ball
* Hexbound Slate uses Gunsmith's Grey
* Ember Relic uses Druid's Heartwood
* Verdigris Sigil uses Verde Antique

Every numbered GLB and the shared dragon and spade coin are unchanged from dev.2. The same ZFT artwork, cropped Hexbound border and P052 Roman and Liberation Sans font substitutions remain. No separate numbered coin or legacy Zantor Old set is included. No module installation or code changes required. For local testing. ZFT license applies to ZFT content. Third party assets retain their original terms.

Offline parser and orientation checks passed. Live Foundry rendering remains unverified. To restore dev.2, reimport the earlier packs from their original folders.
