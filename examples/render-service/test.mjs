// Starts the render service from this repository (the same code as the
// Docker image) and a file server for the sample clip, then runs client.mjs
// against them. Also checks a bad request gets a 400 with issues.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(path.dirname(createRequire(import.meta.url).resolve("@captionsjs/server")), "cli.js");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "example-render-service-"));

const media = http.createServer((req, res) => {
  const file = path.join(here, "../media", path.basename(req.url ?? ""));
  if (!fs.existsSync(file)) return void res.writeHead(404).end();
  res.setHeader("Content-Type", "video/mp4");
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => media.listen(0, "127.0.0.1", r));

const port = 40000 + Math.floor(Math.random() * 20000);
const service = spawn(process.execPath, [cli, "serve", "--port", String(port)], { stdio: ["ignore", "ignore", "inherit"] });
const url = `http://127.0.0.1:${port}`;
try {
  let up = false;
  for (let i = 0; i < 200 && !up; i++) {
    await new Promise((r) => setTimeout(r, 100));
    up = await fetch(`${url}/health`).then((r) => r.ok, () => false);
  }
  assert.ok(up, "the service did not start");

  const output = path.join(dir, "out.mp4");
  const client = await new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(here, "client.mjs"), output], {
      env: { ...process.env, CAPTIONS_URL: url, VIDEO_URL: `http://127.0.0.1:${media.address().port}/sample.mp4` },
    });
    let out = "", err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("close", (status) => resolve({ status, out, err }));
  });
  assert.equal(client.status, 0, client.err);
  assert.match(client.out, /360x640, \d+ frames/);
  assert.ok(fs.statSync(output).size > 10000);
  console.log(`ok   client.mjs: ${client.out.trim()}`);

  const bad = await fetch(`${url}/render`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ video: "nope" }) });
  assert.equal(bad.status, 400);
  assert.ok((await bad.json()).issues.length > 0);
  console.log("ok   a bad request gets 400 with issues");
} finally {
  service.kill();
  media.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
