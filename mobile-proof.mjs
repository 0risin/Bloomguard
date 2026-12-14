import { chromium } from "playwright";
import assert from "node:assert/strict";
import de from "./de.json" with { type: "json" };
import A from "./atlas.json" with { type: "json" };
import B from "./balance.json" with { type: "json" };
import F from "./frontier.json" with { type: "json" };
import { encounter } from "./encounters.js";
import { plan } from "./atlas.js";
for (const [, description] of [
  ...B.cards,
  ...B.town,
  ...A.contracts,
  ...A.forge,
  ...F.runes,
  ...F.plots,
  ...F.supers,
])
  assert(de[description], description);
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--autoplay-policy=user-gesture-required"],
});
try {
  const p = await browser.newPage({
    locale: "de-DE",
    viewport: { width: 360, height: 740 },
    hasTouch: true,
    isMobile: true,
  });
  p.setDefaultTimeout(4500);
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.addInitScript(() => {
    const original = AudioContext.prototype.createWaveShaper;
    AudioContext.prototype.createWaveShaper = function () {
      const node = original.call(this);
      window.audio = this;
      window.meter = this.createAnalyser();
      node.connect(window.meter);
      return node;
    };
  });
  const check = async (name) => {
    await p.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect.getTiming().iterations !== Infinity)
          .map((a) => a.finished),
      ),
    );
    const clipped = await p.evaluate(() => {
      const view = document.querySelector("main").getBoundingClientRect();
      return [...document.querySelectorAll("button")]
        .filter((b) => {
          const r = b.getBoundingClientRect();
          return (
            r.top < view.top ||
            r.bottom > view.bottom ||
            r.left < view.left ||
            r.right > view.right
          );
        })
        .map((b) => b.dataset.id);
    });
    if (process.env.CAPTURE)
      await p.screenshot({ path: "capture-atlas/de-" + name + ".png" });
    assert.deepEqual(clipped, [], name);
  };
  const tap = (id) => p.locator('[data-id="' + id + '"]').tap();
  const level = () => {
    const samples = new Float32Array(window.meter.fftSize);
    window.meter.getFloatTimeDomainData(samples);
    return samples.some((v) => Math.abs(v) > 0.001);
  };
  const playing = async () => {
    await p.waitForFunction(() => window.audio?.state === "running");
    await p.waitForFunction(level);
  };
  await p.goto(
    process.argv[2] || new URL("Bloomguard.html", import.meta.url).href,
  );
  console.log(
    "Language",
    await p.locator("html").getAttribute("lang"),
    "Play",
    await p.locator("[data-id=start]").innerText(),
  );
  await check("home");
  await tap("mute");
  console.log(
    "First sound tap",
    await p.evaluate(() => [
      window.audio?.state,
      JSON.parse(localStorage.getItem("bloomguard-v1") || "{}").mute,
    ]),
  );
  await playing();
  await tap("mute");
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem("bloomguard-v1")).mute,
  );
  await p.reload();
  await tap("mute");
  await playing();
  await tap("classic");
  await p.evaluate(() => window.audio.suspend());
  await p.touchscreen.tap(155, 388);
  await playing();
  await tap("auto");
  await check("battle");
  await p.reload();
  await tap("continue");
  assert.equal(
    await p.locator("[data-id=auto]").getAttribute("aria-pressed"),
    "true",
  );
  await tap("pause");
  await check("pause");
  await tap("auto");
  await tap("quit");
  await tap("home");
  assert.equal(await p.locator("html").getAttribute("lang"), "de");
  await tap("town");
  await check("town");
  await tap("forge");
  await check("forge");
  assert.match(await p.locator(".panel").innerText(), /Startgold/);
  await tap("town");
  await tap("home");
  await tap("start");
  await check("start");
  assert.match(await p.locator(".panel").innerText(), /Insel 1/);
  await p.reload();
  await tap("language");
  await p.reload();
  assert.equal(await p.locator("html").getAttribute("lang"), "en");
  if (!process.argv[2]) {
    await p.goto(new URL("test.html", import.meta.url).href);
    const after = await p.evaluate(() => {
      const g = testGame;
      return [null, { node: 0, seed: 1 }].map((mode) => {
        g.begin(false, mode);
        const s = g.snapshot();
        return [
          s.round.groups.reduce((n, r) => n + r.units.length, 0),
          s.pads.length,
        ];
      });
    });
    for (const [i, round] of [
      encounter(1),
      plan({ node: 0, seed: 1 }, 1).round,
    ].entries()) {
      const prior = round.groups.reduce(
        (n, g, j) => n + g.units.length + (j % 2 ? 0 : B.bonusCount),
        0,
      );
      assert(after[i][0] < prior);
      assert.equal(after[i][1], 2);
      console.log(
        i ? "Atlas" : "Classic",
        "wave one scheduled enemies",
        prior,
        "->",
        after[i][0],
      );
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "Touch unlock, persisted mute, interrupted gameplay, DE selection, bonuses and EN override passed",
  );
} finally {
  await browser.close();
}
