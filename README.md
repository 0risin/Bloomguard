# Bloomguard

**[Play Bloomguard in your browser](https://0risin.github.io/Bloomguard/)** · Tap Start to play in portrait mode. No installation needed.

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
