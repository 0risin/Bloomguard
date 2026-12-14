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
