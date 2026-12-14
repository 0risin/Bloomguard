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
  await p.goto(process.argv[2] ?? new URL("Bloomguard.html", import.meta.url).href);
  assert(await p.evaluate(() => !window.testGame));
  const tap = (id) => p.locator("[data-id=" + id + "]").tap();
  await tap("classic");
  const r = await p.locator("#overlay").boundingBox();
  const touch = (x, y) =>
    p.touchscreen.tap(r.x + (r.width * x) / 400, r.y + (r.height * y) / 680);
  await p.waitForTimeout(1000);
  await touch(180, 375);
  await p.waitForFunction(() =>
    document.querySelector("#gold")?.textContent.endsWith(" 0"),
  );
  await touch(200, 510);
  await p.waitForTimeout(2700);
  await tap("frost");
  await tap("nova");
  await touch(100, 510);
  await p.waitForTimeout(1000);
  await touch(258, 492);
  await p.waitForTimeout(2300);
  await tap("dash");
  await touch(164, 531);
  await p.locator("[data-id^=pick]").first().waitFor({ timeout: 38000 });
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("bloomguard-v1")));
  const first = await read();
  assert(
    first.run.draft &&
      first.run.pads[0].level === 1 &&
      first.run.stats.gold > 0,
  );
  await p.reload();
  await tap("continue");
  const restored = await read();
  assert.equal(restored.coins, first.coins);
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
