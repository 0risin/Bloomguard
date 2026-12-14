# Game
Read game.js and balance.json for state, controls and tuning. Encounters are in encounters.json and encounters.js. Routes live in lanes.js, behavior in raids.js. For visuals read world.js then the relevant renderer in actors.js, terrain.js, relief.js, buildings.js, artillery.js, spoils.js, gate.js, ambience.js or polish.js. Sound lives in audio.js. index.html and skin.css are inputs to build.mjs.

## Commands
- npm run build bundles Bloomguard.html offline. Edit source, never the generated HTML.
- npm test uses Chrome touch emulation and fifteen seeded campaigns plus gameplay-proof.mjs for isolated mechanics. Test-only controls live in test.html.
- npm run journey plays the shipping HTML using touch, checks gold collection, and reloads at two different checkpoints. Allow a minute.
- npm run trials compares six normal strategies and two Eclipse scenarios on 24 seeds each and writes trials.json. Allow a minute.
- npm run trials -- --calibrate checks five Eclipse settings with and without village upgrades across eight seeds. It leaves trials.json untouched.
- npm run review captures the screens, checks panel bounds and samples frame timing at four waves. Chrome desktop measurements only.
- npx playwright install ffmpeg prepares the video recorder. npm run preview records three scripted boss encounters with Web Audio into preview.mp4. Allow two minutes.

## Checks
Project tap targets and the HUD in the same 400 by 680 logical canvas. Both use relief.js. World projectiles already store absolute height, while screen() adds ground height.
Use data-id for button actions and id for passive counters. Parse the entire numeric suffix or card 10 selects card 0.
Test dash damage separately from automatic bolts. Compare changes in progress for speed checks because enemies spawn partway along the approach.
Keep coin credit in scoop(). Kill effects create collectibles. The production journey checks a reload cannot duplicate the wave reward.
Draft selection has its own random stream. Particle counts and combat actions must not change the initial seeded offers.
The public main branch uses a snapshot with GitHub noreply attribution. Keep local author metadata private when publishing updates.

## Browser release
Run `sh publish-pages.sh` after updating public main. It serves the bundled Bloomguard.html as index.html on gh-pages.
Run `node journey.mjs https://0risin.github.io/Bloomguard/` to test the live game with touch emulation.

## Star Atlas
- Edit atlas.json for island contracts, permanent ranks, combat tuning and world paths. atlas.js generates encounters from the saved seed. The map selects a road and terrain cache entry, while season selects relief and lighting. Repeated tower kinds need separate artillery rigs per slot.
- Keep the v1 save key. The bank buys outfits, guild ranks and optional expedition supplies. The battle purse pays for towers, paid reshuffles and Overdrive. Only advancing the frontier awards the first-clear bonus.
- npm run atlas checks the generated schedules, old saves, spending, touch controls, biome rendering and seeded combat. FULL=1 npm run atlas simulates one strategy on every island. CAPTURE=1 saves phone screenshots. After deployment run node atlas-proof.mjs https://0risin.github.io/Bloomguard/ in a fresh browser context.
- Preserve the original five outfit indices, followed by shop outfits, then Loaf, Ruby, Cocoa and Noël. Fresh saves start with Loaf. The Christmas event has its own five-wave limit and first-win reward. Test holiday and rift checkpoints separately from classic progress.
- Loaf and Noël share a sculpted jaw and almond eyes in actors.js. Keep the eye surfaces on the blink pivot and the muzzle on the head.
- Ruby shares the eyelid mesh with Loaf. Her brows and hair are tapered curves in head coordinates. Keep the white of each eye in the blinking mesh.
- Ruby uses a chin-to-crown profile in actors.js. Fit facial features to the changing depth of each section and check the tilt in Heroes.
- Tune Citadel plots, guardian patterns, elites, road variants and wing milestones in frontier.json. Atlas map IDs start at 3 and encode world plus variant times world count. Use worldOf for palettes and the full ID for terrain caching.
- Restore extra pads by watch identity, since either plot can be bought first. Keep wing selections independent of outfit IDs. A Rift victory saves the next portal and outstanding relic choice until departure.
- Compare FULL=1 npm run atlas with FULL=1 CITADEL=1 npm run atlas for the same scripted strategy across all 100 islands with scaled progression and either empty or maxed plots. This measures upgrade impact, not human win rates.
- Home and Village start open the first uncleared Atlas island via prepare. Classic has its own action and best score. Campaign progress counts cleared waves, with frontier as the floor for older saves. Keep draft checkpoints inclusive and active wave checkpoints exclusive.
- npm run atlas checks the home route from a Classic victory, restoring both modes, world boundaries, the final island and completion. npm run journey still exercises Classic economy and draft restoration.
- trails.json uses Atlas world order. Each map has ten island positions and one landmark in a 100 × 76 view. Each world row holds the trail title, icon, guard name, special, trait, local gate, land, sea, tempo, lead and notes. Audio changes at page and battle transitions.
- save.paths records discoveries and save.trophies guards first-win rewards by world. A secret checkpoint uses the gate island for difficulty, never for campaign progress. Apply guardian recovery only when picking the last draft card.
- TRAILS=1 npm run atlas simulates one strategy on each side expedition. Normal atlas checks include a locked landmark, persistent discovery, a resumed trail and isolated reward and replay fixtures for every world.
- Run node mobile-proof.mjs after npm test for German coverage, viewport bounds, Chrome touch audio, interruption recovery, preference persistence and opening counts. Pass a live URL for the production checks. CAPTURE=1 saves the German screens.
- The sound button enables a suspended or unopened context before it can mute. Keep the gesture unlock handler away from that button. German text is in de.json, with browser translation disabled. Check bonus descriptions against gameplay formulas when changing balance.
- opening.json rows give the last affected wave, available regular pads, extra units per reinforcement group and delay multiplier. Atlas counts waves across islands. Keep all pads in checkpoints and expose built sites and purchased watches. Auto shares manual cast logic, leaving movement and purchases to the player.
- tactics.json tunes the free starter, duel support, shard durability and melee timing. Towers reach the guardian from any plot. The shield reduces tower damage again while the player is outside it. Frost scales projectile movement, turn rate and lifetime together.
- Empty plots have a null kind. Keep kind, watch identity and level together in checkpoints. Legacy occupied plots infer kind from their original slot. The artillery cache key includes both plot and kind. Preserve draft offers and rerolls when returning from planning or reloading.
- npm run journey buys Frost on the empty site and upgrades the random starter between waves. npm test isolates shield support, projectile hits, frozen travel and sweep recovery. Use CAPTURE=1 npm run journey for the picker screens.
