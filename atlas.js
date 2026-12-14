import trails from "./trails.json" with { type: "json" };
import A from "./atlas.json" with { type: "json" };
import { encounter } from "./encounters.js";
import { F, raid } from "./frontier.js";
export const count = A.nodes * A.worlds.length;
export function contract(run) {
  return A.contracts[
    (run.node + (run.rift ? run.seed : 0)) % A.contracts.length
  ];
}
export function plan(run, wave) {
  const n = run.node;
  let seed = run.seed + wave * 7919 + n * 104729;
  const roll = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const world = run.holiday
    ? 2
    : run.rift
      ? (run.seed + n + Math.floor((wave - 1) / 2)) % A.worlds.length
      : Math.floor(n / A.nodes);
  const other =
    run.rift || contract(run)[2].mix
      ? (world + 1 + Math.floor(roll() * (A.worlds.length - 1))) %
        A.worlds.length
      : world;
  const [name, , , season, , trait, boss] = A.worlds[world];
  const mix = A.worlds[other][5];
  const duel =
    wave ===
    (run.secret ? trails.waves : run.holiday ? A.winter.waves : A.waves);
  const round = encounter(
    A.formation[
      Math.min(A.formation.length - 1, Math.floor(wave / 2 + roll() * 3))
    ],
  );
  round.title = duel
    ? name + " · Duel"
    : run.rift
      ? name + " × " + A.worlds[other][0]
      : contract(run)[0] + " · " + round.title;
  round.tip = duel
    ? "Get close to break the shield · dodge red"
    : wave === 1
      ? contract(run)[1]
      : A.tips[trait];
  if (duel) {
    round.bossName = boss;
    round.groups = [
      {
        delay: 1,
        units: [{ type: 3, offset: 0, speed: 1, hp: 1, scale: 1, trait: "" }],
      },
    ];
  } else {
    let i = 0;
    for (const g of round.groups) {
      g.delay *= 1 - roll() * 0.16;
      if (roll() < 0.5) g.units.reverse();
      for (const u of g.units) {
        if (++i % A.eliteEvery) continue;
        u.special = roll() < 0.5 ? trait : mix;
        u.type = { medic: 0, shell: 2, wing: 1, hex: 4 }[u.special];
        u.scale = 1.2;
      }
    }
  }
  if (!run.holiday) {
    if (!duel) raid(round, run, wave, roll);
    else round.tip = F.bossTips[F.boss[world]];
  }
  if (run.holiday) {
    round.title = A.winter.titles[wave - 1];
    round.tip = duel
      ? "Dash through snowballs · stay close"
      : "Grab the present for gold and rapid fire";
    if (duel) round.bossName = "The Gift Thief";
  }
  if (!duel && !run.holiday) {
    const [, , name, special, trait] = trails.worlds[world];
    const type =
      { medic: 0, wing: 1, shell: 2, hex: 4 }[special] ??
      F.raiders.find((r) => r[0] === special)[1];
    round.groups.forEach((g, i) => {
      if (!run.secret && i % trails.guardEvery) return;
      const unit =
        g.units.find((u) => u.special && !u.elite) ??
        g.units.find((u) => !u.special && u.type !== 3);
      if (unit)
        Object.assign(unit, {
          type,
          special,
          trait,
          hp: unit.hp * trails.nativeHealth,
          native: true,
        });
    });
    round.tip =
      name +
      " · " +
      trait +
      " · " +
      (A.tips[special] || F.raiders.find((r) => r[0] === special)[4]);
  }
  const variant = run.holiday
    ? 0
    : run.rift
      ? (run.seed + other + n) % F.paths.length
      : n % A.nodes;
  return { variant, world, season, round, duel, other };
}
export function atlasView(page, save, btn) {
  const [name, sign, color, , , , boss] = A.worlds[page];
  const base = page * A.nodes;
  const [, icon, guard, special, trait, gate, land, sea] = trails.worlds[page];
  const known = save.paths.includes(page),
    done = save.trophies.includes(page),
    ready = save.frontier >= base + gate;
  const points = trails.maps[page].slice(0, A.nodes);
  const place = ([x, y], html) =>
    `<div style="left:${x}%;top:${(y / 76) * 100}%">${html}</div>`;
  const route = points
    .map(([x, y], j) => {
      const n = base + j;
      return place(
        [x, y],
        btn(
          "isle" + n,
          n + 1,
          n === save.frontier ? "gold" : n < save.frontier ? "cleared" : "",
          n > save.frontier,
        ),
      );
    })
    .join("");
  const branch = trails.maps[page].at(-1);
  const anchor = points[gate - 1];
  const hint = done
    ? "✓ " + trails.worlds[page][0] + " · Treasure claimed"
    : known
      ? "Tap the chest · " + trails.worlds[page][0]
      : ready
        ? "A hidden trail stirs near the " + icon + " …"
        : "Clear island " + (base + gate) + " to awaken a secret";
  return `<section class="panel atlas" style="--t:${color};--land:${land};--sea:${sea}"><small>WORLD ${page + 1} · ${save.frontier} / ${count} ISLANDS</small>
<div class="nav">${btn("back", "‹", "", !page)}<h2>${name}</h2>${btn("forth", "›", "", page === A.worlds.length - 1)}</div>
<div class="trailmap">
<svg viewBox="0 0 100 76" width="100%" aria-hidden="true">
<defs><pattern id="ripples" width="13" height="9" patternUnits="userSpaceOnUse"><path d="M1 3q2 1 4 0t4 0" fill="none" stroke="#fff3" stroke-width=".6"/></pattern>
<polyline id="shore" points="${points.join(" ")}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></defs>
<rect width="100" height="76" fill="url(#ripples)"/>
<use href="#shore" y="2" stroke="#18122a" stroke-width="21"/>
<use href="#shore" stroke="#ffdfa1" stroke-width="20"/>
<use href="#shore" stroke="var(--land)" stroke-width="18"/>
${points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9.7" fill="var(--land)"/>`).join("")}
<polyline points="${points.join(" ")}" fill="none" stroke="#43243288" stroke-linejoin="round" stroke-width="4"/>
<polyline points="${points.join(" ")}" fill="none" stroke="#fff0b0" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="1 3"/>
${known ? `<path d="M${anchor} Q${branch[0]} ${anchor[1]} ${branch}" fill="none" stroke="gold" stroke-dasharray="2 1" stroke-width="1.5"/>` : ""}
</svg>
${points
  .slice(1)
  .map(([x, y], j) =>
    place(
      [(x + points[j][0]) / 2, (y + points[j][1]) / 2],
      j === 8 ? "🏰" : j % 3 === 0 ? icon : "",
    ),
  )
  .join("")}
${route}${place(branch, btn("trail", done ? "🏆" : known ? "🎁" : icon, ready ? "awake" : "", !ready))}
</div>
<p>${hint}</p><small>${guard} · ${trait} · ♛ ${boss}</small>
<div class="nav">${save.portal ? btn("journey", "Rift " + (save.portal.node + 1), "gold") : ""}${btn("rift", "∞ New rift · Best " + save.depth)}</div>
<div class="nav">${btn("town", "Village")}${btn("home", "Home")}</div></section>`;
}
