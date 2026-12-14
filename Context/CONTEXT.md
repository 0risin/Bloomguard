# Context: Bloomguard knowledge areas

One folder per area. Each holds `CONTEXT.md` (the contract: scope, inputs, check), `guide.md` (rules, traps,
recipes) and `references/` (detail, loaded on demand). Read the area's `CONTEXT.md` first, then only the inputs it
names. New area: copy `~/dev/git/home/templates/area/` to `Context/<area>/`, add a row here and a line in
AGENTS.md's route table (skill `context-areas`). Areas grow from work: start with the two or three you need.

| Area | Job | Code it governs (first globs) |
|---|---|---|
| Game | Game and standalone export | *.js, *.mjs, index.html, balance.json |
