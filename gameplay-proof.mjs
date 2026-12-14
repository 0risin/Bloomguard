#!/usr/bin/env node
// Run node build.mjs --test first. This read-only proof never rebuilds the page.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import B from "./balance.json" with { type: "json" };

const browser = await chromium.launch({ channel: "chrome", timeout: 15000 });
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.setDefaultTimeout(7500);
  await page.goto(new URL("./test.html", import.meta.url).href);
  assert.deepEqual(errors, []);
  assert(
    await page.evaluate(() => typeof window.testGame?.jump === "function"),
    "Build fresh test.html with node build.mjs --test",
  );
  const tap = (id) => page.locator('[data-id="' + id + '"]').tap();
  await tap("classic");
  await tap("dash");
  await page.waitForFunction(
    () => testGame.snapshot().stats.dashes === 1 && !testGame.snapshot().flight,
  );
  assert(await page.locator("[data-id=dash]").isDisabled());
  const report = await page.evaluate((B) => {
    const g = window.testGame,
      s = g.snapshot;
    const results = [];
    function check(ok, label) {
      if (!ok)
        throw Error(
          label + " failed on wave " + s().wave + " at " + s().age.toFixed(2),
        );
    }
    const close = (a, b) => Math.abs(a - b) < 1e-6;
    const button = (id) => document.querySelector('[data-id="' + id + '"]');
    function click(id) {
      const b = button(id);
      check(b && !b.disabled, "Enabled " + id);
      b.click();
    }
    function until(condition, limit, label) {
      for (
        let i = 0;
        i < limit * 30 && s().state === "play" && !condition();
        i++
      )
        g.update(1 / 30);
      check(condition(), label);
    }
    const start = (wave = 1, hard = false) => {
      g.seed(57);
      g.begin(hard);
      if (wave > 1) g.jump(wave);
      check(s().state === "play" && s().wave === wave, "Start wave");
      g.update(1 / 30);
    };
    const p = s().heroPos;
    check(close(Math.hypot(p.x, p.y - 1), B.dashRange), "Dash distance");
    button("dash").click();
    check(s().stats.dashes === 1, "Dash cooldown blocks second tap");
    until(() => !s().dash, B.dash + 1, "Dash recharge");
    check(!button("dash").disabled, "Re-enable dash");
    results.push("touch dash, travel, cooldown");

    start();
    until(() => s().coins.length > 0, 15, "Coin drop");
    check(
      s().purse === B.startGold && s().stats.gold === 0,
      "Uncollected loot is not credited",
    );
    const first = s().coins[0];
    g.go(first);
    until(() => first.collect !== null, 4, "Coin pickup");
    check(s().purse >= B.startGold + first.value, "Pickup credited");
    results.push("Uncollected gold stays on map and movement banks coins");
    // Natural opening wave. Earn tower funds, collect the star and clear the draft.
    start();
    const build = (i) => {
      const a = s().pads[i],
        { level, cost } = a,
        prior = s().stats.builds;
      check(s().purse >= cost, "Tower affordable " + i);
      g.go(a);
      until(() => a.level === level + 1, 4, "Build " + i);
      check(
        s().stats.builds === prior + 1 && a.cost === cost * B.towerMultiplier,
        "Tower price and build count",
      );
    };
    const vacant = s().pads.findIndex((a) => !a.level);
    check(s().pads.filter((a) => a.level === 1).length === 1, "One starter");
    build(vacant);
    check(s().purse === B.startGold - B.pads[0][2], "Tower charge");
    g.go(s().treasure);
    until(() => s().rush > 0, B.burstDelay + 2, "Star rush");
    check(!s().treasure && s().stats.rushes === 1, "Star consumption");
    g.go({ x: 1, y: 6 });
    until(() => s().age > 9, 10, "Gather pack");
    click("nova");
    for (let i = 0; i < 1500 && s().state === "play"; i++) {
      const target = s().coins.find((c) => c.collect === null);
      if (target) g.go(target);
      g.update(1 / 30);
    }
    check(s().state === "draft", "Opening clear");
    results.push(
      "Opening sweep banked " + s().stats.gold + " coins, purse " + s().purse,
    );
    check(s().perfect && s().save.medals.includes(1), "Perfect medal");
    const choices = () =>
      Array.from(
        document.querySelectorAll("[data-id^=pick]"),
        (b) => b.dataset.id,
      );
    const before = choices();
    click("reroll");
    const after = choices();
    check(
      !button("reroll") &&
        new Set(after).size === 3 &&
        before.join() !== after.join(),
      "One fresh draft",
    );
    click(after[0]);
    check(
      s().wave === 2 && s().deck[Number(after[0].slice(4))] === 1,
      "Draft selection",
    );
    for (let i = 0; i < B.pads.length; i++) {
      if (i === vacant) continue;
      for (let tick = 0; tick < 750 && s().purse < s().pads[i].cost; tick++) {
        const drop = s().coins.find((c) => c.collect === null);
        g.go(drop || { x: 1, y: 8 });
        g.update(1 / 30);
      }
      build(i);
    }
    check(s().stats.builds === B.pads.length, "Build stats across waves");
    results.push("four towers, rush, perfect medal, reroll and draft");
    // Force draft screens in the test harness to exercise every multi-digit card ID.
    for (let i = 10; i < B.cards.length; i++) {
      start();
      for (let attempt = 0; attempt < 80 && !button("pick" + i); attempt++)
        g.show("draft");
      click("pick" + i);
      check(s().deck[i] === 1, "Card " + i);
    }
    results.push("multi-digit card IDs");

    // Move real encounter units to the relevant point on the path to isolate
    // individual reactions without waiting for unrelated attacks or reinforcements.
    function fixture(wave, trait) {
      start(wave);
      const m = s().enemies.find((e) => e.trait === trait);
      check(m, "Spawn " + trait);
      s().enemies.splice(0, s().enemies.length, m);
      return m;
    }
    const boss = fixture(4, "");
    boss.progress = 0.65;
    g.update(1 / 30);
    click("dash");
    const flight = s().flight;
    for (let i = 0; i < 12 && !flight.seen.has(boss); i++) {
      s().bolts.length = 0;
      g.update(1 / 30);
    }
    check(flight.seen.has(boss), "Dash collision");
    check(
      close(boss.max - boss.hp, B.dashPower * (1 + 4 * B.healthGrowth)),
      "Dash damage on contact",
    );
    results.push("dash collision and damage (isolated boss)");
    const runner = fixture(3, "haste");
    runner.role = "march";
    const velocity = (progress) => {
      runner.progress = progress;
      g.update(1 / 30);
      return runner.progress - progress;
    };
    check(
      close(velocity(0.51) / velocity(0.49), B.sprint),
      "Haste acceleration",
    );
    const ward = fixture(5, "ward");
    ward.progress = 0.58;
    g.update(1 / 30);
    click("nova");
    check(
      !ward.trait && ward.hp === ward.max && s().stats.shield === 1,
      "Ward absorbs first hit",
    );
    until(() => ward.hp < ward.max, 3, "Ward no longer blocks");
    const split = fixture(6, "split");
    split.progress = 0.59;
    split.hp = 0.1;
    until(() => s().stats.splits === 1, 3, "Split on projectile impact");
    const children = s().enemies.filter(
      (m) => m.r === B.radii[0] * B.splitScale,
    );
    check(
      children.length === 2 &&
        children.every(
          (m) => !m.trait && close(m.max, split.max * B.splitHealth),
        ) &&
        close(
          Math.abs(children[1].offset - children[0].offset),
          2 * B.splitOffset,
        ),
      "Split descendants",
    );
    results.push("haste, ward, split reactions (isolated fixtures)");

    start(4);
    until(() => !!s().curse, B.curseDelay + 2, "Boss telegraph");
    const hp = s().hp;
    click("dash");
    until(() => !s().curse, B.curseWindup + 1, "Boss curse resolution");
    check(s().stats.dodges === 1 && s().hp === hp, "Escaped boss curse");
    start();
    const basic = s().enemies[0];
    const base = basic.progress;
    g.update(1 / 30);
    start(1, true);
    const elite = s().enemies[0];
    const boosted = elite.progress;
    g.update(1 / 30);
    check(
      close(elite.max / basic.max, B.hardHp) &&
        close(
          (elite.progress - boosted) / (basic.progress - base),
          B.hardSpeed,
        ),
      "Eclipse HP and speed",
    );
    check(
      Object.values(s().stats).every((n) => n === 0),
      "New run resets stats",
    );
    results.push("boss dodge, Eclipse health and speed, stats reset");
    start(12);
    const spurs = new Set();
    for (let i = 0; i < 185; i++) {
      g.update(1 / 30);
      for (const m of s().enemies) if (m.lane) spurs.add(m.lane);
    }
    check(spurs.size === 3, "Three later branches");
    check(s().stats.flanks > 0, "Off-road attacks");
    start(2);
    const guard = s().gate;
    guard.hp = B.gateMax;
    const ram = s().enemies[0];
    ram.progress = B.gateLocation;
    g.update(1 / 30);
    check(
      guard.hp < B.gateMax && ram.hp < ram.max,
      "Gate absorbs damage and counters",
    );
    start();
    until(() => s().night > 0.9, B.dayLength, "Nightfall");
    results.push("Three late branches, raids, defensive gate and nightfall");
    start();
    check(s().pads.length === 2, "Two opening plots");
    const startGold = s().purse;
    click("auto");
    until(() => s().nova > 0 && s().frost > 0, 30, "Auto combo");
    check(
      s().purse === startGold && !s().stats.dashes,
      "Auto spent gold or moved",
    );
    const cool = s().nova;
    g.update(1 / 30);
    check(s().nova < cool, "Cooldown preserved");
    click("auto");
    g.begin(false, { node: 0, seed: 1 });
    check(s().pads.length === 2, "Atlas starter sites");
    g.jump(3);
    check(s().pads.length === 3, "Third site");
    g.jump(6);
    check(s().pads.length === 4, "Fourth site");
    results.push("Auto combo, cooldowns, no spending and gradual sites");
    // Separate tower support from hero damage outside the guardian shield.
    g.begin(false, { node: 0, seed: 1 });
    g.jump(10);
    Object.assign(s().heroPos, { x: 6, y: 12 });
    g.update(1 / 30);
    const guardian = s().enemies[0];
    Object.assign(s().heroPos, { x: 6, y: 12 });
    s().bolts.length = 0;
    until(() => guardian.hp < guardian.max, 3, "Tower fire through the shield");
    check(s().stats.sweeps === 0, "No distant melee damage");
    g.jump(10);
    g.update(1 / 30);
    const foe = s().enemies[0];
    s().bolts.length = 0;
    const shard = { x: 4, y: 4, angle: 0, curve: 0, life: 3, hp: 2 };
    s().shards.push(shard);
    const fire = () =>
      s().bolts.push({ x: shard.x, y: shard.y, h: 1, d: 1, m: foe });
    fire();
    g.update(1 / 30);
    check(shard.hp === 1 && s().stats.clashes === 1, "First projectile clash");
    fire();
    g.update(1 / 30);
    check(
      shard.hp === 0 && s().stats.clashes === 2,
      "Second clash breaks shard",
    );
    const tracer = { ...shard, x: 5, hp: 2, life: 3 };
    s().shards.push(tracer);
    g.update(1 / 30);
    const normal = tracer.x - 5,
      priorX = tracer.x;
    click("frost");
    g.update(1 / 30);
    check(
      tracer.x > priorX && tracer.x - priorX < normal / 2,
      "Frozen bullets slow",
    );
    // A close pair and a distant control on the same road.
    start();
    const pair = s().enemies;
    const unit = pair[0];
    Object.assign(unit, { hp: 100, max: 100, role: "march", progress: 0.51 });
    pair.splice(1, pair.length - 1, { ...unit }, { ...unit, progress: 0.8 });
    g.update(1 / 30);
    const [one, two, other] = s().enemies;
    Object.assign(s().heroPos, { x: one.x, y: one.y });
    s().bolts.length = 0;
    const swings = s().stats.sweeps;
    g.update(1 / 30);
    check(
      s().stats.sweeps === swings + 1 &&
        one.hp < 100 &&
        two.hp < 100 &&
        other.hp === 100,
      "Sweep hits nearby pair",
    );
    for (let i = 0; i < 15; i++) g.update(1 / 30);
    check(
      s().stats.sweeps === swings + 1 && s().slashTimer > 0,
      "Melee recovery",
    );
    results.push(
      "Tower shield support, projectile HP, frozen speed and multi-hit sweep cooldown",
    );
    return results;
  }, B);
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  assert.deepEqual(errors, []);
  console.log(report.join("\n") + "\nNo uncaught exceptions or console errors");
} finally {
  await browser.close();
}
