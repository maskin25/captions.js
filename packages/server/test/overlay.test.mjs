// Browser overlay: captionsjs() over a playing <video> in a headless browser.
// Checks that captions follow playback through requestVideoFrameCallback (at
// the video's frame times), that edits while paused still redraw, and that
// disable() stops all work. Runs in Chromium, Firefox or WebKit:
//   node test/overlay.test.mjs [chromium|firefox|webkit]
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { chromium, firefox, webkit } from "playwright";

const engines = { chromium, firefox, webkit };
const engine = process.argv[2] ?? "chromium";
if (!engines[engine]) throw new Error(`unknown browser "${engine}": chromium, firefox or webkit`);
const ok = (message) => console.log(`ok   [${engine}] ${message}`);

const ORIGIN = "http://overlay.test";
const coreDist = path.dirname(createRequire(import.meta.url).resolve("captions.js"));
const konvaEntry = createRequire(path.join(coreDist, "index.mjs")).resolve("konva");
const konvaDir = konvaEntry.slice(0, konvaEntry.lastIndexOf(`${path.sep}konva${path.sep}`) + 7);

// 3 s of 25 fps VP9: Playwright's Chromium and Firefox have no H.264
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "captionsjs-overlay-"));
const video = path.join(dir, "clip.webm");
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "lavfi", "-i", "color=c=gray:s=360x640:d=3:r=25",
  "-c:v", "libvpx-vp9", "-deadline", "realtime", "-b:v", "200k", video]);

const html = `<!doctype html><html><head>
<script type="importmap">{ "imports": {
  "konva": "${ORIGIN}/konva/lib/index.js",
  "captions.js": "${ORIGIN}/core/index.mjs"
} }</script></head><body style="margin:0">
<div style="position:relative;width:360px;height:640px">
  <video id="v" src="${ORIGIN}/clip.webm" muted playsinline style="width:360px;height:640px"></video>
</div>
<script type="module">
  import captionsjs, { getPreset } from "captions.js";
  const video = document.getElementById("v");
  const words = ["one", "two", "three", "four", "five", "six"].map((word, i) => ({ word, startTime: i * 0.5, endTime: i * 0.5 + 0.45 }));
  // count the video frame callbacks the overlay asks for, where there are any
  window.vfcCalls = 0;
  window.hasVfc = typeof video.requestVideoFrameCallback === "function";
  if (window.hasVfc) {
    const real = video.requestVideoFrameCallback.bind(video);
    video.requestVideoFrameCallback = (cb) => real((now, meta) => { window.vfcCalls++; cb(now, meta); });
  }
  await new Promise((r) => video.readyState >= 1 ? r() : video.addEventListener("loadedmetadata", r, { once: true }));
  window.instance = captionsjs({ video, preset: getPreset("Karaoke"), captions: words });
  window.video = video;
  window.getPreset = getPreset;
  window.ready = true;
</script></body></html>`;

const browser = await engines[engine].launch();
const page = await browser.newPage();
page.on("pageerror", (e) => console.error("page error:", e.message));
await page.route(`${ORIGIN}/**`, (route) => {
  const { pathname } = new URL(route.request().url());
  const serve = (file, contentType) => route.fulfill({ body: fs.readFileSync(file), contentType });
  if (pathname === "/") return route.fulfill({ body: html, contentType: "text/html" });
  if (pathname === "/clip.webm") return serve(video, "video/webm");
  if (pathname.startsWith("/core/")) return serve(path.join(coreDist, pathname.slice(6)), "text/javascript");
  if (pathname.startsWith("/konva/")) return serve(path.join(konvaDir, pathname.slice(7)), "text/javascript");
  return route.fulfill({ status: 404 });
});
await page.goto(`${ORIGIN}/`);
await page.waitForFunction(() => window.ready === true, null, { timeout: 15000 });

// paused at 0: renders once, again when the fonts arrive, then stays flat.
// Fonts load from Google Fonts at their own pace (later in Firefox), so wait
// until they are in and the count has not moved for 600 ms.
const counts = [];
let flatSince = 0;
for (let i = 0; i < 100 && flatSince < 6; i++) {
  const { renders, fonts } = await page.evaluate(() => ({ renders: window.instance.getRenderCount(), fonts: document.fonts.status }));
  flatSince = fonts === "loaded" && renders === counts.at(-1) ? flatSince + 1 : 0;
  counts.push(renders);
  await page.waitForTimeout(100);
}
assert.equal(flatSince, 6, `still rendering while paused: ${counts.join(" ")}`);
const pausedCount = await page.evaluate(() => window.instance.getRenderCount());
await page.waitForTimeout(300);
assert.equal(await page.evaluate(() => window.instance.getRenderCount()), pausedCount, "renders while paused and unchanged");

// playing: video frames drive the overlay
await page.evaluate(() => window.video.play());
await page.waitForTimeout(1500);
const playing = await page.evaluate(() => ({ renders: window.instance.getRenderCount(), vfc: window.vfcCalls, hasVfc: window.hasVfc, t: window.video.currentTime }));
assert.ok(playing.t > 0.5, `the video did not play (${playing.t} s)`);
if (playing.hasVfc) {
  assert.ok(playing.vfc > 10, `requestVideoFrameCallback not used (${playing.vfc} calls)`);
  // at most one render per video frame (25 fps), not one per display frame
  assert.ok(playing.renders - pausedCount <= Math.ceil(playing.t * 25) + 3, `too many renders: ${playing.renders} for ${playing.t.toFixed(2)} s`);
}
assert.ok(playing.renders - pausedCount >= 10, `too few renders while playing: ${playing.renders}`);
ok(
  playing.hasVfc
    ? `playback: ${playing.vfc} video frames, ${playing.renders - pausedCount} renders in ${playing.t.toFixed(2)} s`
    : `playback without requestVideoFrameCallback: ${playing.renders - pausedCount} renders in ${playing.t.toFixed(2)} s`,
);

// paused: an edit still redraws
await page.evaluate(() => window.video.pause());
await page.waitForTimeout(200);
const before = await page.evaluate(() => window.instance.getRenderCount());
await page.evaluate(() => window.instance.preset(window.getPreset("Focus Box")));
await page.waitForTimeout(200);
assert.ok((await page.evaluate(() => window.instance.getRenderCount())) > before, "a preset change while paused did not redraw");
ok("paused: an edit redraws");

// disable(): no more renders
await page.evaluate(() => { window.instance.disable(); window.video.play(); });
const stopped = await page.evaluate(() => window.instance.getRenderCount());
await page.waitForTimeout(400);
assert.equal(await page.evaluate(() => window.instance.getRenderCount()), stopped, "renders after disable()");
ok("disable() stops rendering");

// a looping video whose frame callbacks go wrong after the first pass, as in
// Firefox: they stop, or keep the previous pass's time. Captions must still
// follow playback (they used to vanish until the video was paused).
// Without requestVideoFrameCallback there is nothing to fault: check the loop as it is.
for (const fault of playing.hasVfc ? ["stop", "stale"] : ["none"]) {
  const result = await page.evaluate(async (fault) => {
    const { default: captionsjs, getPreset } = await import("captions.js");
    const box = document.createElement("div");
    box.style.cssText = "position:relative;width:360px;height:640px";
    const v = document.createElement("video");
    v.src = window.video.src;
    v.muted = true;
    v.loop = true;
    v.style.cssText = "width:360px;height:640px";
    box.appendChild(v);
    document.body.appendChild(box);
    await new Promise((r) => (v.readyState >= 1 ? r() : v.addEventListener("loadedmetadata", r, { once: true })));
    let looped = false;
    v.addEventListener("seeked", () => (looped = true));
    const real = v.requestVideoFrameCallback?.bind(v);
    if (fault !== "none") v.requestVideoFrameCallback = (cb) =>
      real((now, meta) => {
        if (!looped) return cb(now, meta);
        if (fault === "stale") cb(now, { ...meta, mediaTime: meta.mediaTime + 3 });
        // "stop": swallow the callback, like a browser that stopped sending them
      });
    // words over the whole 3 s clip, so there is always something to draw
    const words = ["one", "two", "three", "four", "five", "six"].map((word, i) => ({ word, startTime: i * 0.5, endTime: i * 0.5 + 0.5 }));
    const instance = captionsjs({ video: v, preset: getPreset("Karaoke"), captions: words });
    v.currentTime = 2.2;
    await new Promise((r) => v.addEventListener("seeked", r, { once: true }));
    looped = false;
    await v.play();
    await new Promise((r) => v.addEventListener("seeked", r, { once: true })); // the loop
    const ink = () => {
      const canvas = box.querySelector("canvas");
      const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
      let n = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i]) n++;
      return n;
    };
    const samples = [];
    for (let i = 0; i < 6; i++) {
      await new Promise((r) => setTimeout(r, 300));
      samples.push({ t: v.currentTime, ink: ink(), renders: instance.getRenderCount() });
    }
    instance.destroy();
    box.remove();
    return samples;
  }, fault);
  const blank = result.filter((s) => s.ink < 200);
  assert.equal(blank.length, 0, `${fault}: captions missing on the second pass: ${JSON.stringify(result)}`);
  // they follow playback, not a frozen frame
  assert.ok(result.at(-1).renders - result[0].renders >= 10, `${fault}: captions froze on the second pass: ${JSON.stringify(result)}`);
  ok(
    fault === "none"
      ? "looped video: captions on the second pass"
      : `looped video, frame callbacks ${fault === "stop" ? "stop" : "report a stale time"}: captions on the second pass`,
  );
}

// letterboxed: a vertical video in a wide box. Captions stay on the picture
// at its scale (the browser draws it centered, object-fit: contain), and the
// canvas covers the box, so nothing is stretched or clipped.
for (const fit of ["contain", "cover"]) {
  const result = await page.evaluate(async (fit) => {
    const { default: captionsjs, getPreset } = await import("captions.js");
    const box = document.createElement("div");
    box.style.cssText = "position:relative;width:640px;height:360px";
    const v = document.createElement("video");
    v.src = window.video.src;
    v.muted = true;
    v.style.cssText = `width:640px;height:360px;object-fit:${fit}`;
    box.appendChild(v);
    document.body.appendChild(box);
    await new Promise((r) => (v.readyState >= 1 ? r() : v.addEventListener("loadedmetadata", r, { once: true })));
    v.currentTime = 1.1;
    await new Promise((r) => v.addEventListener("seeked", r, { once: true }));
    const words = ["wide", "words", "on", "a", "narrow", "picture"].map((word, i) => ({ word, startTime: i * 0.4, endTime: i * 0.4 + 0.35 }));
    const instance = captionsjs({ video: v, preset: getPreset("Karaoke"), captions: words });
    await new Promise((r) => setTimeout(r, 600));
    const canvas = box.querySelector("canvas");
    const context = canvas.getContext("2d");
    const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
    let minX = Infinity, maxX = -1, ink = 0;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if (data[(y * width + x) * 4 + 3]) { ink++; minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
    const ratio = canvas.width / canvas.getBoundingClientRect().width; // device pixels per CSS pixel
    const out = { css: [canvas.getBoundingClientRect().width, canvas.getBoundingClientRect().height], scale: instance.stage.scale(), pos: instance.stage.position(), ink, minX: minX / ratio, maxX: maxX / ratio };
    instance.destroy();
    box.remove();
    return out;
  }, fit);
  assert.deepEqual(result.css, [640, 360], `${fit}: the canvas should cover the box`);
  assert.equal(result.scale.x, result.scale.y, `${fit}: captions stretched (${JSON.stringify(result.scale)})`);
  // with cover the picture is cropped, and bottom captions with it, like the picture itself
  if (fit === "contain") assert.ok(result.ink > 500, `${fit}: no captions drawn`);
  if (fit === "contain") {
    // the picture is 202.5 px wide, centered: 218.75 … 421.25
    assert.ok(Math.abs(result.scale.x - 0.5625) < 1e-6 && Math.abs(result.pos.x - 218.75) < 1e-6, JSON.stringify(result));
    // centered on the picture, no wider than it plus the outline and shadow
    // (unfixed, they spread over the whole 640 px box)
    const center = (result.minX + result.maxX) / 2;
    assert.ok(Math.abs(center - 320) < 4 && result.minX >= 196 && result.maxX <= 444, `contain: captions off the picture (${result.minX.toFixed(1)}–${result.maxX.toFixed(1)} px)`);
  } else {
    // the picture fills the width: 640/360 = 1.78, centered vertically
    assert.ok(Math.abs(result.scale.x - 640 / 360) < 1e-6 && Math.abs(result.pos.y - (360 - 640 * (640 / 360)) / 2) < 1e-6, JSON.stringify(result));
  }
  ok(
    `letterboxed (${fit}): scale ${result.scale.x.toFixed(4)}, offset ${result.pos.x.toFixed(1)},${result.pos.y.toFixed(1)}` +
      (result.ink ? `, captions at ${result.minX.toFixed(0)}–${result.maxX.toFixed(0)} px of 640` : ""),
  );
}

await browser.close();
fs.rmSync(dir, { recursive: true, force: true });
