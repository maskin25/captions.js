// Runs burn.mjs on the sample clip and checks the result: an MP4 as long as
// the input, with audio, and captions where the input has none.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const input = path.join(here, "../media/sample.mp4");
const output = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "example-node-burn-")), "out.mp4");

const stdout = execFileSync(process.execPath, [path.join(here, "burn.mjs"), input, path.join(here, "../media/sample.whisper.json"), output]).toString();
assert.match(stdout, /360x640/);

const probe = (file) => JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type:format=duration", "-of", "json", file]).toString());
const [a, b] = [probe(input), probe(output)];
assert.ok(Math.abs(Number(a.format.duration) - Number(b.format.duration)) < 0.2, "output length differs");
assert.deepEqual(b.streams.map((s) => s.codec_type).sort(), ["audio", "video"]);

// 3.5 s: "I used to post every day" is on screen
const frameAt = (file) => execFileSync("ffmpeg", ["-loglevel", "error", "-ss", "3.5", "-i", file, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "gray", "-"]);
const [x, y] = [frameAt(input), frameAt(output)];
let changed = 0;
for (let i = 0; i < x.length; i++) if (Math.abs(x[i] - y[i]) > 40) changed++;
assert.ok(changed > 1000, `no captions in the output (changed px: ${changed})`);
console.log(`ok   burn.mjs: ${stdout.trim()} (${changed} px changed)`);
fs.rmSync(path.dirname(output), { recursive: true, force: true });
