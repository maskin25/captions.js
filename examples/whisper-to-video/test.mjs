// Runs caption.mjs against a local stand-in for the OpenAI API, which checks
// the request and answers with the sample Whisper transcript. Then runs it
// again to check the saved transcript is reused without a request.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "example-whisper-"));
const video = path.join(dir, "talk.mp4");
fs.copyFileSync(path.join(here, "../media/sample.mp4"), video);

const requests = [];
const server = http.createServer((req, res) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const body = Buffer.concat(chunks).toString("latin1");
    requests.push({ url: req.url, auth: req.headers.authorization, body });
    res.setHeader("Content-Type", "application/json");
    res.end(fs.readFileSync(path.join(here, "../media/sample.whisper.json")));
  });
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();

// async spawn: the stand-in API answers from this process
const run = () =>
  new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(here, "caption.mjs"), video, "Focus Box"], {
      env: { ...process.env, OPENAI_API_KEY: "test-key", OPENAI_BASE_URL: `http://127.0.0.1:${port}/v1` },
    });
    let out = "", err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("close", (status) => resolve({ status, out, err }));
  });

const first = await run();
assert.equal(first.status, 0, first.err);
assert.equal(requests.length, 1);
const [req] = requests;
assert.equal(req.url, "/v1/audio/transcriptions");
assert.equal(req.auth, "Bearer test-key");
for (const part of ['name="model"\r\n\r\nwhisper-1', 'name="response_format"\r\n\r\nverbose_json', 'name="timestamp_granularities[]"\r\n\r\nword', 'filename="audio.m4a"']) {
  assert.ok(req.body.includes(part), `request is missing ${JSON.stringify(part)}`);
}
assert.ok(fs.existsSync(path.join(dir, "talk.whisper.json")));
assert.ok(fs.statSync(path.join(dir, "talk.captions.mp4")).size > 0);
console.log(`ok   transcribe (request checked) and burn: ${first.out.trim()}`);

const second = await run();
assert.equal(second.status, 0, second.err);
assert.equal(requests.length, 1, "the saved transcript was not reused");
console.log("ok   a second run reuses the saved transcript");

const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type", "-of", "csv=p=0", path.join(dir, "talk.captions.mp4")], { encoding: "utf8" });
assert.deepEqual(probe.stdout.trim().split("\n").sort(), ["audio", "video"]);
server.close();
fs.rmSync(dir, { recursive: true, force: true });
