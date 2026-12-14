import trails from "./trails.json" with { type: "json" };
import "./audio.js";
import tactics from "./tactics.json";
let slashTimer = 0,
  slash = null;

import opening from "./opening.json";
import { language, translateUI, local } from "./locale.js";
import { F, chart, council, worldOf, raid } from "./frontier.js";
let shields = 0,
  protection = 0,
  hazards = [],
  bossRule = "",
  rings = [];
const rune = (i) => (runMode?.runes?.[i] || 0) * F.runes[i][3];
const skill = () =>
  save.outfit === family + 1 ? 1 : save.outfit === family + 2 ? 2 : 0;
const reach = () =>
  bossRule === "Ice prison" && enemies[0]?.hp < enemies[0]?.max * A.enrage
    ? F.tight
    : A.duelRange;

import A from "./atlas.json";
import { contract, plan, count, atlasView } from "./atlas.js";
let pending = null,
  rules = {},
  shards = [],
  volley = 0,
  grace = 0,
  runMode = null,
  page = 0,
  map = 0,
  duel = false,
  charge = 0,
  boost = 0,
  pattern = 0;

const original = B.outfits.length;
B.outfits.push(...A.wardrobe.map(([n, c, d]) => [n, c, d, 0]));
const family = B.outfits.length;
B.outfits.push(...A.family);
const baseStyles = B.outfits.length;
for (const [, name, color] of F.milestones)
  for (const style of B.outfits.slice(0, baseStyles))
    B.outfits.push([...style, color, name]);
const rank = (i) => save.forge[i] * A.forge[i][4],
  cost = (i) => A.forge[i][3] * (1 + save.forge[i]);
const limit = () =>
  runMode?.secret
    ? trails.waves
    : runMode?.holiday
      ? A.winter.waves
      : runMode
        ? A.waves
        : B.waves;
const current = (n) => (runMode ? plan(runMode, n).round : encounter(n));
const gateLife = () => Math.floor((B.gateMax + rank(1)) * (rules.wall || 1));

import { march, separate } from "./raids.js";
import { height } from "./relief.js";
let gate,
  coins = [],
  clock = 0,
  night = 0,
  sweep = 0,
  simTime = 0;
function bloom(p, label, color) {
  label = local(label);
  if (fx.some((f) => f.label === label && f.life > 0.36)) return;
  fx.push({ x: p.x, y: p.y, vx: 0, vy: -52, life: 0.85, label, color });
}
function scoop(dt) {
  let picked = 0;
  for (const coin of coins) {
    if (coin.collect != null) {
      coin.tx = heroPos.x;
      coin.ty = heroPos.y;
      continue;
    }
    if (dist(heroPos, coin) < (flight || rush ? B.magnet : B.coinRadius)) {
      picked += coin.value;
      coin.collect = simTime;
      coin.tx = heroPos.x;
      coin.ty = heroPos.y;
    }
  }
  coins = coins.filter(
    (a) => a.collect == null || simTime - a.collect < B.coinTime,
  );
  if (picked) {
    stats.gold += picked;
    money(picked);
    sound.play("scoop", picked);
    bloom(heroPos, "+" + picked, "#ffec6e");
  }
}

import { encounter } from "./encounters.js";
import { icon, paint } from "./polish.js";
let draftRandom = Math.random,
  transition = 0,
  round,
  group,
  dash = 0,
  flight = null,
  petTimer = 0,
  perfect = true,
  rerolls = 0,
  hard = false,
  stars = 0,
  damageFlash = 0,
  stats,
  path,
  length,
  previous = [];
import B from "./balance.json";
import { render, screen, ground, routes, lanes } from "./world.js";
const heroPos = { x: 0, y: 1, angle: 0 },
  pads = [];
let treasure, rush, curse, curseTimer;
let purse = 0,
  destination = null;
const canvas = document.querySelector("#overlay"),
  c = canvas.getContext("2d"),
  ui = document.querySelector("#ui");
c.scale(2, 2);
let key = "bloomguard-v1",
  random = Math.random,
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
let save = {
  coins: 0,
  frontier: 0,
  paths: [],
  trophies: [],
  campaignBest: 0,
  depth: 0,
  forge: A.forge.map(() => 0),
  owned: [],
  regalia: -1,
  plots: F.plots.map(() => 0),
  best: 0,
  outfit: family,
  wins: 0,
  medals: [],
  hardWins: 0,
  levels: [0, 0, 0],
  stamp: Date.now(),
  mute: false,
  auto: false,
};
try {
  Object.assign(save, JSON.parse(localStorage.getItem(key)));
} catch {}
language(save.language);
sound.mute(save.mute);
function syncAudio() {
  const b = ui.querySelector("[data-id=mute]");
  if (!b) return;
  b.textContent = sound.active() ? "♫" : "🔇";
  b.setAttribute("aria-label", local(sound.active() ? "Mute" : "Enable sound"));
}
function unlock(e) {
  if (save.mute || e.target.closest?.("[data-id=mute]")) return;
  if (!sound.active()) sound.init();
  syncAudio();
}
for (const type of ["pointerup", "touchend", "keydown"])
  document.addEventListener(type, unlock, { capture: true, passive: true });
window.addEventListener("audiochange", syncAudio);
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(save));
  } catch {}
}
let state = "home",
  wave = 1,
  hp,
  max,
  deck,
  enemies = [],
  bolts = [],
  fx = [],
  combo,
  chain,
  spawn,
  left,
  total,
  shot,
  ice,
  nova,
  frost,
  aim,
  shake = 0,
  time = 0,
  age,
  earned,
  broken,
  peak,
  bonus = 0,
  season = 0;
function collect() {
  const period = (B.idleSeconds * 1000) / (1 + save.levels[2]),
    amount = Math.floor((Date.now() - save.stamp) / period);
  if (amount > 0) {
    bonus = Math.min(B.idleLimit, amount);
    save.coins += bonus;
    save.stamp = Date.now();
    persist();
  }
}
collect();
function music() {
  sound.biome(
    state === "atlas"
      ? page
      : state === "prepare" && !pending.holiday
        ? plan(pending, 1).world
        : runMode &&
            !runMode.holiday &&
            ["play", "draft", "pause"].includes(state)
          ? worldOf(map)
          : -1,
  );
  sound.mode(
    state === "play"
      ? (runMode ? !duel : wave % B.bossEvery)
        ? "battle"
        : "boss"
      : state === "pause"
        ? "pause"
        : "menu",
  );
}
const autoLabel = () => local(save.auto ? "Auto on" : "Auto off");
function show(next, offers = null) {
  state = next;
  transition = time;
  aim = destination = null;
  music();
  const btn = (id, label, style = "", off = false) =>
    '<button data-id="' +
    id +
    '" class="' +
    style +
    '" ' +
    (off ? "disabled" : "") +
    ">" +
    label +
    "</button>";
  const panel = (title, desc, buttons) =>
    '<section class="panel"><h2>' +
    title +
    "</h2><p>" +
    desc +
    "</p>" +
    buttons +
    "</section>";
  const row = (id, data, right, off) =>
    btn(
      id,
      "<i>" +
        data[2] +
        "</i><span>" +
        data[0] +
        "<small>" +
        data[1] +
        "</small></span><b>" +
        right +
        "</b>",
      "row",
      off,
    );
  const gold =
    '<span id="gold" class="pill" style="color:#ffdc76">● ' +
    (state === "play" ? purse : save.coins) +
    "</span>";
  const mute = btn("mute", save.mute ? "×" : "♫");
  const node = Math.min(save.frontier, count - 1);
  const saved = save.run?.mode;
  const campaignSave = saved && !saved.secret && !saved.holiday && !saved.rift;
  const progress = Math.max(
    save.campaignBest,
    save.frontier * A.waves,
    campaignSave
      ? saved.node * A.waves + save.run.wave - Number(!save.run.draft)
      : 0,
  );
  const start = btn(
      "start",
      save.frontier >= count
        ? "Atlas cleared ✦"
        : "Play · Island " + (node + 1) + " ▶",
      "gold",
    ),
    home = btn("home", "Home"),
    town = btn("town", "Village  ✿");
  let html =
    '<div class="top">' +
    gold +
    '<span class="pill">' +
    "Waves " +
    progress +
    " / " +
    count * A.waves +
    "</span>" +
    mute +
    "</div>";
  if (next === "home") {
    treasure = curse = null;
    coins = [];
    pads.length = 0;
    season = map = 0;
    duel = false;
    enemies = [];
    bolts = [];
    fx = [];
    heroPos.jump = 0;
    ice = 0;
    html +=
      '<div class="logo">Bloomguard<small>✦ FOR MY LOVE ✦</small></div><div class="home">' +
      (campaignSave
        ? btn(
            "continue",
            "Resume · Island " +
              (saved.node + 1) +
              "<small>Wave " +
              save.run.wave +
              " / " +
              A.waves +
              "</small>",
            "gold",
          )
        : start +
          (save.run
            ? btn(
                "continue",
                "Resume " +
                  (saved?.secret
                    ? "Trail"
                    : saved?.holiday
                      ? "Christmas"
                      : saved?.rift
                        ? "Rift"
                        : save.run.hard
                          ? "Eclipse"
                          : "Classic") +
                  " · " +
                  save.run.wave,
                "guide",
              )
            : "")) +
      btn("classic", "Classic · " + save.best + "/" + B.waves, "guide") +
      btn("winter", "❄ Christmas", "guide") +
      btn("atlas", "✦ Star Atlas", "guide") +
      town +
      btn("closet", "Heroes", "guide") +
      btn("book", "Guide", "guide") +
      btn(
        "language",
        document.documentElement.lang === "de" ? "EN" : "DE",
        "guide",
      ) +
      (save.wins ? btn("hard", "Eclipse", "guide") : "") +
      "</div>";
    if (bonus)
      html +=
        '<div id="hint" style="bottom:6%"><span>Honey mill earned ' +
        bonus +
        " gold</span></div>";
  }
  if (next === "council")
    html += panel(
      "Citadel",
      "Permanent buildings · ● " + save.coins,
      council(save, btn, row),
    );
  if (next === "relic")
    html += panel(
      "Rift spoils",
      "Choose one relic for the rest of this journey. Defeat ends the chain.",
      F.runes
        .map(([name, desc, icon, value], i) =>
          row(
            "relic" + i,
            [
              name,
              desc + " +" + (i ? value : Math.round(value * 100) + "%"),
              icon,
            ],
            (pending.runes[i] || 0) + "/" + F.runeLimit,
            pending.runes[i] >= F.runeLimit,
          ),
        )
        .join(""),
    );
  if (next === "prepare") {
    const [rule, desc] = contract(pending);
    const info = plan(pending, 1);
    html += panel(
      pending.secret
        ? trails.worlds[info.world][0]
        : pending.holiday
          ? "Christmas Eve"
          : A.worlds[info.world][0],
      pending.secret
        ? "Secret trail · " +
            trails.waves +
            " waves<br>" +
            trails.worlds[info.world][2] +
            " → " +
            A.worlds[info.world][6] +
            chart(info) +
            (save.trophies.includes(info.world)
              ? "Treasure claimed"
              : "First win · ●" +
                (trails.gold + trails.step * info.world) +
                " and +" +
                trails.bonus +
                " starting gold in every Atlas battle") +
            (save.run ? "<br>Starting replaces your checkpoint." : "")
        : pending.holiday
          ? "Five waves · Grab presents and stop the Gift Thief!<br>" +
            (save.noel
              ? "Noël unlocked ♥"
              : "First win · Noël outfit and ●" + A.winter.reward) +
            (save.run ? "<br>Starting replaces your checkpoint." : "")
          : (pending.rift ? "Rift " : "Island ") +
            (pending.node + 1) +
            " · 10 waves<br>" +
            rule +
            " · " +
            desc +
            "<br>" +
            A.tips[A.worlds[info.world][5]] +
            chart(info) +
            (save.run
              ? "Starting replaces your checkpoint."
              : "Defeat the guardian in a close-range duel."),
      btn("launch", "Enter free ▶", "gold") +
        btn(
          "kit",
          "Pack supplies · ●" +
            A.kit +
            "<small>+" +
            A.kitLife +
            " hearts and +" +
            A.kitGold +
            " battle gold this run</small>",
          "",
          save.coins < A.kit,
        ) +
        btn("atlas", "Back"),
    );
  }
  if (next === "atlas") html += atlasView(page, save, btn);
  if (next === "forge")
    html += panel(
      "Guild hall",
      "Permanent upgrades · ● " + save.coins,
      A.forge
        .map((d, i) =>
          row(
            "train" + i,
            [d[0] + " " + save.forge[i], d[1], d[2]],
            save.forge[i] >= A.ranks ? "MAX" : "●" + cost(i),
            save.forge[i] >= A.ranks || save.coins < cost(i),
          ),
        )
        .join("") + btn("town", "Village"),
    );
  if (next === "closet")
    html +=
      '<section class="wardrobe"><h2>' +
      B.outfits[save.outfit][0] +
      "</h2><small>" +
      F.supers[skill()].join(" · ") +
      "</small>" +
      '<div class="family">' +
      A.family
        .map(([name], i) =>
          btn(
            "wear" + (family + i),
            i === 3 && !save.noel
              ? "❄ Win"
              : ["🐾 ", "♥ ", "✦ ", "❄ "][i] + name,
            save.outfit === family + i ? "gold" : "",
            i === 3 && !save.noel,
          ),
        )
        .join("") +
      "</div><p>Flawless classic waves · ★ " +
      save.medals.length +
      " / " +
      B.waves +
      "</p><div>" +
      B.outfits
        .slice(0, family)
        .map(([name, color, cape, need], i) => {
          const price = A.wardrobe[i - original]?.[3],
            locked = price && !save.owned.includes(i);
          return btn(
            "wear" + i,
            '<i style="background:#' +
              color.slice(2) +
              '"></i>' +
              (locked
                ? "●" + price
                : save.medals.length < need
                  ? "★ " + need
                  : save.outfit === i
                    ? "✓ " + name
                    : name),
            "fabric",
            locked ? save.coins < price : save.medals.length < need,
          );
        })
        .join("") +
      btn("regalia", "Wings ✦", "wings") +
      home +
      "</section>";
  if (next === "regalia")
    html += panel(
      "Guardian wings",
      "Clear islands to unlock wings for every hero.",
      F.milestones
        .map(([need, name, color], i) =>
          row(
            "wing" + i,
            [
              name,
              "Island " + need,
              "<span style='color:" + color + "'>✦</span>",
            ],
            save.frontier < need ? "Locked" : save.regalia === i ? "✓" : "Wear",
            save.frontier < need,
          ),
        )
        .join("") +
        btn("plain", "No wings") +
        btn("closet", "Heroes"),
    );
  if (next === "book")
    html += panel(
      "Field guide",
      "Drag to collect gold. Build pauses combat. Choose a tower at any empty site. Get close for a sweeping strike. Frost slows boss shots. Your bolts break them. Towers fire through shields at reduced power.",
      B.towerNames
        .map(
          (name, i) =>
            '<div class="rule" style="border-color:' +
            B.towerColors[i] +
            '">' +
            name +
            " · " +
            [
              "Hunts fliers · stronger chains",
              "Chills armour · then chills groups",
              "Splash damage · stronger blasts",
              "Heavy shots · extra impact",
            ][i] +
            "</div>",
        )
        .join("") +
        "<p>Perfect waves · " +
        save.medals.length +
        " / " +
        B.waves +
        "<br>Clear Classic to unlock Eclipse.</p>" +
        home,
    );
  if (next === "town") {
    ice = 0;
    heroPos.jump = 0;
    enemies = [];
    coins = [];
    pads.length = 0;
    bolts = [];
    season = map = 0;
    duel = false;
  }
  if (next === "town")
    html += panel(
      "Village · ●" + save.coins,
      "Upgrades last forever · " +
        save.wins +
        " crowns<br>Honey mill banks up to " +
        B.idleLimit +
        " gold while away.",
      B.town
        .map((d, i) =>
          row(
            "buy" + i,
            [d[0] + " · " + save.levels[i], ...d.slice(1)],
            save.levels[i] >= B.cap ? "MAX" : "●" + price(i),
            save.levels[i] >= B.cap || save.coins < price(i),
          ),
        )
        .join("") +
        btn("council", "Citadel · Expand") +
        btn("forge", "Guild hall  ✦") +
        btn("atlas", "Star Atlas") +
        (save.run ? btn("continue", "Continue", "gold") : start) +
        home,
    );
  if (next === "play")
    html =
      '<div class="top"><span class="pill" id="life"></span><span class="pill">' +
      (runMode
        ? (runMode.rift ? "∞" : "✦") + (runMode.node + 1) + " · "
        : hard
          ? "Eclipse "
          : "Wave ") +
      wave +
      " / " +
      limit() +
      "</span>" +
      gold +
      btn("pause", "Ⅱ") +
      '</div><div id="hint"><strong>' +
      round.title +
      "</strong><span>" +
      (!runMode && wave === 1
        ? "Tap a price to build · Drag to collect gold"
        : round.tip) +
      "</span></div>" +
      (!duel ? btn("plan", "Build") : "") +
      btn("auto", autoLabel()) +
      '<div id="chain"></div><button id="super" data-id="super"></button><div class="bottom">' +
      ["frost", "dash", "nova"]
        .map((id) => btn(id, icon(id) + "<em></em>", id))
        .join("") +
      "</div>";
  if (next === "pause")
    html = panel(
      "Tea break",
      "Super · " +
        F.supers[skill()].join(" · ") +
        "<br>Kills charge rapid fire and double damage. Frost then Nova shatters armour. Overdrive buys six seconds of double damage.<br>● " +
        purse +
        " battle gold",
      btn("resume", "Continue", "gold") +
        btn(
          "boost",
          "Overdrive · " + A.boost + " battle gold",
          "",
          purse < A.boost || boost > 0,
        ) +
        btn("auto", autoLabel() + " · Frost / Nova / Super") +
        mute +
        btn("quit", "End run"),
    );
  if (next === "draft") {
    const pool = B.cards
      .map((_, i) => i)
      .filter((i) => deck[i] < B.cards[i][3] && !previous.includes(i));
    previous = [];
    let choices = "";
    for (let j = 0; j < (offers?.length ?? 3) && pool.length; j++) {
      const i = offers
        ? offers[j]
        : pool.splice(Math.floor(draftRandom() * pool.length), 1)[0];
      previous.push(i);
      choices += row("pick" + i, B.cards[i], "Lv " + (deck[i] + 1));
    }
    checkpoint(true);
    html += panel(
      perfect ? "Perfect wave!" : "Wave cleared!",
      (perfect ? "★ +" + B.perfectBonus + " gold · " : "") +
        "Choose a blessing<br>Next · " +
        current(wave + 1).title,
      choices +
        btn("plan", "Build · ●" + purse, "reroll") +
        (rerolls
          ? btn("reroll", "Shuffle once", "reroll")
          : btn(
              "pay",
              "Shuffle · ●" + A.rerollCost,
              "reroll",
              purse < A.rerollCost,
            )),
    );
  }
  if (next === "lost" || next === "won")
    html += panel(
      next === "won" ? "Crowned in bloom" : "The roses rest",
      (next === "won"
        ? runMode
          ? runMode.secret
            ? "Secret trail cleared"
            : runMode.holiday
              ? "Christmas saved! Noël is in Heroes ♥"
              : runMode.rift
                ? "Rift cleared · Travel deeper"
                : "Island " +
                  (runMode.node + 1) +
                  " secured · " +
                  save.frontier +
                  " / " +
                  count
          : "You saved every garden. I’d pick you in every lifetime. ♥"
        : "Reached wave " + wave + " · Grow stronger in the village.") +
        wingNotice +
        "<br>★ " +
        stars +
        " perfect · " +
        stats.dodges +
        " dodges<br>Best chain ×" +
        peak +
        " · " +
        broken +
        " pops<br>+" +
        earned +
        " gold collected",
      (runMode
        ? runMode.secret && next === "won"
          ? btn("atlas", "Return to map", "gold")
          : btn(
              "nextRun",
              next === "won" && runMode.holiday
                ? "Play again"
                : next === "won" && (runMode.rift || runMode.node + 1 < count)
                  ? "Next island ▶"
                  : "Try again",
              "gold",
            ) + btn("atlas", "Star Atlas")
        : btn("classic", "Replay Classic", "gold") +
          btn("atlas", "Star Atlas")) +
        town +
        home,
    );
  ui.innerHTML = html;
  translateUI(ui);
  syncAudio();
  ui.querySelector("[data-id=auto]")?.setAttribute(
    "aria-pressed",
    String(save.auto),
  );
  if (next === "town") ui.querySelector(".panel").classList.add("townmenu");
  if (next === "play") hud();
}
function price(i) {
  return B.prices[i] * (save.levels[i] + 1);
}
function begin(eclipse = false, mode = null, restoring = false) {
  runMode = mode;
  rules = mode ? contract(mode)[2] : {};
  charge = 0;
  gate = null;
  clock = simTime = night = 0;
  coins = [];
  hard = eclipse;
  stars = 0;
  stats = {
    dodges: 0,
    rushes: 0,
    dashes: 0,
    builds: 0,
    shield: 0,
    splits: 0,
    gold: 0,
    sweeps: 0,
    clashes: 0,
    jams: 0,
    flanks: 0,
    repairs: 0,
    spurs: 0,
  };
  purse =
    (runMode ? A.start : B.startGold) +
    (runMode && !runMode.holiday ? save.trophies.length * trails.bonus : 0) +
    rank(3) +
    rune(1) +
    (runMode?.kit ? A.kitGold : 0);
  pads.length = 0;
  for (const [x, y, cost] of [...B.pads, ...(runMode ? A.pads : [])])
    pads.push({
      x,
      y,
      cost: pads.length < 2 ? tactics.siteCost : cost,
      level: 0,
      timer: 0,
      kind: null,
    });
  if (runMode && !runMode.holiday)
    F.pads.forEach(([x, y, cost], i) => {
      if (save.plots[i])
        pads.push({ x, y, cost, kind: null, watch: i, level: 0, timer: 0 });
    });
  Object.assign(heroPos, { x: 0, y: 1, angle: 0 });
  wave = 1;
  deck = B.cards.map(() => 0);
  hp = max =
    B.baseLife +
    rune(2) +
    save.levels[0] * B.heartGain +
    (runMode?.kit ? A.kitLife : 0);
  broken = peak = earned = 0;
  bonus = 0;
  newWave(!restoring);
}
let ease;
function newWave(starter = false) {
  const stage = runMode ? runMode.node * A.waves + wave : wave;
  ease =
    hard || runMode?.secret || runMode?.rift || runMode?.holiday
      ? null
      : (runMode ? opening.atlas : opening.classic).find(
          ([end]) => stage <= end,
        );
  for (const [i, p] of pads.entries())
    p.hidden = !!ease && i >= ease[1] && p.watch == null && !p.level;
  if (starter) {
    const choices = pads.filter((p) => !p.hidden);
    const a = choices[Math.floor(random() * choices.length)];
    a.kind = tactics.starter;
    a.level = 1;
    a.born = time;
    a.cost = Math.ceil(a.cost * B.towerMultiplier);
  }
  for (const a of pads) {
    a.timer = 0;
    a.jam = 0;
  }
  sweep = 0;
  coins = [];
  season = Math.floor((wave - 1) / B.bossEvery) % 3;
  const layout = runMode && plan(runMode, wave);
  duel = !!layout?.duel;
  pattern = 0;
  slash = null;
  slashTimer = 0;
  shards = [];
  volley = A.shotDelay;
  grace = 0;
  boost = 0;
  if (layout) season = layout.season;
  map = layout ? layout.world + 3 + layout.variant * A.worlds.length : season;
  bossRule = duel && !runMode.holiday ? F.boss[layout.world] : "";
  hazards = [];
  rings = [];
  protection = 0;
  shields = save.plots[3];
  if (duel) Object.assign(heroPos, { x: 0, y: 4 });
  enemies = [];
  bolts = [];
  fx = [];
  age = shot = ice = nova = frost = combo = chain = spawn = 0;
  const [x, y] = B.treasures[(wave - 1) % B.treasures.length];
  treasure = { x, y };
  rush = 0;
  curse = null;
  curseTimer = B.curseDelay * B.curseRates[season];
  path = routes[map];
  length = path.getLength();
  const point = path.getPointAt(B.gateLocation),
    tangent = path.getTangentAt(B.gateLocation);
  gate = {
    hp: gate?.hp || 0,
    x: point.x,
    y: point.z,
    angle: Math.atan2(tangent.x, tangent.z),
    born: time - 0.6,
  };
  previous = [];
  round = layout ? layout.round : encounter(wave);
  if (!layout && wave >= F.classicElite && wave % B.bossEvery) {
    raid(round, { node: 0 }, wave, () => F.classicRate);
    for (const g of round.groups)
      for (const u of g.units) if (u.elite) u.hp *= F.classicRate;
  }
  group = 0;
  perfect = true;
  rerolls = B.reroll;
  petTimer = dash = 0;
  flight = null;
  heroPos.cast = 0;
  heroPos.walk = false;
  damageFlash = 0;
  if (ease && !duel) {
    for (const [i, g] of round.groups.entries()) {
      g.delay *= ease[3];
      if (
        stage <= opening.calmUntil ||
        (stage <= opening.thinUntil && i % opening.thinEvery === 0)
      ) {
        const boss = g.units.filter((u) => u.type === 3);
        g.units = [
          ...boss,
          ...g.units
            .filter((u) => u.type !== 3)
            .sort((a, b) => Number(!!b.native) - Number(!!a.native))
            .slice(0, opening.groupLimit),
        ];
      }
    }
  }
  left = total = round.groups.reduce((n, g) => n + g.units.length, 0);
  sound.season(season);
  checkpoint(false);
  show("play");
  sound.play("wave");
}
function checkpoint(draft) {
  if (!TEST) {
    save.run = {
      mode: runMode,
      charge,
      gateHp: gate.hp,
      draft,
      offers: draft ? [...previous] : undefined,
      rerolls,
      perfect,
      clock,
      wave,
      hp,
      max,
      purse,
      hard,
      deck: [...deck],
      stars,
      earned,
      broken,
      peak,
      stats: { ...stats },
      pads: pads.map(({ level, cost, watch, kind }) => ({
        level,
        cost,
        watch,
        kind,
      })),
      x: heroPos.x,
      y: heroPos.y,
    };
    persist();
  }
}
function money(n) {
  purse += n;
  save.coins += n;
  earned += n;
}
let wingNotice = "";
function finish(win) {
  wingNotice = "";
  delete save.run;
  if (!runMode) save.best = Math.max(save.best, win ? wave : wave - 1);
  if (win) {
    if (runMode) {
      if (runMode.secret) {
        const index = Math.floor(runMode.node / A.nodes);
        if (!save.trophies.includes(index)) {
          save.trophies.push(index);
          money(trails.gold + index * trails.step);
          wingNotice =
            "<br>Treasure! +" + trails.bonus + " starting gold in Atlas runs";
        }
      } else if (runMode.holiday) {
        if (!save.noel) money(A.winter.reward);
        save.noel = true;
      } else if (runMode.rift) {
        save.depth = Math.max(save.depth, runMode.node + 1);
        const runes = [...(runMode.runes || F.runes.map(() => 0))];
        save.portal = {
          ...runMode,
          node: runMode.node + 1,
          runes,
          reward: runes.some((n) => n < F.runeLimit),
        };
      } else if (runMode.node === save.frontier) {
        save.frontier++;
        const wing = F.milestones.find(([n]) => n === save.frontier);
        if (wing) wingNotice = "<br>" + wing[1] + " unlocked · Heroes → Wings";
        const local = (runMode.node % A.nodes) + 1;
        if (local === trails.worlds[Math.floor(runMode.node / A.nodes)][5])
          wingNotice += "<br>✦ A secret awakened in Star Atlas";
        money(A.prize);
      }
    } else save.wins++;
    if (hard) save.hardWins++;
  }
  persist();
  show(win ? "won" : "lost");
  sound.play(win ? "win" : "lose");
}
let planning = null;
function openPlan(selected = null) {
  if (!planning) planning = { from: state, html: ui.innerHTML };
  state = "planning";
  aim = destination = null;
  planning.selected = selected;
  const action = (id, label, off = false) =>
    '<button data-id="' +
    id +
    '" ' +
    (off ? "disabled" : "") +
    ">" +
    label +
    "</button>";
  const sites = pads
    .map((a, i) => {
      if (a.hidden) return "";
      const p = screen(a.x, a.y, a.level ? 3 : 0);
      const label = a.level
        ? B.towerNames[a.kind] + " " + a.level
        : "+ ●" + a.cost;
      return (
        '<div class="buildsite" style="left:' +
        Math.max(11, Math.min(89, p.x / 4)) +
        "%;top:" +
        Math.max(17, Math.min(83, p.y / 6.8)) +
        '%">' +
        action("site" + i, label) +
        "</div>"
      );
    })
    .join("");
  const a = selected;
  let html =
    '<div class="buildmap"><p>Choose a site · ●' +
    purse +
    "</p>" +
    sites +
    action(
      "closeplan",
      planning.from === "draft" ? "Back to blessings" : "Resume",
    ) +
    "</div>";
  if (a) {
    const options = a.level
      ? action(
          "raise",
          a.level >= B.towerCap ? "MAX" : "Upgrade · ●" + a.cost,
          a.level >= B.towerCap || a.cost > purse,
        )
      : tactics.towers
          .map(([icon, tip], k) =>
            action(
              "place" + k,
              icon +
                " " +
                B.towerNames[k] +
                " · ●" +
                a.cost +
                "<small>" +
                tip +
                "</small>",
              purse < a.cost,
            ),
          )
          .join("");
    html =
      '<section class="panel buildpick"><h2>' +
      (a.level ? B.towerNames[a.kind] + " " + a.level : "Choose a tower") +
      "</h2><p>● " +
      purse +
      "</p>" +
      options +
      action("plan", "Back") +
      "</section>";
  }
  ui.innerHTML = html;
  translateUI(ui);
}
function closePlan() {
  const { from, html } = planning;
  planning = null;
  if (from === "play") {
    show("play");
    return;
  }
  state = from;
  ui.innerHTML = html;
  ui.querySelector("[data-id=plan]").textContent = local("Build · ●" + purse);
  const pay = ui.querySelector("[data-id=pay]");
  if (pay) pay.disabled = purse < A.rerollCost;
  music();
}
ui.onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  const id = b.dataset.id,
    i = Number(id.match(/\d+$/)?.[0]);
  if (id === "plan") {
    openPlan();
    return;
  }
  if (planning) {
    if (id === "closeplan") {
      closePlan();
      return;
    }
    if (id.startsWith("site")) {
      openPlan(pads[i]);
      return;
    }
    const a = planning.selected;
    if (
      a &&
      (id === "raise" || id.startsWith("place")) &&
      a.cost <= purse &&
      a.level < B.towerCap
    ) {
      if (!a.level) a.kind = i;
      buildTower(a);
      if (planning.from === "draft") checkpoint(true);
      if (planning.from === "play") closePlan();
      else openPlan();
    }
    return;
  }
  if (id === "mute") {
    save.mute = sound.active();
    sound.mute(save.mute);
    if (!save.mute) {
      sound.init();
      sound.play("choose");
    }
    syncAudio();
    persist();
    return;
  }
  if (id === "language") {
    save.language = document.documentElement.lang === "de" ? "en" : "de";
    language(save.language);
    persist();
    show("home");
    return;
  }
  if (id === "auto") {
    save.auto = !save.auto;
    persist();
    b.textContent =
      autoLabel() + (state === "pause" ? " · Frost / Nova / Super" : "");
    b.setAttribute("aria-pressed", String(save.auto));
    return;
  }
  if (!save.mute && !sound.active()) sound.init();
  music();
  sound.play("tap");
  if (id === "regalia") show("regalia");
  if (
    id === "plain" ||
    (id.startsWith("wing") && save.frontier >= F.milestones[i][0])
  ) {
    save.regalia = id === "plain" ? -1 : i;
    persist();
    sound.play("choose");
    show("closet");
  }
  if (id === "winter") {
    pending = { holiday: true, node: 0, seed: 25 };
    show("prepare");
    sound.play("bells");
  }
  if (id === "trail") {
    const node = page * A.nodes + trails.worlds[page][5] - 1;
    if (save.frontier <= node) return;
    if (!save.paths.includes(page)) {
      save.paths.push(page);
      persist();
      sound.play("chest");
      show("atlas");
    } else {
      pending = { secret: true, node, seed: node + count + 1 };
      show("prepare");
    }
  }
  if (id === "atlas") {
    page = Math.min(A.worlds.length - 1, Math.floor(save.frontier / A.nodes));
    if (state === "prepare" && !pending.rift && !pending.holiday)
      page = Math.floor(pending.node / A.nodes);
    if (runMode?.secret && ["won", "lost"].includes(state))
      page = Math.floor(runMode.node / A.nodes);
    show("atlas");
  }
  if (id === "back" || id === "forth") {
    page += id === "back" ? -1 : 1;
    show("atlas");
  }
  if (id === "council") show(id);
  if (id.startsWith("plot")) {
    const price = F.plots[i][3] * (save.plots[i] + 1);
    if (save.coins >= price && save.plots[i] < F.plots[i][4]) {
      save.coins -= price;
      save.plots[i]++;
      persist();
      sound.play("build");
      show("council");
    }
  }
  if (id.startsWith("relic") && pending.runes[i] < F.runeLimit) {
    pending.runes[i]++;
    pending.reward = false;
    save.portal = pending;
    persist();
    sound.play("chest");
    show("prepare");
  }
  if (id === "forge") show("forge");
  if (
    id.startsWith("train") &&
    save.coins >= cost(i) &&
    save.forge[i] < A.ranks
  ) {
    save.coins -= cost(i);
    save.forge[i]++;
    persist();
    sound.play("upgrade");
    show("forge");
  }
  if (
    (id === "start" && save.frontier < count) ||
    (id.startsWith("isle") && i <= save.frontier)
  ) {
    const island = id === "start" ? save.frontier : i;
    pending = { node: island, seed: island + 1 };
    show("prepare");
  }
  if (id === "kit" || id === "launch") {
    if (id === "kit") {
      if (save.coins < A.kit) return;
      save.coins -= A.kit;
    }
    if (pending.rift) delete save.portal;
    begin(false, { ...pending, kit: id === "kit" });
  }
  if (id === "journey") {
    pending = { ...save.portal };
    show(pending.reward ? "relic" : "prepare");
  }
  if (id === "rift") {
    pending = { node: 0, rift: true, seed: Math.floor(random() * 1e8) };
    show("prepare");
  }
  if (id === "nextRun") {
    if (runMode.rift && state === "won") {
      pending = { ...save.portal };
      show(pending.reward ? "relic" : "prepare");
      return;
    }
    const node =
      runMode.node +
      Number(
        !runMode.holiday &&
          state === "won" &&
          (runMode.rift || runMode.node + 1 < count),
      );
    pending = {
      ...runMode,
      node,
      seed: runMode.rift ? runMode.seed : node + 1,
    };
    if (runMode.rift) {
      pending.node = 0;
      pending.runes = F.runes.map(() => 0);
    }
    show("prepare");
  }
  if (id === "boost" && purse >= A.boost) {
    purse -= A.boost;
    boost = A.boostTime;
    show("play");
    sound.play("rush");
  }
  if (id === "pay" && purse >= A.rerollCost) {
    purse -= A.rerollCost;
    show("draft");
  }
  if (id === "home" || id === "town" || id === "pause") show(id);
  if (id === "continue" && save.run) {
    const run = save.run;
    begin(run.hard, run.mode, true);
    charge = run.charge || 0;
    run.stats = { sweeps: 0, clashes: 0, ...run.stats };
    ({ clock, wave, hp, max, purse, deck, stars, earned, broken, peak, stats } =
      run);
    Object.assign(heroPos, { x: run.x, y: run.y });
    gate.hp = run.gateHp || 0;
    run.pads.forEach((v, i) =>
      Object.assign(
        v.watch == null ? pads[i] : pads.find((a) => a.watch === v.watch),
        v,
        {
          born: time - 0.5,
          kind: v.level
            ? (v.kind ?? (v.watch == null ? i % 4 : v.watch + 2))
            : null,
        },
      ),
    );
    newWave();
    if (run.draft) {
      perfect = run.perfect;
      rerolls = run.rerolls ?? rerolls;
      show("draft", run.offers);
    }
  }
  if (id === "book" || id === "closet") show(id);
  if (id.startsWith("wear") && B.outfits[i][3] <= save.medals.length) {
    if (i >= original && i < family && !save.owned.includes(i)) {
      const n = A.wardrobe[i - original][3];
      if (save.coins < n) return;
      save.coins -= n;
      save.owned.push(i);
    }
    save.outfit = i;
    persist();
    sound.play("choose");
    show("closet");
  }
  if (id === "hard") begin(true);
  if (id === "reroll" && rerolls) {
    rerolls--;
    sound.play("choose");
    show("draft");
  }
  if (id === "dash" && !dash) leap();
  if (id === "classic") begin();
  if (id === "start" && save.frontier >= count) {
    page = A.worlds.length - 1;
    show("atlas");
  }
  if (id === "quit") finish(false);
  if (id === "resume") show("play");
  if (
    id.startsWith("buy") &&
    save.coins >= price(i) &&
    save.levels[i] < B.cap
  ) {
    save.coins -= price(i);
    save.levels[i]++;
    persist();
    sound.play("upgrade");
    show("town");
  }
  if (id.startsWith("pick")) {
    sound.play("choose");
    deck[i]++;
    if (i === 5) {
      max += B.repair;
      hp = Math.min(max, hp + B.repair * 2);
    }
    sound.play("upgrade");
    if (ease && gate.hp > 0)
      gate.hp = Math.min(gateLife(), gate.hp + opening.restore);
    wave++;
    if (runMode && !runMode.holiday && wave === limit())
      hp = Math.min(max, hp + trails.recovery);
    newWave();
  }
  if (state === "play") cast(id);
  if (state === "play") hud();
};
function cast(id) {
  if (id === "super" && charge >= 100) {
    charge = 0;
    rush = B.rushDuration;
    boost = A.superTime;
    if (skill() === 0) protection = F.invincible;
    if (skill() === 1) hp = Math.min(max, hp + F.heal);
    if (skill() === 2) nova = frost = 0;
    dash = 0;
    sound.play("rush");
    bloom(heroPos, F.supers[skill()][0], "#ffda55");
  }
  if (id === "frost" && !frost) {
    frost = B.frost;
    ice = B.duration * (rules.ice || 1);
    sound.play("freeze");
    burst(heroPos.x, heroPos.y, "#99faff", 40);
  }
  if (id === "nova" && !nova) {
    if (ice) {
      sound.play("chest");
      fx.push({
        x: heroPos.x,
        y: heroPos.y,
        vx: 0,
        vy: -65,
        life: 1,
        color: "#b9ffff",
        label: "SHATTER!",
      });
    }
    nova = B.nova * (rules.nova || 1);
    sound.play("nova");
    shake = 9;
    fx.push({
      ring: true,
      x: heroPos.x,
      y: heroPos.y,
      life: 0.55,
      color: "#fff5af",
    });
    for (const m of [...enemies])
      hit(
        m,
        (B.blast * (1 + wave * B.healthGrowth) * (ice ? B.frozenBonus : 1) +
          (ice && m.type === 3 ? m.max * B.bossFracture : 0)) *
          (ice && deck[7] ? B.shatter : 1),
        true,
      );
  }
}
function autoCast() {
  if (!save.auto) return;
  const targets = enemies.filter(
    (m) =>
      m.hp > 0 &&
      Math.abs(m.x) <= -B.entryX &&
      (!duel || dist(m, heroPos) <= reach()),
  );
  if (!targets.length) return;
  if (charge >= 100 && !boost) cast("super");
  if (
    targets.length >= opening.autoMin ||
    targets.some((m) => m.type === 3 || m.progress >= opening.autoDanger) ||
    !left
  ) {
    if (!frost) cast("frost");
    if (!nova) cast("nova");
  }
}
function buildTower(a) {
  purse -= a.cost;
  a.level++;
  if (a.level === A.ascend)
    bloom(
      a,
      ["Fork lightning", "Ice field", "Firestorm", "Heavy pulse"][a.kind],
      "#ffd868",
    );
  stats.builds++;
  a.born = time;
  sound.play("build");
  a.cost = Math.ceil(
    a.cost * B.towerMultiplier * (a.level >= A.ascend ? F.lateCost : 1),
  );
  heroPos.cast = 1;
  sound.play("upgrade");
  burst(a.x, a.y, "#ffec70", 24);
}
function pointer(e) {
  const r = canvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) * 400) / r.width,
    y = ((e.clientY - r.top) * 680) / r.height;
  const pad =
    !duel &&
    pads.find(
      (a) =>
        !a.hidden &&
        (a.level < B.towerCap || a.jam > age) &&
        (dist(screen(a.x, a.y, a.level ? 4.8 : 0), { x, y }) < 24 ||
          (a.level && dist(screen(a.x, a.y, 1.55), { x, y }) < 19)),
    );
  if (pad && !pad.level && e.type === "pointerdown") {
    openPlan(pad);
    return;
  }
  destination =
    (!duel &&
    wave >= 2 &&
    gate.hp < gateLife() &&
    dist(screen(gate.x, gate.y, gate.hp ? 3.7 : 0), { x, y }) < 24
      ? gate
      : null) ||
    (treasure &&
    age >= B.burstDelay &&
    dist(screen(treasure.x, treasure.y), { x, y }) < 24
      ? treasure
      : pad?.level
        ? pad
        : null) ||
    coins.find(
      (coin) =>
        coin.collect === null &&
        dist(screen(coin.x, coin.y, 0.2), { x, y }) < 17,
    ) ||
    ground(x, y);
  aim = { id: e.pointerId };
}
canvas.onpointerdown = (e) => {
  if (state === "play") {
    canvas.setPointerCapture(e.pointerId);
    pointer(e);
  }
};
canvas.onpointermove = (e) => {
  if (aim?.id === e.pointerId) pointer(e);
};
canvas.onlostpointercapture = (e) => {
  if (aim?.id === e.pointerId) aim = null;
};
document.onvisibilitychange = () => {
  if (document.hidden && state === "play") show("pause");
  if (document.hidden) sound.mode("pause");
  else music();
};
function hud() {
  const set = (id, t, off = false) => {
    const a =
      document.getElementById(id) || ui.querySelector("[data-id=" + id + "]");
    if (a.textContent !== t) a.textContent = t;
    if (a.disabled !== off) a.disabled = off;
  };
  set(
    "super",
    boost > 0
      ? "☀ " + Math.ceil(boost) + "s"
      : charge >= 100
        ? "☀ SUPER"
        : "☀ " + Math.floor(charge) + "%",
    charge < 100 || boost > 0,
  );
  set("gold", "● " + purse);
  set("life", "♥ " + hp + "/" + max + (shields ? " ♦" + shields : ""));
  set(
    "chain",
    rush
      ? "★ RUSH  " + Math.ceil(rush) + "s"
      : combo > 1
        ? "×" + combo + "  CHAIN"
        : aim
          ? "FOCUS"
          : "",
  );
  for (const [id, value, title] of [
    ["nova", nova, ice ? "Shatter" : "Nova"],
    ["frost", frost, "Frost"],
    ["dash", dash, "Dash"],
  ]) {
    const button = ui.querySelector("[data-id=" + id + "]"),
      em = button.querySelector("em");
    const t = value ? Math.ceil(value) + "s" : local(title);
    if (em.textContent !== t) em.textContent = t;
    if (button.disabled !== !!value) button.disabled = !!value;
    button.style.setProperty("--cd", (value / B[id]) * 100 + "%");
  }
  document.getElementById("hint").hidden =
    age > (!runMode && wave === 1 ? 4 : 2);
}
function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    let a = random() * Math.PI * 2,
      v = random() * 170 + 30;
    fx.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 0.28 + random() * 0.32,
      color,
    });
  }
}
function hit(m, d, big, support = false) {
  if (m.hp <= 0 || Math.abs(m.x) > -B.entryX) return;
  if (m.trait === "ward") {
    m.trait = "";
    stats.shield++;
    burst(m.x, m.y, "#72ffff", 14);
    sound.play("hit");
    return;
  }
  if (duel && dist(heroPos, m) > reach()) {
    if (!support) return;
    d *= tactics.shieldLeak;
  }
  if (m.special === "shell" && !ice && !(age < m.chilled) && !flight)
    d *= A.shell;
  m.hp -= d;
  m.flash = 1;
  burst(m.x, m.y, big ? "#ffde52" : "#fffcdc", big ? 9 : 3);
  if (m.hp > 0) {
    sound.play("hit");
    return;
  }
  if (m.trait === "split") {
    stats.splits++;
    for (const dir of [-1, 1]) {
      const life = m.max * B.splitHealth;
      enemies.push({
        ...m,
        type: 0,
        trait: "",
        r: B.radii[0] * B.splitScale,
        hp: life,
        max: life,
        speed: B.splitSpeed,
        offset: m.offset + dir * B.splitOffset,
        progress: Math.max(0, m.progress - 0.02),
      });
      total++;
    }
  }
  charge = Math.min(
    100,
    charge + A.charge * (rules.charge || 1) * (1 + rank(4)),
  );
  combo++;
  if (deck[9] && combo % B.leech === 0) hp = Math.min(max, hp + 1);

  peak = Math.max(combo, peak);
  chain = B.comboTime;
  broken++;
  let value =
    (m.type === 3 ? B.bossGold : 1) +
    (m.elite ? F.payout : 0) +
    (rules.loot || 0) +
    Math.min(B.streakCap, Math.floor(combo / B.streak));
  coins.push({
    x: Math.min(7.7, Math.max(-7.7, m.x)),
    y: Math.min(13, m.y),
    born: simTime,
    value,
    collect: null,
  });
  sound.play("drop");
  sound.play("pop", combo);
  burst(m.x, m.y, "#ffb1d0", 10);
}

function summon() {
  const g = round.groups[group++];
  const extras =
    !duel && group % 2 === 1
      ? (ease ? ease[2] : B.bonusCount) + (rules.extra || 0)
      : 0;
  total += extras;
  const breach = group % B.breachEvery === 0;
  const side = lanes[map].filter((l) => wave >= l.from);
  const branch =
    side.length && group % B.spurEvery[season] === 0
      ? side[(Math.floor(group / B.spurEvery[season]) - 1) % side.length]
      : null;
  for (let i = 0; i < g.units.length + extras; i++) {
    const extra = i >= g.units.length;
    const unit = extra
      ? {
          type: 0,
          offset: i % 2 ? -0.58 : 0.58,
          speed: 1.04,
          scale: B.squadScale,
          hp: B.bonusLife,
          trait: "",
        }
      : g.units[i];
    const type = unit.type,
      life = duel
        ? runMode.holiday
          ? A.winter.life
          : A.duelLife *
            (runMode.secret
              ? trails.life
              : bossRule === "Twin spiral"
                ? trails.spiralLife
                : 1) *
            (1 + runMode.node * A.growth)
        : B.life[type] *
          (runMode
            ? (A.hp + runMode.node * A.growth * (wave === 1 ? F.opening : 1)) *
              (1 + (wave - 1) * A.ramp) *
              (rules.life || 1)
            : 1 + Math.max(0, wave - 3) * A.late) *
          (1 + (wave - 1) * B.healthGrowth) *
          unit.hp *
          (hard ? B.hardHp : 1);
    const m = {
      ...unit,
      progress: (B.spawnDistance - (extra ? 1.1 : 0)) / length,
      r: B.radii[type] * unit.scale,
      hp: life,
      max: life,
      flash: 0,
      phase: random() * 6,
      born: simTime,
    };
    if (duel) {
      Object.assign(m, { x: 0, y: 1, progress: 0.6 });
      curseTimer = A.duelTime;
      sound.play("portal");
    } else if (m.special === "wing") {
      Object.assign(m, {
        x: i % 2 ? 7 : -7,
        y: 10,
        role: "wing",
        progress: 0.3,
      });
    } else if (branch && type !== 3 && !extra && i < 2) {
      m.lane = branch;
      m.progress = 0.08;
      m.offset *= B.spurWidth;
      stats.spurs++;
      if (i === 0) sound.play("portal");
    } else if (breach && i < 2 && type !== 3) {
      const [x, y] = B.flanks[season];
      Object.assign(m, { role: "breach", x, y: y + i, progress: 0.4 });
      stats.flanks++;
      if (i === 0) {
        bloom(m, "Raid!", "#ffad9e");
        sound.play("portal");
      }
    }
    enemies.push(m);
    if (!extra) left--;
  }
  spawn += g.delay / (runMode ? A.pace * (rules.pace || 1) : 1);
}

function leap() {
  const p = heroPos;
  const nearest = enemies
    .filter((m) => Math.abs(m.x) < -B.entryX && m.hp > 0)
    .sort((a, b) => dist(p, a) - dist(p, b))[0];
  const target = destination ||
    (curse ? { x: p.x > 0 ? -6 : 6, y: p.y } : nearest) || {
      x: 0,
      y: p.y > 5 ? 0 : 10,
    };
  const dx = target.x - p.x,
    dy = target.y - p.y,
    d = Math.hypot(dx, dy) || 1;
  const [l, r, t, b] = B.limits;
  flight = {
    x: p.x,
    y: p.y,
    toX: Math.max(l, Math.min(r, p.x + (dx / d) * B.dashRange)),
    toY: Math.max(t, Math.min(b, p.y + (dy / d) * B.dashRange)),
    time: 0,
    seen: new Set(),
  };
  dash = B.dash * (rules.dash || 1);
  stats.dashes++;
  destination = null;
  sound.play("dash");
}
function hurt(n) {
  if (protection > 0) return;
  if (shields) {
    shields--;
    sound.play("crystal");
    bloom(heroPos, "Guard!", "#8fffff");
    return;
  }
  perfect = false;
  hp = Math.max(0, hp - n);
  damageFlash = 0.45;
  shake = 7;
  sound.play("hurt");
}
function walk(dt) {
  const p = heroPos;
  p.walk = false;
  p.cast = Math.max(0, p.cast - dt * 6);
  p.jump = 0;
  dash = Math.max(0, dash - dt);
  if (flight) {
    const f = flight;
    f.time += dt;
    const u = Math.min(1, f.time / B.dashTime);
    p.x = f.x + (f.toX - f.x) * u;
    p.y = f.y + (f.toY - f.y) * u;
    p.jump = Math.sin(Math.PI * u) * 1.3;
    burst(p.x, p.y, "#acfde9", 5);
    for (const m of [...enemies])
      if (!f.seen.has(m) && dist(m, p) < B.dashWidth) {
        f.seen.add(m);
        hit(m, B.dashPower * (1 + rank(2)) * (1 + wave * B.healthGrowth), true);
      }
    if (u >= 1) {
      flight = null;
      sound.play("land");
      shake = 3;
      if (deck[8])
        for (const m of [...enemies])
          if (dist(m, p) < B.splash)
            hit(m, B.meteor * (1 + wave * B.healthGrowth), true);
    }
    return;
  }
  if (!destination) return;
  const d = dist(destination, p),
    s = Math.min(d, B.heroSpeed * dt);
  if (d > 0.1) {
    const [l, r, t, b] = B.limits;
    p.x = Math.min(r, Math.max(l, p.x + ((destination.x - p.x) * s) / d));
    p.y = Math.min(b, Math.max(t, p.y + ((destination.y - p.y) * s) / d));
    p.walk = true;
    p.angle = Math.atan2(destination.x - p.x, destination.y - p.y);
  }
  if (destination === gate && d < B.buildRadius) {
    if (purse >= B.gateCost) {
      purse -= B.gateCost;
      gate.hp = gateLife();
      gate.born = time;
      sound.play("build");
      burst(gate.x, gate.y, "#fff6bb", 30);
    } else bloom(gate, "Need " + B.gateCost, "#fff");
    destination = { x: gate.x + 2.8, y: gate.y + 1 };
    return;
  }
  if (destination.level !== undefined && d < B.buildRadius) {
    const a = destination;
    if (a.jam > age) {
      a.jam = 0;
      stats.repairs++;
      sound.play("repair");
      bloom(a, "Restored", "#88ffdb");
    } else if (purse >= a.cost && a.level < B.towerCap) {
      if (a.kind != null) buildTower(a);
    } else
      fx.push({
        x: a.x,
        y: a.y,
        label: "Need " + a.cost,
        color: "#fff",
        life: 0.8,
        vx: 0,
        vy: -52,
      });
    destination = a.level
      ? { x: a.x + (a.x > 0 ? -1.9 : 1.9), y: a.y + 0.85 }
      : null;
  } else if (d <= 0.1) destination = null;
}
function events(dt) {
  rush = Math.max(0, rush - dt);
  if (treasure && age >= B.burstDelay) {
    if (age > B.burstDelay + B.treasureLife) treasure = null;
    else if (dist(treasure, heroPos) < B.buildRadius) {
      money(runMode?.holiday ? A.winter.gift : B.treasureGold);
      if (runMode?.holiday) sound.play("bells");
      rush = B.rushDuration;
      stats.rushes++;
      sound.play("rush");
      sound.play("upgrade");
      burst(treasure.x, treasure.y, "#ffec62", 30);
      fx.push({
        ...treasure,
        label: "Star rush!",
        vx: 0,
        vy: -65,
        life: 1,
        color: "#ffe844",
      });
      treasure = null;
    }
  }
  if (duel && !enemies.length) curse = null;
  if (curse) {
    curse.life -= dt;
    if (curse.life <= 0) {
      if (!flight && curse.zones.some((z) => dist(z, heroPos) < B.curseRadius))
        hurt(duel ? A.duelDamage : B.curseDamage);
      else {
        stats.dodges++;
        sound.play("coin");
        money(2);
      }

      burst(curse.x, curse.y, "#ff276e", 25);
      curse = null;
    }
  } else if (!ice && enemies.some((m) => m.type === 3 && m.hp > 0)) {
    curseTimer -= dt;
    if (curseTimer <= 0) {
      curse = {
        x: heroPos.x,
        y: heroPos.y,
        life: B.curseWindup,
        zones: (duel ? duelZones() : B.bossZones[season]).map(([x, y]) => ({
          x: heroPos.x + x,
          y: heroPos.y + y,
        })),
      };
      curseTimer = duel
        ? A.duelTime * (enemies[0].hp < enemies[0].max * A.enrage ? 0.8 : 1)
        : B.curseDelay * B.curseRates[season];
      sound.play("warning");
    }
  }
}
function storm(dt) {
  const m = enemies[0];
  grace -= dt;
  if (!m || m.hp <= 0) {
    shards = [];
    curse = null;
    return;
  }
  volley -= dt;
  if (volley <= 0) {
    const style = worldOf(map) % 3;
    if (bossRule === "Thorn pulse") rings.push({ x: m.x, y: m.y, r: 0 });
    if (bossRule === "Meteor")
      for (const sign of [-1, 0, 1])
        mark(heroPos.x + sign * B.curseRadius, heroPos.y + sign);
    if (bossRule === "Twin spiral")
      for (const sign of [-1, 1])
        for (let i = 0; i < F.spiralCount; i++)
          shards.push({
            x: m.x,
            y: m.y,
            angle: (i * Math.PI * 2) / F.spiralCount + age,
            hp: tactics.shardHp,
            curve: sign,
            life: 3,
          });
    volley = A.shotDelay * (m.hp < m.max * A.enrage ? 0.7 : 1);
    const theta = Math.atan2(heroPos.y - m.y, heroPos.x - m.x);
    const count =
      bossRule === "Twin spiral" ? 0 : style === 0 ? 8 : style === 1 ? 5 : 3;
    for (let i = 0; i < count; i++) {
      const angle =
        style === 0
          ? (i * 2 * Math.PI) / count + age
          : theta + (i - (count - 1) / 2) * 0.34;
      shards.push({
        x: m.x,
        y: m.y,
        angle,
        hp: tactics.shardHp,
        curve: style === 2 ? 0.55 : 0,
        life: 3,
      });
    }
    sound.play("warning");
  }
  for (const s of shards) {
    const travel = dt * (ice ? tactics.freezeSpeed : 1);
    s.angle += s.curve * travel;
    s.life -= travel;
    const speed = travel * A.shotSpeed;
    s.x += Math.cos(s.angle) * speed;
    s.y += Math.sin(s.angle) * speed;
    if (s.life <= 0) continue;
    if (flight && dist(s, heroPos) < B.dashWidth) {
      s.life = 0;
      charge = Math.min(100, charge + F.parry);
      burst(s.x, s.y, "#aaffee", 9);
      bloom(heroPos, "Parry!", "#80ffdc");
      sound.play("coin");
      continue;
    }
    if (!flight && grace <= 0 && dist(s, heroPos) < A.shotRadius) {
      hurt(A.shotDamage);
      s.life = 0;
      grace = A.shieldTime;
    }
  }
  shards = shards.filter((s) => s.life > 0);
}
function duelZones() {
  const id = worldOf(map);
  pattern++;
  const rays = 2 + (id % 4),
    turn = (pattern * Math.PI) / (id + 2);
  const points = [[0, 0]];
  for (let j = 0; j < rays; j++) {
    const t = turn + (Math.PI * 2 * j) / rays;
    points.push([Math.cos(t) * 3.6, Math.sin(t) * 3.6]);
  }
  if (id % 2 && pattern % 2 === 0)
    points.push([enemies[0].x - heroPos.x, enemies[0].y - heroPos.y]);
  return points;
}
function mark(x, y) {
  hazards.push({ x, y, t: F.windup });
  sound.play("warning");
}
function update(dt) {
  protection = Math.max(0, protection - dt);
  boost = Math.max(0, boost - dt);
  damageFlash = Math.max(0, damageFlash - dt);
  age += dt;
  spawn -= dt;
  shot -= dt;
  chain -= dt;
  simTime += dt;
  clock += dt;
  night = Math.max(
    0,
    Math.min(1, 0.25 - 0.8 * Math.cos((clock * Math.PI * 2) / B.dayLength)),
  );
  if (rules.dark) night = 1;
  walk(dt);
  scoop(dt);
  events(dt);
  if (duel) storm(dt);
  for (const a of hazards) {
    a.t -= dt;
    if (a.t <= 0) {
      if (!flight && dist(a, heroPos) < F.radius) hurt(F.shot);
      burst(a.x, a.y, "#ff577a", 18);
    }
  }
  hazards = hazards.filter((a) => a.t > 0);
  for (const a of rings) {
    a.r += dt * F.ringSpeed;
    if (!flight && !a.hit && Math.abs(dist(a, heroPos) - a.r) < F.ringWidth) {
      hurt(F.ringDamage);
      a.hit = true;
    }
  }
  rings = rings.filter((a) => a.r < B.reach);
  if (duel && !enemies.length) rings = hazards = [];
  const rallies = enemies.filter((m) => m.special === "banner" && m.hp > 0);

  if (chain <= 0) combo = 0;
  ice = Math.max(0, ice - dt);
  nova = Math.max(0, nova - dt);
  frost = Math.max(0, frost - dt);
  gate.flash = Math.max(0, (gate.flash || 0) - dt * 4);
  autoCast();
  if (left && spawn <= 0) summon();
  for (const m of enemies) {
    if (m.hp <= 0) continue;
    m.flash = Math.max(0, m.flash - dt * 6);
    const move =
      dt *
      B.speed[m.type] *
      (rallies.some((a) => a !== m && dist(m, a) < F.aura) ? F.push : 1) *
      (m.special ? A.elitePace : 1) *
      (runMode ? 1 + runMode.node * A.speedStep : 1) *
      m.speed *
      (hard ? B.hardSpeed : 1) *
      (m.trait === "haste" && m.progress > 0.5 ? B.sprint : 1) *
      (age < m.chilled ? B.slowFactor : 1) *
      (1 + B.speedGrowth * (wave - 1)) *
      (ice ? B.slow : 1) *
      (1 + night * (B.nightSpeed - 1));
    if (duel) {
      const theta = age * (m.hp < m.max * A.enrage ? 0.82 : 0.46);
      m.x = Math.sin(theta) * (2 + (map % 3));
      m.y = 1 + Math.cos(theta * (map % 2 ? 2 : 1)) * 2;
      m.angle = Math.atan2(heroPos.x - m.x, heroPos.y - m.y);
      continue;
    }
    if (m.special === "wing") {
      const d = Math.hypot(m.x, m.y + 7) || 1;
      m.angle = Math.atan2(-m.x, -7 - m.y);
      m.x -= (move * m.x) / d;
      m.y -= (move * (m.y + 7)) / d;
      m.progress = d < 1 ? 1 : 1 - d / 26;
    } else
      march(m, dt, {
        move: m.lane && m.progress < m.lane.join ? move * B.spurSpeed : move,
        age,
        path: m.lane || path,
        length: m.lane ? m.lane.meters(m.progress) : length,
        hero: heroPos,
        pads,
        jamTime: ease ? opening.jam : B.jamTime,
        damage: hurt,
        flight,
        bloom,
        stats,
      });

    if (
      m.special === "sniper" &&
      !ice &&
      age >= (m.fireAt || 0) &&
      Math.abs(m.x) < -B.entryX
    ) {
      mark(heroPos.x, heroPos.y);
      m.fireAt = age + F.reload;
    }
    if (m.special && age >= (m.pulse || A.healTime) && !ice) {
      m.pulse = age + A.healTime;
      if (m.special === "medic")
        for (const a of enemies) {
          if (
            a !== m &&
            a.hp > 0 &&
            a.hp < a.max &&
            dist(m, a) < A.healRadius
          ) {
            a.hp = Math.min(a.max, a.hp + a.max * A.heal);
            bloom(a, "+", "#89ff80");
          }
        }
      if (m.special === "hex" && dist(m, heroPos) < A.healRadius) {
        charge = Math.max(0, charge - A.drain);
        bloom(heroPos, "Drain", "#d785ff");
      }
    }
    if (
      gate.hp &&
      m.progress >= B.gateLocation - 0.03 &&
      m.progress < B.gateLocation + 0.035 &&
      (!m.role || m.role === "march") &&
      m.type !== 1 &&
      m.type !== 4
    ) {
      m.progress = B.gateLocation - 0.03;
      if (!(m.ram > age)) {
        gate.hp = Math.max(
          0,
          gate.hp -
            (m.special === "ram" ? F.ram : m.type === 3 ? B.doorBreak : 1),
        );
        m.ram = age + B.gateDelay;
        gate.flash = 1;
        burst(gate.x, gate.y, "#ffc471", 9);
        sound.play("land");
        hit(m, m.max * B.gatePower * (runMode ? A.gateResistance : 1), false);
        if (!gate.hp) {
          sound.play("alarm");
          bloom(gate, "Breach!", "#ff845a");
        }
      }
    }
    if (m.progress >= B.goal) {
      hurt(m.elite ? F.leak : B.damage[m.type]);
      m.hp = 0;
      burst(m.x, m.y, "#ff4366", 24);
    }
  }
  if (!hp) {
    finish(false);
    return;
  }
  separate(enemies, dt);
  const targets = enemies
    .filter((m) => m.hp > 0 && Math.abs(m.x) < -B.entryX)
    .sort((a, b) => b.progress - a.progress);
  const visible = targets.filter(
    (m) =>
      m.special !== "shade" ||
      ice ||
      age < m.chilled ||
      dist(heroPos, m) < B.chainRange,
  );
  for (const a of pads) {
    a.timer -= dt;
    if (!a.level || a.jam > age) continue;
    const m =
      (a.kind === 0 &&
        visible.find(
          (m) => m.type === 1 && dist(m, a) < B.towerRange * (rules.range || 1),
        )) ||
      visible.find(
        (m) => duel || dist(m, a) < B.towerRange * (rules.range || 1),
      );
    if (m) {
      a.angle = Math.atan2(m.x - a.x, m.y - a.y);
      if (a.timer > 0) continue;
      const high = height(a.x, a.y, season) - height(m.x, m.y, season) > 1;
      bolts.push({
        x: a.x,
        y: a.y,
        h: height(a.x, a.y, season) + 2.7 + 0.25 * (a.level - 1),
        m,
        d:
          B.towerPower *
          (duel ? tactics.support : 1) *
          (a.watch == null ? 1 : 1 + F.watchPower * (save.plots[a.watch] - 1)) *
          (rules.tower || 1) *
          (boost ? A.empowered : 1) *
          (a.kind === 0 && m.type === 1 ? A.sky + rank(0) : 1) *
          (a.level >= A.ascend && a.kind === 3 ? A.pulseDamage : 1) *
          (high ? 1 + B.highBonus : 1) *
          a.level *
          (1 + deck[11] * B.thornPower) *
          (a.kind === 3 ? 2 : 1),
        elite: a.level >= A.ascend,
        kind: a.kind,
      });
      if (save.plots[2] && a.level >= F.sentryRank) {
        const bolt = bolts.at(-1);
        bolts.push({
          ...bolt,
          x: bolt.x + 0.51,
          m: visible.find((n) => n !== m && dist(n, a) < B.towerRange) || m,
          d: bolt.d * F.second,
          big: true,
        });
      }
      a.timer = B.towerDelay / (a.level >= A.ascend ? A.ascendSpeed : 1);
      a.fire = time;
      sound.play(["arc", "crystal", "ember", "pulse"][a.kind]);
    }
  }
  const near = targets.filter((m) => dist(m, heroPos) < B.reach);
  slashTimer -= dt;
  if (slashTimer <= 0 && !flight) {
    const close = near.filter(
      (m) => dist(m, heroPos) <= tactics.sweepRange && m.special !== "wing",
    );
    if (close.length) {
      slashTimer = tactics.sweepDelay;
      slash = { x: heroPos.x, y: heroPos.y, start: age };
      heroPos.cast = 1;
      sound.play("sweep");
      stats.sweeps++;
      for (const m of close)
        hit(
          m,
          tactics.sweepDamage *
            (1 + wave * B.healthGrowth) *
            (1 + deck[2] * B.powerBoost) *
            (boost ? A.empowered : 1),
          true,
        );
    }
  }
  petTimer -= dt;
  if (deck[6] && petTimer <= 0 && near.length) {
    petTimer = B.petDelay / deck[6];
    bolts.push({
      x: heroPos.x + Math.cos(time * 3) * 1.4,
      y: heroPos.y + Math.sin(time * 3) * 1.4,
      h: height(heroPos.x, heroPos.y, season) + 1.5,
      m: near[0],
      d: B.petDamage,
      big: true,
    });
  }
  if (near.length && shot <= 0) {
    heroPos.cast = 1;
    heroPos.angle = Math.atan2(near[0].x - heroPos.x, near[0].y - heroPos.y);
    shot =
      B.interval /
      (1 + rune(0)) /
      (rush ? B.rushRate : 1) /
      (1 + B.rateBoost * deck[1]);
    sound.play("shot");
    for (let i = 0; i <= deck[0]; i++) {
      const big = random() < B.crit + B.luck * deck[4];
      bolts.push({
        x: heroPos.x,
        y: heroPos.y,
        h: height(heroPos.x, heroPos.y, season) + 1.3 + heroPos.jump,
        m: near[i % near.length],
        big,
        d:
          B.power *
          (rules.hero || 1) *
          (boost ? A.empowered : 1) *
          (1 + deck[2] * B.powerBoost + save.levels[1] * B.mageGain) *
          (aim ? B.aimBonus : 1) *
          (big ? 2 : 1) *
          (i ? B.extraPower : 1),
      });
    }
  }
  for (const b of bolts) {
    if (b.m.hp <= 0)
      b.m = targets.find((m) => m.hp > 0 && dist(m, b) < B.reach);
    if (!b.m) {
      b.done = true;
      continue;
    }
    const m = b.m,
      d = dist(b, m),
      s = B.boltSpeed * dt;
    if (duel && b.kind === undefined) {
      const vx = m.x - b.x,
        vy = m.y - b.y;
      const shard = shards.find((q) => {
        if (q.life <= 0) return false;
        const t = d
          ? Math.max(
              0,
              Math.min(
                1,
                s / d,
                ((q.x - b.x) * vx + (q.y - b.y) * vy) / (d * d),
              ),
            )
          : 0;
        return (
          Math.hypot(q.x - b.x - t * vx, q.y - b.y - t * vy) <=
          tactics.clashRadius
        );
      });
      if (shard) {
        shard.hp -= b.big || ice ? tactics.shardHp : 1;
        stats.clashes++;
        burst(shard.x, shard.y, "#a4fcff", 8);
        sound.play("clash");
        if (shard.hp <= 0) shard.life = 0;
        else {
          b.done = true;
          continue;
        }
      }
    }
    if (d < s + m.r) {
      hit(m, b.d, b.big, b.kind !== undefined);
      b.done = true;
      if (b.kind === 1) {
        m.chilled = age + B.slowTime;
        if (b.elite)
          for (const a of targets)
            if (dist(a, m) < B.splash) a.chilled = m.chilled;
      }
      if (b.kind === 0 || (deck[10] && b.big)) {
        const n = targets.find(
          (a) => a !== m && a.hp > 0 && dist(m, a) < B.chainRange,
        );
        if (n) {
          hit(n, b.d * (b.elite ? 2 : 1) * B.arcDamage, false);
          fx.push({ x: m.x, y: m.y, arc: n, life: 0.17 });
        }
      }
      if (b.kind === 2)
        for (const a of targets)
          if (a !== m && dist(m, a) < B.splash)
            hit(a, b.d * (b.elite ? 2 : 1) * B.echo, false);
      if (deck[3] && b.kind === undefined)
        for (const a of targets)
          if (a !== m && dist(m, a) < B.splash)
            hit(a, b.d * B.burn * deck[3], false);
    } else {
      b.x += ((m.x - b.x) * s) / d;
      b.y += ((m.y - b.y) * s) / d;
      b.h += ((height(m.x, m.y, season) + 0.75 - b.h) * s) / d;
      b.h = Math.max(b.h, height(b.x, b.y, season) + 0.45);
    }
  }
  enemies = enemies.filter((m) => m.hp > 0);
  bolts = bolts.filter((b) => !b.done);
  if (!left && !enemies.length) {
    if (coins.some((a) => a.collect == null) && sweep < B.collectionTime) {
      sweep += dt;
      hud();
      return;
    }
    if (perfect) {
      stars++;
      money(B.perfectBonus);
      if (!runMode && !save.medals.includes(wave)) save.medals.push(wave);
      sound.play("chest");
    }
    money(B.income * (1 + save.levels[2]));
    if (!runMode) save.best = Math.max(save.best, wave);
    else if (!runMode.secret && !runMode.rift && !runMode.holiday)
      save.campaignBest = Math.max(
        save.campaignBest,
        runMode.node * A.waves + wave,
      );
    if (wave === limit()) finish(true);
    else {
      show("draft");
      sound.play("win");
    }
  } else hud();
}
function circle(x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function label(x, y, t, col) {
  c.font = "15px Lilita,system-ui";
  c.textAlign = "center";
  c.lineWidth = 3;
  c.strokeStyle = "#352341";
  c.strokeText(t, x, y);
  c.fillStyle = col;
  c.fillText(t, x, y);
}
function draw(dt) {
  shake = Math.max(0, shake - dt * 33);
  render(
    {
      heroPos,
      coins,
      night,
      bolts,
      simTime,
      age,
      gate,
      enemies,
      pads: pads.filter((p) => !p.hidden),
      season,
      map,
      holiday: !!runMode?.holiday,
      duel,
      state,
      time,
      ice,
      shake,
      wave,
      levels: save.levels,
      outfit: save.outfit + (save.regalia + 1) * baseStyles,
    },
    dt,
  );
  c.clearRect(0, 0, 400, 680);
  if (!["play", "pause", "draft", "lost", "won"].includes(state)) return;
  paint(
    c,
    screen,
    {
      time,
      ice,
      age,
      deck,
      heroPos,
      damageFlash,
      curse,
      enemies,
      round,
      flight,
      chain,
      combo,
      rush,
    },
    label,
  );
  for (const a of pads) {
    if (a.hidden || duel || (a.level >= B.towerCap && !(a.jam > age))) continue;
    const { x, y } = screen(a.x, a.y, a.level ? 4.8 : 0),
      ok = purse >= a.cost;
    c.save();
    c.translate(x, y);
    if (ok && !a.level)
      c.scale(1 + Math.sin(time * 4) * 0.045, 1 + Math.sin(time * 4) * 0.045);
    c.fillStyle = ok ? "#124734bd" : "#30284599";
    c.strokeStyle = ok ? "#fff5b0" : "#fff9";
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-22, -14, 44, 28, 6);
    c.fill();
    c.setLineDash(a.level ? [] : [6, 3]);
    c.lineDashOffset = -time * 8;
    c.stroke();
    c.setLineDash([]);
    if (!a.level) label(0, -18, "+", "#fff4bd");
    label(
      0,
      5,
      a.jam > age ? "Fix!" : (a.level ? "↑" : "●") + a.cost,
      a.jam > age ? "#ff8b94" : ok ? "#ffe868" : "#fff",
    );
    c.restore();
  }
  if (!duel && wave >= 2) {
    const a = screen(gate.x, gate.y, gate.hp ? 3.7 : 0);
    if (gate.hp < gateLife()) {
      c.fillStyle = "#32243fd9";
      c.beginPath();
      c.roundRect(a.x - 39, a.y - 13, 78, 25, 11);
      c.fill();
      label(
        a.x,
        a.y + 5,
        (gate.hp ? "Fix " : "Gate ") + "●" + B.gateCost,
        purse >= B.gateCost ? "#ffde6e" : "white",
      );
    }
    if (gate.hp) {
      c.fillStyle = "#2e1a42";
      c.fillRect(a.x - 26, a.y + 14, 52, 6);
      c.fillStyle = "#7affa0";
      c.fillRect(a.x - 25, a.y + 15, (50 * gate.hp) / gateLife(), 4);
    }
  }
  if (treasure && age >= B.burstDelay) {
    const { x, y } = screen(treasure.x, treasure.y);
    circle(x, y, 17 + Math.sin(time * 7) * 2, "#ffb32f");
    circle(x, y, 14, "#be5d2f");
    label(x, y + 5, runMode?.holiday ? "🎁" : "★", "#fff07a");
    label(x, y - 23, runMode?.holiday ? "Gift!" : "Rush!", "#fff2ab");
  }
  if (curse)
    for (const zone of curse.zones) {
      const { x, y } = screen(zone.x, zone.y),
        r = screen(zone.x + B.curseRadius, zone.y).x - x;
      c.fillStyle = "#ff25585e";
      c.strokeStyle = "#ff1749";
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(x, y, r, r * 0.79, 0, 0, 7);
      c.fill();
      c.stroke();
      if (zone === curse.zones[0]) label(x, y - r, "Dodge!", "#fff");
    }
  if (destination) {
    const { x, y } = screen(destination.x, destination.y);
    c.strokeStyle = "white";
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x, y, 15, 10, 0, 0, 7);
    c.stroke();
  }
  for (const m of enemies)
    if (m.hp < m.max || m.type === 3) {
      const { x, y } = screen(m.x, m.y, m.r * 2.7),
        w = 30 * m.r;
      c.fillStyle = "#281c39";
      c.fillRect(x - w / 2, y, w, 5);
      c.fillStyle = ice ? "#83faff" : "#ff6991";
      c.fillRect(x - w / 2 + 1, y + 1, (w - 2) * Math.max(0, m.hp / m.max), 3);
    }
  for (const m of enemies)
    if (m.windup) {
      const q = screen(m.x, m.y, 2);
      label(q.x, q.y, "!", "#ff5252");
    }
  for (const s of shards) {
    const q = screen(s.x, s.y, 1);
    if (s.life <= 0) continue;
    circle(q.x, q.y, 10, ice ? "#166aac" : "#781045");
    circle(
      q.x,
      q.y,
      s.hp < tactics.shardHp ? 5 : 8,
      ice ? "#66faff" : "#ff3363",
    );
    circle(q.x, q.y, 4, "#fff9b7");
  }
  if (slash && age - slash.start < tactics.sweepTime) {
    const u = (age - slash.start) / tactics.sweepTime;
    c.save();
    c.globalAlpha = 1 - u * u;
    for (const dir of [0, Math.PI]) {
      c.beginPath();
      for (let j = 0; j <= 24; j++) {
        const angle = dir + u * Math.PI * 2 - (j * Math.PI) / 28;
        const radius = tactics.sweepRange * (0.6 + u * 0.4) * (1 - j / 100);
        const point = screen(
          slash.x + Math.cos(angle) * radius,
          slash.y + Math.sin(angle) * radius,
          0.65,
        );
        if (!j) c.moveTo(point.x, point.y);
        else c.lineTo(point.x, point.y);
      }
      c.lineCap = "round";
      c.lineWidth = 7;
      c.strokeStyle = "#f39947";
      c.stroke();
      c.lineWidth = 3;
      c.strokeStyle = "#fffbc6";
      c.stroke();
    }
    c.restore();
  }
  for (const a of [...hazards, ...rings]) {
    const q = screen(a.x, a.y),
      r = screen(a.x + (a.r ?? F.radius), a.y).x - q.x;
    c.beginPath();
    c.ellipse(q.x, q.y, r, r * 0.79, 0, 0, Math.PI * 2);
    c.strokeStyle = a.r ? "#ffbe53" : "#ff3460";
    c.lineWidth = 4;
    c.stroke();
    if (a.t) {
      c.fillStyle = "rgba(255,34,72," + 0.6 * (1 - a.t / F.windup) + ")";
      c.fill();
      label(q.x, q.y, "!", "#fff");
    }
  }
  if (protection) {
    const q = screen(heroPos.x, heroPos.y, 1);
    circle(q.x, q.y, 29, "#6fffff66");
  }
  if (duel && enemies.length) {
    const m = enemies[0],
      near = dist(heroPos, m) <= reach();
    c.beginPath();
    for (let j = 0; j <= 60; j++) {
      const t = (j * Math.PI) / 30,
        q = screen(
          m.x + Math.sin(t) * reach(),
          m.y + Math.cos(t) * reach(),
          0.2,
        );
      c.lineTo(q.x, q.y);
    }
    c.strokeStyle = near ? "#7cffee" : "#ffdc62";
    c.lineWidth = 3;
    c.stroke();
    label(
      200,
      121,
      local(near ? "SHIELD DOWN" : "Move inside the ring"),
      c.strokeStyle,
    );
  }
  if (sweep)
    label(
      200,
      125,
      "Collect the gold!  " + Math.ceil(B.collectionTime - sweep),
      "#ffed8a",
    );
  if (wave === 1 && age > 4 && !stats.gold && coins.length && !sweep)
    label(200, 112, "Run over the coins to collect", "#ffeb99");
  label(25, 92, night > 0.5 ? "☾" : "☀", "#fff2ab");
  c.fillStyle = "#271f42";
  c.fillRect(16, 65, 368, 6);
  c.fillStyle = "#ffe57b";
  c.fillRect(17, 66, (366 * (total - left - enemies.length)) / total, 4);
  const marker = screen(heroPos.x, heroPos.y, 1.3 + (heroPos.jump || 0));
  for (const f of fx) {
    f.life -= dt;
    c.globalAlpha = Math.max(0, Math.min(1, f.life * 4));
    const pos = screen(f.x, f.y, 0.8);
    if (f.arc) {
      const end = screen(f.arc.x, f.arc.y, 0.8);
      c.strokeStyle = "#befaff";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(pos.x, pos.y);
      c.lineTo((pos.x + end.x) / 2 + 7, (pos.y + end.y) / 2 - 6);
      c.lineTo(end.x, end.y);
      c.stroke();
      continue;
    }

    if (f.ring) {
      c.strokeStyle = f.color;
      c.lineWidth = f.life * 40;
      c.beginPath();
      c.arc(pos.x, pos.y, (0.56 - f.life) * 1100, 0, 7);
      c.stroke();
      continue;
    }
    f.dx = (f.dx || 0) + f.vx * dt;
    f.dy = (f.dy || 0) + f.vy * dt;
    const x = pos.x + f.dx,
      y = pos.y + f.dy;
    if (!f.label && Math.hypot(x - marker.x, y - marker.y) < 20)
      c.globalAlpha *= 0.2;
    if (f.label)
      label(Math.max(42, Math.min(358, x)), y - 14, f.label, f.color);
    else {
      f.vy += 250 * dt;
      circle(x, y, Math.max(0, f.life * 7), f.color);
    }
  }
  fx = fx.filter((f) => f.life > 0);
  c.globalAlpha = 1;
  if (state === "play") {
    c.save();
    c.translate(marker.x, marker.y - 32 + Math.sin(time * 5) * 2);
    c.beginPath();
    c.moveTo(-8, -5);
    c.lineTo(0, -2);
    c.lineTo(8, -5);
    c.lineTo(0, 5);
    c.closePath();
    c.lineJoin = "round";
    c.lineWidth = 3.5;
    c.strokeStyle = "#40204a";
    c.stroke();
    c.fillStyle = "#fff6ae";
    c.fill();
    c.restore();
  }
  if (state !== "play") {
    if ((state === "draft" || state === "won") && time - transition < 3) {
      const u = time - transition;
      for (let i = 0; i < 80; i++) {
        c.save();
        c.translate(
          (i * 159 + Math.sin(i + u * 5) * 21) % 415,
          u * 340 - ((i * 29) % 430),
        );
        c.rotate(i + u * 6);
        c.fillStyle = ["#ffd735", "#ff5995", "#9dfffc", "#d2a3ff"][i % 4];
        c.fillRect(-3, -6, 6, 12);
        c.restore();
      }
    }
    c.fillStyle = "#17143188";
    c.fillRect(0, 0, 400, 680);
  }
}
let last = performance.now();
function frame(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  if (state !== "pause") time += dt;
  if (state === "play") update(dt);
  draw(state === "pause" ? 0 : dt);
  requestAnimationFrame(frame);
}
show("home");
requestAnimationFrame(frame);
if (TEST)
  window.testGame = {
    finish,
    tuneEclipse: (hp, speed) => {
      B.hardHp = hp;
      B.hardSpeed = speed;
    },
    jump: (n) => {
      wave = n;
      newWave();
    },
    preview: (n = 4) => {
      wave = n;
      purse = n === 4 ? 15 : 100;
      if (n > 4) {
        save.outfit = n === 8 ? 1 : 2;
        deck[6] = 1;
        deck[3] = 1;
      }
      deck[0] = 1;
      deck[1] = 1;
      deck[2] = 1;
      newWave();
    },
    update,
    draw,
    begin,
    show,
    snapshot: () => ({
      state,
      runMode,
      charge,
      duel,
      map,
      wave,
      hp,
      heroPos,
      pads: pads.filter((p) => !p.hidden),
      enemies,
      frost,
      shards,
      slashTimer,
      nova,
      boost,
      round,
      purse,
      save,
      age,
      curse,
      treasure,
      rush,
      stats,
      perfect,
      deck,
      flight,
      dash,
      coins,
      night,
      bolts,
      sweep,
      gate,
    }),
    pad: (i) => screen(pads[i].x, pads[i].y),
    go: (a) => {
      if (a && a.level === 0 && a.kind == null) a.kind = pads.indexOf(a) % 4;
      destination = a;
      aim = {};
    },
    seed: (s) => {
      time = 0;
      let d = s;
      draftRandom = () =>
        (d = (Math.imul(d, 1103515245) + 12345) >>> 0) / 4294967296;
      random = () =>
        (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
    },
  };
