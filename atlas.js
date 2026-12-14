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
  const duel = wave === (run.holiday ? A.winter.waves : A.waves);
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
  const focus = Math.min(base + A.nodes - 1, Math.max(base, save.frontier));
  const [rule, desc] = contract({ node: focus });
  const nodes = Array.from({ length: A.nodes }, (_, j) => {
    const n = base + j;
    return btn(
      "isle" + n,
      (n < save.frontier ? "★ " : n > save.frontier ? "◆ " : "▶ ") + (n + 1),
      n === save.frontier ? "gold" : "",
      n > save.frontier,
    );
  }).join("");
  return `<section class="panel atlas" style="--t:${color}"><small>STAR ATLAS · ${save.frontier * A.waves} / ${count * A.waves}</small>
<div class="nav">${btn("back", "‹", "", !page)}<h2>${name}</h2>${btn("forth", "›", "", page === A.worlds.length - 1)}</div>
<div class="planet">${sign}</div><p>World ${page + 1} · ♛ ${boss}<br>${A.tips[A.worlds[page][5]]}</p>
<div class="nodes">${nodes}</div><p>Island ${focus + 1} · ${rule}<br>${desc}</p>
${save.portal ? btn("journey", "Continue rift · " + (save.portal.node + 1), "gold") : ""}${btn("rift", "∞ Dimension rift · Best " + save.depth, "", false)}
<div class="nav">${btn("town", "Village")}${btn("home", "Home")}</div></section>`;
}
