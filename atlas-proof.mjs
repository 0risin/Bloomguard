import { chromium } from "playwright";
import assert from "node:assert/strict";
import trails from "./trails.json" with { type: "json" };
import { plan, count } from "./atlas.js";
import A from "./atlas.json" with { type: "json" };
import fs from "node:fs";
import { road, F } from "./frontier.js";
const layouts = new Set(),
  roads = new Set(),
  roles = new Set();

for (let node = 0; node < count; node++)
  for (let wave = 1; wave <= A.waves; wave++) {
    const { round, world, duel, variant } = plan(
      { node, seed: node + 1 },
      wave,
    );
    assert.equal(world, Math.floor(node / A.nodes));
    assert.equal(duel, wave === A.waves);
    assert(round.groups.every((g) => g.units.length));
    roads.add(JSON.stringify(road(world, variant)));
    for (const g of round.groups)
      for (const m of g.units) if (m.special) roles.add(m.special);
    layouts.add(JSON.stringify(round));
  }
assert.equal(roads.size, count);
for (const [role] of F.raiders) assert(roles.has(role));
console.log("Distinct roads", roads.size, "Special roles", roles.size);
console.log(
  "Atlas",
  count * A.waves,
  "encounters,",
  layouts.size,
  "distinct schedules including timing",
);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await p.addInitScript(() => {
    const make = AudioContext.prototype.createWaveShaper;
    AudioContext.prototype.createWaveShaper = function () {
      const node = make.call(this);
      window.meter = this.createAnalyser();
      node.connect(window.meter);
      return node;
    };
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  p.setDefaultTimeout(5000);
  const tap = (id) => p.locator("[data-id=" + id + "]").tap();
  const shot = async (n) => {
    await p.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect.getTiming().iterations !== Infinity)
          .map((a) => a.finished),
      ),
    );
    const ok = await p.evaluate(() => {
      const b = document.querySelector("main").getBoundingClientRect();
      return [...document.querySelectorAll("button")].every((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.top >= b.top &&
          r.bottom <= b.bottom &&
          r.left >= b.left &&
          r.right <= b.right
        );
      });
    });
    if (process.env.CAPTURE) {
      fs.mkdirSync("capture-atlas", { recursive: true });
      await p.screenshot({ path: "capture-atlas/" + n + ".png" });
    }
    assert(ok, n + " bounds");
  };
  await p.goto(
    process.argv[2] || new URL("Bloomguard.html", import.meta.url).href,
  );
  await p.evaluate(() =>
    localStorage.setItem(
      "bloomguard-v1",
      JSON.stringify({ coins: 2543, best: 12, wins: 1, stamp: Date.now() }),
    ),
  );
  await p.reload();
  await shot("home");
  assert.match(await p.locator(".top").innerText(), /0 \/ 1000/);
  await tap("start");
  assert.match(await p.locator(".panel").innerText(), /Island 1 · 10 waves/);
  await tap("launch");
  await p.reload();
  await shot("campaign-save");
  await tap("continue");
  const readSave = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("bloomguard-v1")));
  assert.equal((await readSave()).run.mode.node, 0);
  await tap("pause");
  await tap("quit");
  await tap("home");
  await tap("classic");
  await p.reload();
  await shot("classic-save");
  await tap("start");
  assert.match(
    await p.locator(".panel").innerText(),
    /replaces your checkpoint/,
  );
  assert.equal((await readSave()).run.mode, null);
  await p.reload();
  await tap("continue");
  await tap("pause");
  await tap("quit");
  await tap("home");
  await tap("town");
  await shot("town");
  await tap("council");
  await shot("council");
  await tap("plot1");
  await tap("town");
  await tap("forge");
  await shot("forge");
  await tap("train0");
  await tap("town");
  await tap("home");
  await tap("closet");
  for (const [i, n] of ["loaf", "ruby", "cocoa"].entries()) {
    await tap("wear" + (10 + i));
    await shot(n);
    await tap("home");
    await tap("winter");
    await tap("launch");
    await p.reload();
    await tap("continue");
    const saved = await p.evaluate(() =>
      JSON.parse(localStorage.getItem("bloomguard-v1")),
    );
    assert.equal(saved.outfit, 10 + i);
    assert(saved.run.mode.holiday);
    await tap("dash");
    await shot(n + "-combat");
    await tap("pause");
    await tap("quit");
    await tap("home");
    await tap("closet");
  }
  await tap("wear5");
  await shot("wardrobe");
  await tap("home");
  await tap("atlas");
  await shot("atlas");
  assert(await p.locator("[data-id=trail]").isDisabled());
  assert.equal(
    new Set(trails.worlds.map((w) => w[10].join())).size,
    A.worlds.length,
  );
  for (let i = 0; i < A.worlds.length; i++) {
    if (i) await tap("forth");
    await shot("map-" + i);
    await p.waitForFunction(() => {
      const buf = new Float32Array(window.meter.fftSize);
      window.meter.getFloatTimeDomainData(buf);
      return buf.some((x) => Math.abs(x) > 0.001);
    });
  }
  console.log("Web Audio output on all Atlas pages");
  await tap("home");
  await tap("atlas");
  await tap("isle0");
  await shot("prepare");
  await tap("kit");
  await shot("battle");
  await p.reload();
  await tap("continue");
  const save = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("bloomguard-v1")),
  );
  assert.equal(
    save.coins,
    2543 - F.plots[1][3] - A.kit - A.forge[0][3] - A.wardrobe[0][3],
  );
  assert.equal(save.run.mode.node, 0);
  assert.equal(save.run.pads.length, 7);
  assert.equal(save.run.pads[6].watch, 1);
  assert.equal(save.outfit, 5);
  await tap("pause");
  await shot("pause");
  await tap("quit");
  await tap("atlas");
  await tap("rift");
  await tap("launch");
  await p.reload();
  await tap("continue");
  assert(
    await p.evaluate(
      () => JSON.parse(localStorage.getItem("bloomguard-v1")).run.mode.rift,
    ),
  );
  assert.deepEqual(errors, []);
  for (const frontier of [A.nodes, count - 1, count]) {
    await p.evaluate(
      (frontier) =>
        localStorage.setItem(
          "bloomguard-v1",
          JSON.stringify({ frontier, best: 12, wins: 1, stamp: Date.now() }),
        ),
      frontier,
    );
    await p.reload();
    await shot("frontier-" + frontier);
    assert(
      (await p.locator(".top").innerText()).includes(
        frontier * A.waves + " / " + count * A.waves,
      ),
    );
    await tap("start");
    if (frontier === count) {
      await shot("completed");
      await tap("trail");
      await shot("revealed");
      await p.reload();
      await tap("atlas");
      assert.deepEqual((await readSave()).paths, [A.worlds.length - 1]);
      await tap("trail");
      await shot("hidden");
      await tap("launch");
      await p.reload();
      await tap("continue");
      assert((await readSave()).run.mode.secret);
      await tap("pause");
      await tap("quit");
      await tap("atlas");
      assert(await p.locator("[data-id=isle99]").isVisible());
    } else {
      assert(
        (await p.locator(".panel").innerText()).includes(
          A.worlds[Math.floor(frontier / A.nodes)][0],
        ),
      );
      await tap("launch");
      assert.equal((await readSave()).run.mode.node, frontier);
      await p.reload();
      await shot("resume-" + frontier);
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "Mobile shop, Atlas home routing, completion, old bank and reload passed",
  );
  if (!process.argv[2]) {
    await p.goto(new URL("test.html", import.meta.url).href);
    const verified = await p.evaluate(
      ({ worlds, nodes, bonus, gold, step, waves }) => {
        const t = testGame,
          s = t.snapshot().save;
        s.frontier = worlds.length * nodes;
        const baseline = s.coins;
        const start = t.snapshot().save.campaignBest;
        let expected = baseline;
        for (const [world, row] of worlds.entries()) {
          const mode = {
            secret: true,
            node: world * nodes + row[5] - 1,
            seed: 1,
          };
          t.begin(false, mode);
          const initial = t.snapshot().purse;
          t.jump(waves);
          if (!t.snapshot().duel) throw Error("Missing duel");
          t.finish(true);
          expected += gold + step * world;
          t.begin(false, mode);
          if (t.snapshot().purse !== initial + bonus)
            throw Error("Missing bonus");
          t.finish(true);
          if (
            s.coins !== expected ||
            s.campaignBest !== start ||
            s.frontier !== worlds.length * nodes
          )
            throw Error("Duplicate payout or story drift");
        }
        const result = s.trophies.length;
        s.trophies = [];
        s.coins = baseline;
        s.frontier = 0;
        return result;
      },
      { ...trails, nodes: A.nodes },
    );
    assert.equal(verified, A.worlds.length);
    console.log("Secret duels, permanent bonuses and replay guards passed");
    for (let node = 0; node < count; node += A.nodes) {
      await p.evaluate((node) => {
        const t = testGame;
        t.begin(false, { node, seed: node + 1 });
        t.update(0.03);
        t.draw(0.03);
        t.jump(10);
        t.update(0.03);
        t.draw(0.03);
      }, node);
      if (!node) await shot("duel");
    }
    assert.deepEqual(errors, []);
    await p.evaluate(() => {
      const t = testGame;
      t.begin(false, { holiday: true, node: 0, seed: 25 });
      t.jump(5);
      t.update(0.03);
      t.draw(0.03);
    });
    await shot("gift-thief");
    await p.evaluate(() => {
      const t = testGame,
        s = t.snapshot().save;
      s.frontier = 1;
      s.portal = {
        rift: true,
        node: 1,
        seed: 123,
        runes: [0, 0, 0],
        reward: true,
      };
      t.show("home");
    });
    await tap("closet");
    await tap("regalia");
    await shot("regalia");
    await tap("wing0");
    await shot("winged");
    await tap("home");
    await tap("atlas");
    await tap("journey");
    await tap("relic1");
    await tap("launch");
    assert.equal(
      await p.evaluate(() => testGame.snapshot().runMode.runes[1]),
      1,
    );
    await p.evaluate(() => {
      const s = testGame.snapshot().save;
      s.frontier = 0;
      s.regalia = -1;
    });
    const results = await p.evaluate(
      ({ full, upgraded, plots, routes }) => {
        const g = testGame,
          s = g.snapshot,
          act = (id) => document.querySelector("[data-id=" + id + "]")?.click();
        sound.mute(true);
        const results = [];
        for (const [node, rank, seed = 3] of routes ??
          (full
            ? Array.from({ length: 100 }, (_, i) => [
                i,
                Math.min(12, Math.floor(i / 8) + 2),
                i + 1,
              ])
            : [
                [-1, 3],
                [0, 0],
                [0, 3],
                [20, 5],
                [50, 8],
                ...Array.from({ length: 8 }, (_, i) => [99, 12, i + 1]),
              ])) {
          g.seed(seed);
          s().save.plots = plots.map((row) => (upgraded ? row[4] : 0));
          s().save.levels.fill(Math.min(6, rank));
          s().save.forge.fill(rank);
          g.begin(
            false,
            node === -1
              ? { node: 0, seed: 25, holiday: true }
              : routes
                ? { node, seed: node + 101, secret: true }
                : { node, seed: node + 1 },
          );
          for (let t = 0; t < 20000; t++) {
            const {
              state,
              pads,
              purse,
              coins,
              curse,
              enemies,
              duel,
              gate,
              hp,
              wave,
              heroPos,
            } = s();
            if (state === "draft") {
              act(
                "pick" +
                  [
                    ...(hp < 9 ? [5] : []),
                    0,
                    3,
                    2,
                    1,
                    11,
                    6,
                    4,
                    5,
                    9,
                    7,
                    10,
                    8,
                  ].find((i) =>
                    document.querySelector("[data-id=pick" + i + "]"),
                  ),
              );
              continue;
            }
            if (state !== "play") break;
            if (t % 8 === 0) {
              const build = pads
                .filter((a) => a.level < 6 && a.cost <= purse)
                .sort((a, b) => a.cost - b.cost)[0];
              if (duel && enemies.length) {
                const m = enemies[0];
                g.go({
                  x: m.x + (curse && curse.x > m.x ? -2 : 2),
                  y: m.y + (curse && curse.y > m.y ? -2 : 2),
                });
              } else
                g.go(
                  build ||
                    (wave > 1 && !gate.hp && purse >= 18
                      ? gate
                      : coins.find((c) => c.collect === null)) || {
                      x: 1,
                      y: 5,
                    },
                );
              if (enemies.length > 6 || duel) {
                act("super");
                act("frost");
                act("nova");
              }
            }
            g.update(1 / 30);
          }
          if (!["lost", "won"].includes(s().state)) throw Error("Stalled wave");
          if (node === -1 && !s().save.noel)
            throw Error("Christmas reward missing");
          results.push([
            node,
            rank,
            s().state,
            s().wave,
            s().hp,
            s().stats.builds,
            s().duel ? Math.ceil(s().enemies[0]?.hp || 0) : null,
          ]);
        }
        if (!routes && !full && s().save.frontier !== 1)
          throw Error("Replay unlocked extra island");
        return results;
      },
      {
        routes: process.env.TRAILS
          ? trails.worlds.map((row, i) => [i * A.nodes + row[5] - 1, i + 2])
          : null,
        full: !!process.env.FULL,
        upgraded: !!process.env.CITADEL,
        plots: F.plots,
      },
    );
    if (process.env.TRAILS) {
      console.table(results);
      assert(results.some((r) => r[2] === "won"));
    } else if (process.env.FULL) {
      console.log(
        "Islands simulated",
        results.length,
        "wins",
        results.filter((r) => r[2] === "won").length,
        "early losses",
        results.filter((r) => r[3] < 10).map((r) => [r[0] + 1, r[3]]),
      );
    } else {
      console.table(results);
      assert(results.some((r) => r[0] === 99 && r[2] === "won"));
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
