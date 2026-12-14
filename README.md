# Bloomguard

**[Play Bloomguard in your browser](https://0risin.github.io/Bloomguard/)** · Tap Play to play in portrait mode. No installation needed.

Defend a tiny garden village through day and night. Guide Pip between branching raids, collect gold before it vanishes and build towers on the high ground.

[Download the offline game](https://github.com/0risin/Bloomguard/raw/refs/heads/main/Bloomguard.html) · [Watch the gameplay preview](preview.mp4)

<img src="gameplay.png" width="320" alt="Bloomguard in the fourth wave">

Open the downloaded HTML in a WebGL 2 browser. The game runs locally with no account, analytics or remote assets.

## How to play

- Tap or drag to move. Pip targets enemies automatically. Hold to boost casting.
- Run near gold to collect it. Tap a price to build or upgrade when Pip arrives.
- Place Frost near a bottleneck, then cast Nova to shatter frozen enemies.
- Build a gate from wave two. Save a tower for flying enemies that slip past.

## Development

Run `npm ci` and `npm run build` to generate `Bloomguard.html`. The source `index.html` is a build template. Run `npm test` with Chrome installed. See [the testing guide](Context/Game/CONTEXT.md) for campaign simulations and touch checks.

## Star Atlas and Christmas

Choose **Heroes** to play as Loaf, Ruby or Cocoa for free. Win the five-wave Christmas event to unlock Noël and earn 450 gold on your first victory.

Star Atlas has ten worlds of ten islands each. Each island has nine raids and a guardian duel. These 1,000 waves use seeded formations and rotating island rules. Dimension Rift mixes raiders from different worlds and changes terrain every two waves.

- Spend banked gold in Village → Guild hall or pack optional supplies. Battle gold pays for six tower tiers, repairs, extra blessing shuffles and Overdrive.
- Arc hunts fliers. Frost weakens armour. Burst the green healers before they restore their neighbours.
- Defeating enemies charges Super. Save it for the guardian, stay inside the shield ring and dash through incoming shots.
- Progress is stored locally in the same browser. Starting another expedition replaces the current run.

### Planning your next island

Village → Citadel lets you spend banked gold before a raid. Starting with 2,543 gold, you can open both watch sites for 1,750 and keep 793 for supplies. Alternatively, buy the Sanctuary for 2,400 to block the first hit each wave. The Foundry adds a second shot to tier-five and tier-six towers.

Dash through guardian shots to charge Super. Loaf gets a brief shield, Ruby restores hearts and Cocoa refreshes Frost and Nova. Check Heroes → Wings after clearing islands 1, 10, 30, 60 and 100. In the Rift, choose a relic after a win to shape the next leg of your run.

### Secret trails

Open Star Atlas and follow the chain of islands. Each world has one sleeping landmark. The map tells you which island wakes it. Look for a shimmer, tap to uncover the golden trail and open the gift for a three-wave expedition. Its guardian protects a one-time treasury reward and three extra starting coins for every future Atlas or Rift run. A trophy marks a cleared trail. You can replay it without changing your campaign record.

Your save has one active checkpoint. Finish a run before launching a side expedition if you want to keep it. Finding a trail alone never replaces your checkpoint.

### Mobile controls

Tap the crossed speaker to start audio or the music note to mute. The home language button switches between German and English. Auto in battle or pause casts Frost and Nova against groups or threats and uses a charged Super when a target is within reach. Dash and purchases stay manual. Your choices are saved in this browser.

### Field tactics

Every new run starts with one free Arc tower on a random open site. Tap an empty plot or use Build to pause a raid and choose a tower. Build is also available before picking a blessing. The wave checkpoint stores your towers, gold and blessing choices. Reloading mid-wave returns you to the start of that wave.

During a guardian duel your towers cover the arena. Enter the ring to remove the shield penalty. Two normal bolts break an enemy shot, or a critical hit breaks it at once. Frost slows enemy shots and makes them break in one hit. Walk close to a group to trigger a sweeping strike every 1.85 seconds.
