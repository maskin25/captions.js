// How fast does @captionsjs/server burn captions?
//
//   pnpm --filter @captionsjs/server build
//   node bench/bench.mjs [--runs 3] [--sizes 720,1080,2160] [--duration 12]
//                        [--presets "Karaoke,Neon Bloom,Auto Contrast"] [--all-presets]
//                        [--video your-clip.mp4] [--json results.json]
//
// Inputs are made from examples/media/sample.mp4 (a 12 s vertical clip with
// speech), scaled to each size at 30 fps, and looped when --duration is
// longer. --video uses your own footage instead (scaled and cropped to 9:16;
// the sample transcript still drives the captions). Two parts:
//
// 1. Burn: burnCaptions() end to end (decode, draw every frame, overlay,
//    x264 encode, audio copy), next to a plain FFmpeg re-encode of the same
//    input with the same x264 settings. The difference is what captions cost.
// 2. Draw: renderFrame() plus reading the RGBA pixels, no FFmpeg. Frames per
//    second for each preset, the cost of the captions alone.
//
// Times are the median of --runs runs, after one warm-up run that also
// downloads and caches the fonts.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { frameScale, getPreset, presetNames, renderFrame, toCaptions } from "captions.js";
import { effectFonts } from "captions.js/internal";
import { FontLibrary } from "skia-canvas";
import { burnCaptions, resolveFontFile } from "../dist/lib.js";
import Konva from "../dist/render/skia.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const media = path.resolve(here, "../../../examples/media");

const { values } = parseArgs({
  options: {
    runs: { type: "string", default: "3" },
    sizes: { type: "string", default: "720,1080,2160" },
    duration: { type: "string", default: "12" },
    presets: { type: "string", default: "Karaoke,Neon Bloom,Auto Contrast" },
    "all-presets": { type: "boolean", default: false },
    "draw-frames": { type: "string", default: "120" },
    "skip-burn": { type: "boolean", default: false },
    "skip-draw": { type: "boolean", default: false },
    video: { type: "string" },
    json: { type: "string" },
  },
});
const runs = Math.max(1, Number(values.runs));
const heights = values.sizes.split(",").map(Number);
const duration = Number(values.duration);
const burnPresets = values.presets.split(",").map((s) => s.trim());
const drawPresets = values["all-presets"] ? presetNames : burnPresets;
const drawFrames = Number(values["draw-frames"]);
const FPS = 30;
const X264 = { preset: "veryfast", crf: 20 }; // burnCaptions defaults

const work = path.join(os.tmpdir(), "captionsjs-bench");
fs.mkdirSync(work, { recursive: true });

const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
const time = async (fn) => {
  const t = performance.now();
  await fn();
  return (performance.now() - t) / 1000;
};
const sizeOf = (h) => [Math.round((h * 9) / 16 / 2) * 2, h];
const label = (h) => (h === 2160 ? "4K" : `${h}p`);

// --- inputs -------------------------------------------------------------

const transcript = JSON.parse(fs.readFileSync(path.join(media, "sample.whisper.json"), "utf8"));
const loops = Math.ceil(duration / transcript.duration);
const words = [];
for (let i = 0; i < loops; i++) {
  const offset = i * transcript.duration;
  for (const w of transcript.words) {
    if (w.start + offset >= duration) break;
    words.push({ word: w.word, start: w.start + offset, end: Math.min(duration, w.end + offset) });
  }
}
const wordsFile = path.join(work, `words-${duration}s.json`);
fs.writeFileSync(wordsFile, JSON.stringify(words));
const captions = toCaptions(words);

const inputFor = (h) => {
  const [w] = sizeOf(h);
  const source = values.video ? path.resolve(values.video) : path.join(media, "sample.mp4");
  const tag = values.video ? path.parse(source).name.replace(/\W+/g, "-") : "sample";
  const file = path.join(work, `${tag}-${w}x${h}-${duration}s.mp4`);
  if (!fs.existsSync(file)) {
    ff([
      "-stream_loop", "-1", "-i", source, "-t", String(duration),
      "-vf", `scale=${w}:${h}:force_original_aspect_ratio=increase:flags=lanczos,crop=${w}:${h},fps=${FPS}`,
      "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "128k", file,
    ]);
  }
  return file;
};

// --- 1. burn ------------------------------------------------------------

const burnRows = [];
if (!values["skip-burn"]) {
  for (const h of heights) {
    const input = inputFor(h);
    const out = path.join(work, "out.mp4");
    const plain = () =>
      ff(["-i", input, "-map", "0:v", "-map", "0:a?", "-c:a", "copy", "-c:v", "libx264",
        "-preset", X264.preset, "-crf", String(X264.crf), "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]);
    plain(); // warm-up
    const plainTimes = [];
    for (let r = 0; r < runs; r++) plainTimes.push(await time(plain));
    const base = median(plainTimes);
    burnRows.push({ size: label(h), preset: "(plain FFmpeg re-encode)", seconds: base, realtime: duration / base, overhead: 0 });
    log(burnRows.at(-1));

    for (const preset of burnPresets) {
      const burn = () => burnCaptions({ video: input, captions: wordsFile, preset, output: out });
      await burn(); // warm-up, fetches fonts
      const times = [];
      for (let r = 0; r < runs; r++) times.push(await time(burn));
      const seconds = median(times);
      burnRows.push({ size: label(h), preset, seconds, realtime: duration / seconds, overhead: seconds / base - 1 });
      log(burnRows.at(-1));
    }
  }
}

function log(row) {
  console.error(`  burn ${row.size.padEnd(5)} ${row.preset.padEnd(26)} ${row.seconds.toFixed(2)} s`);
}

// --- 2. draw ------------------------------------------------------------

const registered = new Set();
const registerFonts = async (settings) => {
  const { fontFamily, fontWeight, italic } = settings.style.font;
  const faces = [{ fontFamily, fontWeight, italic },
    ...effectFonts(settings).map((f) => ({ fontFamily: f, fontWeight: "regular", italic: false }))];
  for (const face of faces) {
    const file = await resolveFontFile(face);
    if (!registered.has(file)) {
      FontLibrary.use(face.fontFamily, [file]);
      registered.add(file);
    }
  }
};

const drawRows = [];
if (!values["skip-draw"]) {
  for (const h of heights) {
    const size = sizeOf(h);
    const stage = new Konva.Stage({ width: size[0], height: size[1] });
    const layer = new Konva.Layer({ listening: false });
    stage.add(layer);
    for (const name of drawPresets) {
      const settings = getPreset(name).captionsSettings;
      await registerFonts(settings);
      // spread the frames over the whole clip so every word state is drawn
      const draw = async () => {
        for (let i = 0; i < drawFrames; i++) {
          layer.destroyChildren();
          renderFrame({ settings, captions, time: (i / drawFrames) * duration, size, layer, scale: frameScale(size[1]) });
          layer.draw();
          await layer.getNativeCanvasElement().toBuffer("raw");
        }
      };
      await draw();
      const times = [];
      for (let r = 0; r < runs; r++) times.push(await time(draw));
      const fps = drawFrames / median(times);
      drawRows.push({ size: label(h), preset: name, fps, msPerFrame: 1000 / fps });
      console.error(`  draw ${label(h).padEnd(5)} ${name.padEnd(26)} ${fps.toFixed(0)} fps`);
    }
    stage.destroy();
  }
}

// --- report -------------------------------------------------------------

const cpu = os.cpus()[0]?.model.replace(/\s+/g, " ").trim() ?? "unknown CPU";
const ffmpegVersion = execFileSync("ffmpeg", ["-version"]).toString().split("\n")[0].split(" ")[2];
const machine = {
  cpu, cores: os.cpus().length, memoryGb: Math.round(os.totalmem() / 2 ** 30),
  os: `${os.type()} ${os.release()} ${os.arch()}`, node: process.version, ffmpeg: ffmpegVersion,
  serverVersion: JSON.parse(fs.readFileSync(path.join(here, "../package.json"), "utf8")).version,
};

const lines = [
  `captions.js burn benchmark: ${duration} s vertical clip (${values.video ? path.basename(values.video) : "examples/media/sample.mp4"}) at ${FPS} fps, x264 ${X264.preset} crf ${X264.crf}, median of ${runs}`,
  `${cpu} (${machine.cores} threads), ${machine.os}, Node ${machine.node}, FFmpeg ${ffmpegVersion}`,
  "",
];
if (burnRows.length) {
  lines.push("| Size | Preset | Time | Speed | Over plain re-encode |", "| --- | --- | ---: | ---: | ---: |");
  for (const r of burnRows)
    lines.push(`| ${r.size} | ${r.preset} | ${r.seconds.toFixed(2)} s | ${r.realtime.toFixed(1)}× | ${r.overhead ? `+${(r.overhead * 100).toFixed(0)}%` : "—"} |`);
  lines.push("");
}
if (drawRows.length) {
  lines.push("| Size | Preset | Draw only | Per frame |", "| --- | --- | ---: | ---: |");
  for (const r of drawRows) lines.push(`| ${r.size} | ${r.preset} | ${r.fps.toFixed(0)} fps | ${r.msPerFrame.toFixed(1)} ms |`);
}
console.log(lines.join("\n"));

if (values.json) {
  fs.writeFileSync(values.json, JSON.stringify({ date: new Date().toISOString(), duration, fps: FPS, runs, x264: X264, machine, burn: burnRows, draw: drawRows }, null, 2) + "\n");
}
