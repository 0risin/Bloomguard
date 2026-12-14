# Bloomguard

A touch-first magical garden defense game

Product intent: `PRODUCT.md`. Global rules (home repo `global/AGENTS.md`) already apply; this file adds what is
specific to this repository. Knowledge lives in `Context/<area>/`: read the area's `CONTEXT.md`, then only the
inputs it names. Explore with `filegraph` / `codegraph`, not whole-tree greps.

## Route by task

| Task touches | Read |
|---|---|
| Gameplay, visuals, sound, packaging | Context/Game/CONTEXT.md |

## Stack and commands
JavaScript with Three.js, Web Audio, esbuild and Playwright. Run npm ci, npm run build, npm test. Use npx prettier --check *.js *.mjs for formatting. Chrome must be installed for testing.

For the release checks and repeatable capture tools, see Context/Game/CONTEXT.md. Keep testGame hooks out of the shipping bundle.
