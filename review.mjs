import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const dir = fs.mkdtempSync("capture-");
console.log(dir);
try {
  const p = await browser.newPage({
    viewport: { width: 400, height: 680 },
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(new URL("test.html", import.meta.url).href);
  const shot = async (n) => p.screenshot({ path: dir + "/" + n + ".png" });
  await p.waitForTimeout(1000);
  await shot("home");
  await p.locator("[data-id=closet]").tap();
  await p.evaluate(() => {
    testGame.snapshot().save.medals = Array.from(
      { length: 12 },
      (_, i) => i + 1,
    );
    testGame.show("closet");
  });
  await p.locator("[data-id=wear2]").tap();
  await p.waitForTimeout(600);
  await shot("closet");
  await p.locator("[data-id=home]").tap();
  await p.locator("[data-id=classic]").tap();
  for (const wave of [1, 4, 8, 12]) {
    await p.evaluate((w) => {
      const g = testGame;
      g.seed(w);
      g.begin();
      g.jump(w);
      g.go(g.snapshot().pads[0]);
      for (let i = 0; i < 245; i++) g.update(1 / 30);
    }, wave);
    await p.waitForTimeout(500);
    await shot("wave" + wave);
    const times = await p.evaluate(async () => {
      let t = performance.now(),
        times = [];
      for (let i = 0; i < 60; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        const now = performance.now();
        times.push(now - t);
        t = now;
      }
      return times;
    });
    console.log(
      "Wave",
      wave,
      "FPS",
      Math.round((times.length * 1000) / times.reduce((a, b) => a + b)),
      "p95 frame ms",
      times.sort((a, b) => a - b)[56].toFixed(1),
    );
  }
  for (const state of ["pause", "draft", "town", "book"]) {
    await p.evaluate((state) => {
      testGame.begin();
      testGame.show(state);
    }, state);
    await p.waitForTimeout(600);
    await shot(state);
    assert(
      await p
        .locator(".panel")
        .evaluate(
          (e) =>
            e.getBoundingClientRect().top >= 0 &&
            e.getBoundingClientRect().bottom <= innerHeight,
        ),
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
