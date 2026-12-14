import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import B from "./balance.json" with { type: "json" };
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
try {
  await page.goto(new URL("test.html", import.meta.url).href);
  const calibrate = process.argv.includes("--calibrate");
  const rows = await page.evaluate(
    ({ B, calibrate }) => {
      const runs = [],
        g = window.testGame;
      sound.mute(true);
      const act = (id) =>
        document.querySelector("[data-id=" + id + "]")?.click();
      for (const [health, speed] of calibrate
        ? [
            [4, 1.35],
            [4.5, 1.4],
            [5, 1.4],
            [5.5, 1.4],
            [6, 1.4],
          ]
        : [[B.hardHp, B.hardSpeed]]) {
        g.tuneEclipse(health, speed);
        for (let seed = 1; seed <= (calibrate ? 8 : 24); seed++) {
          for (let policy = calibrate ? 6 : 0; policy < 8; policy++) {
            g.seed(seed);
            g.snapshot().save.levels.fill(policy === 7 ? B.cap : 0);
            g.begin(policy >= 6);
            let ticks = 0,
              steps = 0,
              perfect = 0;
            while (ticks++ < 15000) {
              const {
                state,
                pads,
                purse,
                enemies,
                wave,
                age,
                curse,
                treasure,
                hp,

                gate,
                coins,
              } = g.snapshot();
              if (state === "draft") {
                if (g.snapshot().perfect) perfect++;
                const priority = [0, 3, 2, 1, 11, 6, 4, 5, 9, 7, 10, 8];
                if (hp < 6) priority.unshift(5);
                const id = priority.find((i) =>
                  document.querySelector("[data-id=pick" + i + "]"),
                );
                act("pick" + id);
                continue;
              }
              if (state !== "play") break;
              if (policy && ticks % 9 === 1) {
                const build = pads.find(
                  (a) => a.level < B.towerCap && a.cost <= purse,
                );
                if (policy >= 3 && curse)
                  g.go({ x: curse.x > 0 ? -3 : 3, y: 6 });
                else if (policy >= 3 && treasure && age > B.burstDelay)
                  g.go(treasure);
                else if (policy >= 5 && pads.some((a) => a.jam > age))
                  g.go(pads.find((a) => a.jam > age));
                else if (
                  policy >= 5 &&
                  wave >= 2 &&
                  gate.hp === 0 &&
                  purse >= B.gateCost
                )
                  g.go(gate);
                else if (build) g.go(build);
                else if (policy >= 5 && coins.some((c) => c.collect === null))
                  g.go(coins.find((c) => c.collect === null));
                else g.go({ x: 1, y: 5 });
                if (policy >= 4) {
                  if (
                    enemies.filter((m) => m.progress > 0.35).length > 7 ||
                    enemies.some((m) => m.type === 3 && m.progress > 0.5)
                  ) {
                    act("frost");
                    act("nova");
                  }
                } else if (policy >= 2) {
                  if (enemies.filter((m) => m.progress > 0.35).length > 7)
                    act("nova");
                  if (enemies.some((m) => m.progress > 0.6)) act("frost");
                }
              }
              g.update(1 / 30);
              steps++;
            }
            const { state, wave, hp, stats } = g.snapshot();
            if (state === "won" && g.snapshot().perfect) perfect++;
            runs.push({
              health,
              speed,
              seed,
              policy,
              state,
              wave,
              hp,
              seconds: +(steps / 30).toFixed(1),
              perfect,
              ...stats,
            });
          }
        }
      }
      return runs;
    },
    { B, calibrate },
  );
  assert.deepEqual(errors, []);
  assert(rows.every((r) => ["won", "lost"].includes(r.state)));
  if (calibrate) {
    const counts = {};
    for (const r of rows) {
      const key = r.health + "x health " + r.speed + "x speed";
      counts[key] ??= { noVillage: 0, maxVillage: 0 };
      if (r.state === "won")
        counts[key][r.policy === 6 ? "noVillage" : "maxVillage"]++;
    }
    console.table(counts);
  } else {
    const median = (arr) => {
      const a = arr.sort((a, b) => a - b);
      return (a[11] + a[12]) / 2;
    };
    const summary = [
      "Auto",
      "Build + hold",
      "Also cast",
      "Also dodge + collect",
      "Active with paired casts",
      "Loot + gate + repairs",
      "Eclipse, no village upgrades",
      "Eclipse, full village",
    ].map((strategy, i) => {
      const data = rows.filter((r) => r.policy === i);
      return {
        strategy,
        wins: data.filter((r) => r.state === "won").length,
        medianWave: median(data.map((r) => r.wave)),
        medianSeconds: +median(data.map((r) => r.seconds)).toFixed(2),
        medianPerfect: median(data.map((r) => r.perfect)),
      };
    });
    console.table(summary);
    fs.writeFileSync("trials.json", JSON.stringify({ summary, rows }, null, 2));
  }
} finally {
  await browser.close();
}
