import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const failures = [];
  p.on("pageerror", (e) => failures.push(String(e)));
  p.setDefaultTimeout(5000);
  await p.goto(
    process.argv[2] ?? new URL("Bloomguard.html", import.meta.url).href,
  );
  assert(await p.evaluate(() => !window.testGame));
  const tap = (id) => p.locator("[data-id=" + id + "]").tap();
  await tap("classic");
  const r = await p.locator("#overlay").boundingBox();
  const touch = (x, y) =>
    p.touchscreen.tap(r.x + (r.width * x) / 400, r.y + (r.height * y) / 680);
  await p.waitForTimeout(1000);
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("bloomguard-v1")));
  const initial = (await read()).run.pads;
  assert.equal(initial.filter((a) => a.level).length, 1);
  const empty = initial.findIndex((a) => !a.level);
  const starter = initial.findIndex((a) => a.level);
  const shot = async (n) => {
    await p.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect.getTiming().iterations !== Infinity)
          .map((a) => a.finished),
      ),
    );
    if (process.env.CAPTURE)
      await p.screenshot({ path: "capture-atlas/" + n + ".png" });
  };
  await tap("plan");
  await shot("build-map");
  await tap("site" + empty);
  await shot("build-choose");
  await tap("place1");
  await p.waitForFunction(() =>
    document.querySelector("#gold")?.textContent.endsWith(" 0"),
  );
  await touch(139, 496);
  await p.waitForTimeout(2700);
  await tap("frost");
  await tap("nova");
  await touch(100, 510);
  await p.waitForTimeout(1000);
  await touch(258, 492);
  await p.waitForTimeout(2300);
  await tap("dash");
  await touch(138, 490);
  await p.locator("[data-id^=pick]").first().waitFor({ timeout: 38000 });
  const offers = () => p.locator("[data-id^=pick]").allTextContents();
  const before = await offers();
  await shot("build-draft");
  await tap("plan");
  await tap("site" + starter);
  await tap("raise");
  await tap("closeplan");
  assert.deepEqual(await offers(), before);
  const first = await read();
  assert(
    first.run.draft &&
      first.run.pads[empty].level === 1 &&
      first.run.pads[empty].kind === 1 &&
      first.run.pads[starter].level === 2 &&
      first.run.stats.gold > 0,
  );
  await p.reload();
  await tap("continue");
  const restored = await read();
  assert.deepEqual(await offers(), before);
  assert.equal(restored.coins, first.coins);
  assert.deepEqual(restored.run.pads, first.run.pads);
  await p.locator("[data-id^=pick]").first().tap();
  await p.waitForFunction(() => document.body.innerText.includes("Wave 2"));
  await p.reload();
  await tap("continue");
  const resumed = await read();
  assert(
    resumed.run.wave === 2 && resumed.run.deck.reduce((a, b) => a + b) === 1,
  );
  assert.equal(resumed.coins, first.coins);
  assert.deepEqual(failures, []);
  console.log(
    "Production touch run collected",
    first.run.stats.gold,
    "gold, restored draft and wave 2 with tower, blessing and unchanged balance",
  );
} finally {
  await browser.close();
}
