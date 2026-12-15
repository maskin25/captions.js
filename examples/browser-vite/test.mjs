// The built example in headless Chromium: one overlay over the video,
// captions drawn while playing, the style and accent redraw while paused,
// the button removes and restores the overlay. Run with `pnpm test`.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
const ORIGIN = "http://example.test";
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webm": "video/webm", ".json": "application/json" };

const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.route(`${ORIGIN}/**`, (route) => {
  const { pathname } = new URL(route.request().url());
  const file = path.join(dist, pathname === "/" ? "index.html" : pathname);
  if (!file.startsWith(dist) || !fs.existsSync(file)) return route.fulfill({ status: 404 });
  return route.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] ?? "application/octet-stream" });
});

await page.goto(`${ORIGIN}/`);
await page.waitForSelector(".konvajs-content", { timeout: 15000 });
assert.equal(await page.locator(".konvajs-content").count(), 1);
assert.ok((await page.locator("#style option").count()) >= 40, "the style list is missing presets");
console.log("ok   one overlay, every preset in the list");

const ink = () => page.evaluate(() => {
  const canvas = document.querySelector(".konvajs-content canvas");
  const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
  let n = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 0) n++;
  return n;
});
const frame = () => page.evaluate(() => document.querySelector(".konvajs-content canvas").toDataURL());

// "quick one before" is spoken from 0.5 s
await page.evaluate(async () => {
  const video = document.querySelector("video");
  video.muted = true;
  await video.play();
  await new Promise((r) => setTimeout(r, 1400));
  video.pause();
});
await page.waitForTimeout(300);
assert.ok((await ink()) > 500, "no captions drawn while playing");
console.log("ok   captions from the Whisper transcript drawn during playback");

let before = await frame();
await page.selectOption("#style", "Focus Box");
await page.waitForTimeout(800);
assert.notEqual(await frame(), before, "changing the style did not redraw");
console.log("ok   changing the style redraws while paused");

before = await frame();
await page.locator("#accent").fill("#22c55e");
await page.waitForTimeout(500);
assert.ok(await page.locator("#custom").isChecked());
assert.notEqual(await frame(), before, "the accent color did not redraw");
console.log("ok   the accent color redraws");

await page.click("#toggle");
assert.equal(await page.locator(".konvajs-content").count(), 0, "hiding left the overlay");
await page.click("#toggle");
await page.waitForSelector(".konvajs-content");
assert.equal(await page.locator(".konvajs-content").count(), 1);
console.log("ok   disable() removes the overlay, enable() adds it back");

assert.deepEqual(errors.filter((e) => !/fonts\.(googleapis|gstatic)/.test(e)), [], "errors in the page");
await browser.close();
