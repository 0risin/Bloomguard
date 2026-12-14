import { chromium } from "playwright";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const dir = fs.mkdtempSync("capture-");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const size = { width: 480, height: 816 };
  const p = await browser.newPage({
    viewport: size,
    hasTouch: true,
    recordVideo: { dir, size },
  });
  await p.addInitScript(() => {
    const original = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (node, ...args) {
      if (node === this.context.destination && !window.rec) {
        const dest = this.context.createMediaStreamDestination();
        original.call(this, dest);
        const rec = (window.rec = new MediaRecorder(dest.stream));
        window.blob = new Promise(
          (resolve) =>
            (rec.ondataavailable = async (e) =>
              resolve(Array.from(new Uint8Array(await e.data.arrayBuffer())))),
        );
        rec.start();
      }
      return original.call(this, node, ...args);
    };
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  const start = Date.now();
  await p.goto(new URL("test.html", import.meta.url).href);
  await p.waitForTimeout(1200);
  const delay = (Date.now() - start) / 1000;
  await p.locator("[data-id=start]").tap();
  const until = (age) =>
    p.waitForFunction((a) => testGame.snapshot().age >= a, age, {
      timeout: 20000,
    });
  const move = (goal) =>
    p.evaluate((goal) => {
      const g = testGame,
        s = g.snapshot();
      g.go(
        typeof goal === "number"
          ? s.pads[goal]
          : typeof goal === "string"
            ? s[goal]
            : goal,
      );
    }, goal);
  const tap = (id) => p.locator("[data-id=" + id + "]").tap({ timeout: 3000 });
  for (const wave of [4, 8, 12]) {
    await p.evaluate((n) => {
      testGame.begin();
      testGame.seed(n);
      testGame.preview(n);
    }, wave);
    await move(0);
    await until(0.8);
    await move(wave === 4 ? 1 : 2);
    if (wave > 4) {
      await until(1.7);
      await move(3);
      await until(3.2);
      await move(1);
    }
    if (wave === 12) {
      await until(4.2);
      await move("gate");
      await until(5.1);
    }
    await until(4.5);
    await move("treasure");
    await until(5.8);
    await move({ x: 1, y: 9 });
    await until(6.6);
    await move({ x: -6, y: 10 });
    await until(7.5);
    await tap("dash");
    await until(8.2);
    await move({ x: 4, y: 9 });
    await until(8.8);
    await p.screenshot({ path: dir + "/wave" + wave + ".png" });
    await until(9.3);
    await tap("frost");
    await until(10.3);
    await tap("nova");
    await until(11.4);
    await move({ x: -4, y: 10 });
    await until(12.5);
  }
  if (errors.length) throw Error(errors.join("\n"));
  const bytes = await p.evaluate(() => {
    rec.stop();
    return window.blob;
  });
  fs.writeFileSync(dir + "/audio.webm", Buffer.from(bytes));
  const file = await p.video().path();
  await p.close();
  execFileSync(ffmpeg.path, [
    "-loglevel",
    "error",
    "-y",
    "-i",
    file,
    "-itsoffset",
    String(delay),
    "-i",
    dir + "/audio.webm",
    "-ss",
    "0.65",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-movflags",
    "+faststart",
    "preview.mp4",
  ]);
  console.log("Recorded gameplay", dir, bytes.length);
} finally {
  await browser.close();
}
