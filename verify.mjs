import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(new URL("Bloomguard.html", import.meta.url).href);
  const tap = (id) => p.locator("[data-id=" + id + "]").tap({ timeout: 3000 });
  await tap("classic");
  await p.reload();
  await tap("continue");
  console.log("Production reload checkpoint restored");
  await p.touchscreen.tap(155, 388);
  for (const id of ["nova", "frost"]) {
    await tap(id);
    assert(await p.locator("[data-id=" + id + "]").isDisabled());
  }
  await tap("pause");
  await tap("resume");
  await tap("pause");
  await tap("quit");
  await tap("town");
  assert.equal(
    await p
      .locator(".panel")
      .evaluate((el) => el.offsetHeight <= el.parentElement.offsetHeight),
    true,
  );
  await tap("start");
  await tap("launch");
  assert.deepEqual(errors, []);
  console.log("Chrome touch spells, pause, village, retry passed");
  await p.goto(new URL("test.html", import.meta.url).href);
  await tap("classic");
  await p.waitForFunction(() => window.testGame.snapshot().age > 0.8);
  const pad = await p.evaluate(() =>
    testGame.pad(testGame.snapshot().pads.findIndex((a) => !a.level)),
  );
  const rect = await p.locator("#overlay").boundingBox();
  await p.touchscreen.tap(
    rect.x + (pad.x * rect.width) / 400,
    rect.y + (pad.y * rect.height) / 680,
  );
  await tap("place2");
  await p.waitForFunction(
    () => testGame.snapshot().pads.some((a) => a.kind === 2 && a.level === 1),
    null,
    {
      timeout: 5000,
    },
  );
  console.log("Tap to choose and fund Ember passed");
  const runs = await p.evaluate(() => {
    const g = window.testGame;
    const click = (id) =>
      document.querySelector("[data-id=" + id + "]")?.click();
    return [0, 1, 2].flatMap((active) =>
      [1, 2, 3, 4, 5].map((seed) => {
        g.seed(seed);
        g.begin();
        let steps = 0,
          record = [];
        while (++steps < 20000) {
          let { state, pads, purse, enemies, hp, wave, age } = g.snapshot();
          if (state === "draft") {
            record.push(hp);
            const options = [...document.querySelectorAll(".row")];
            const next = active
              ? [0, 3, 2, 1, 11, 6, 4, 5, 9, 7, 10, 8]
                  .map((i) => options.find((b) => b.dataset.id === "pick" + i))
                  .find(Boolean)
              : options[seed % options.length];
            next.click();
            continue;
          }
          if (state !== "play") break;
          if (active) {
            const a = pads.find((a) => a.level < 3 && a.cost <= purse);
            const { curse, treasure } = g.snapshot();
            if (active === 2 && curse) g.go({ x: curse.x > 0 ? -2 : 3, y: 5 });
            else if (active === 2 && treasure && age > 4) g.go(treasure);
            else if (a) g.go(a);
            else g.go({ x: 1, y: 5 });
            if (enemies.filter((m) => m.progress > 0.35).length > 7)
              click("nova");
            if (enemies.some((m) => m.progress > 0.6)) click("frost");
          }
          g.update(1 / 30);
        }
        const { state, wave, hp, deck } = g.snapshot();
        return [
          state,
          wave,
          hp,
          Math.round(steps / 30),
          record.join(","),
          deck.join(","),
        ];
      }),
    );
  });
  console.log(
    "Victories out of 5 for idle, build, dodge + collect",
    [0, 5, 10].map(
      (i) => runs.slice(i, i + 5).filter((r) => r[0] === "won").length,
    ),
  );
  assert(runs.slice(0, 5).every((r) => r[0] === "lost"));
  assert(runs.slice(10).some((r) => r[0] === "won"));
  assert.deepEqual(errors, []);
  await tap("town");
  await tap("buy0");
  await p.reload();
  assert.equal(await p.evaluate(() => testGame.snapshot().save.levels[0]), 1);
  console.log("Saved village purchase survived reload");
} finally {
  await browser.close();
}
