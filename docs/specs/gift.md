Ship a single offline HTML file. Test portrait touch, automatic and directed fire, music unlock, ability cooldowns, boss waves, defeat, victory, persistent rewards and replay. Avoid accidental taps through reward screens and pause on backgrounding. Device audio and personal enjoyment need human evaluation.

## 3D campaign milestone
Goal: make terrain, hero movement, resource collection and crowd behavior change player decisions.
Implemented: Three.js campaign with a day cycle, animated hero and towers, region-specific branches, off-road pursuit, physical pickups, gate defense, persistent progress and challenge mode.
Verification entry points: Context/Game/CONTEXT.md lists automated commands. The preview uses a test harness. No private play sessions were recorded.
Remaining human question: would a player voluntarily replay, which decision did they enjoy, and what confused them? A physical phone playtest can answer this. Scripted victories do not measure that preference.

## Release checks
The production touch journey runs at 390 × 844 CSS pixels in desktop Chrome. It uses no test controls. The review samples 60 consecutive animation frames at each of waves 1, 4, 8 and 12 at 400 × 680. These are brief desktop measurements, not sustained physical-phone benchmarks.

trials.json includes the summary and raw rows. The simulator advances the real combat update at 30 Hz, with scripted decisions every nine steps and fixed blessing priorities. It does not wait on menus or use player reaction times. It tracks 24 initial seeds for each of the following policies.

| Policy | Input |
|---|---|
| 0 | Choose blessings, otherwise idle |
| 1 | Hold near the road and fund affordable towers |
| 2 | Also cast Nova on crowds and Frost on late threats |
| 3 | Add curse avoidance and star pickups |
| 4 | Pair the two spells when facing crowds or bosses |
| 5 | Also collect coins, repair towers and fund the gate |
| 6 | Use strategy 5 in Eclipse without village upgrades |
| 7 | Use strategy 5 in Eclipse with every village upgrade |

This is a balancing check. It uses internal state, including positions and enemy progress, and can react more consistently than a first-time player. Some seeds informed tuning. The results are descriptive and cannot establish enjoyment, replay intent or a causal effect for a single mechanic.

## Star Atlas expansion
Preserve v1 saves and the original campaign. Add a connected 1,000-wave atlas in ten-wave expeditions, biome-specific paths, fusion runs, duel bosses, economy and mastery. Check map generation, progression boundaries, spending and combat in Chrome before publishing.

## Frontier update
Give raids and the bank lasting stakes. Add permanent base specializations, elite squads, hero-specific combat, biome route variants, selectable rift rewards and new boss rules. Compare automated outcomes with the prior 87 wins and zero pre-boss defeats across 100 islands. Preserve hero IDs and existing saves.

Atlas trails. Give each biome a connected map, a discoverable landmark, a short optional duel expedition and a one-time permanent reward. Preserve campaign totals and checkpoint identity. Match the map, battle palette, signature enemy and music to the same world index.

Mobile comfort. Unlock sound on an intentional gesture, recover from interruptions, persist mute and offer native German without browser rewriting. Thin opening campaign and Classic raids, stage construction and reduce repairs. Auto casts charged abilities without moving the hero or spending gold.

Field tactics. Start each expedition with one free random-site tower. Empty sites accept any tower during combat or draft planning. Preserve legacy tower kinds, upgrades and draft offers. Keep guardian patterns while restoring tower support, destructible projectiles and a slow close-range sweep.
