// Ask the render service for a captioned video.
//
//   docker compose up -d
//   node client.mjs
//
// CAPTIONS_URL is the service (default http://localhost:4000) and VIDEO_URL
// the video it should fetch (default: the sample clip on the compose network).
import fs from "node:fs";

const service = process.env.CAPTIONS_URL ?? "http://localhost:4000";
const video = process.env.VIDEO_URL ?? "http://media/sample.mp4";
const output = process.argv[2] ?? "sample.captions.mp4";

// The transcript goes inline: any format the CLI reads (here OpenAI Whisper
// JSON), or an http(s) URL the service fetches.
const transcript = JSON.parse(fs.readFileSync(new URL("../media/sample.whisper.json", import.meta.url), "utf8"));

const request = {
  video,
  captions: transcript,
  preset: "Focus Box",
  customize: { accent: "#22C55E", font: "Montserrat" },
  safeArea: "tiktok",
};

/** POST /render, waiting and retrying while the service is busy (503). */
async function render(attempt = 1) {
  const res = await fetch(`${service}/render`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    // the answer comes when the render is done: allow for long videos
    signal: AbortSignal.timeout(10 * 60_000),
  });
  if (res.status === 503 && attempt < 5) {
    const wait = Number(res.headers.get("Retry-After") ?? 10);
    console.error(`busy, retrying in ${wait} s`);
    await new Promise((r) => setTimeout(r, wait * 1000));
    return render(attempt + 1);
  }
  return res;
}

const started = Date.now();
const res = await render();
if (!res.ok) {
  // 400: the request is wrong (issues lists each field); 422: the video or
  // transcript could not be used; 500: the render failed
  const { error, issues } = await res.json();
  console.error(`${res.status}: ${error}`);
  for (const issue of issues ?? []) console.error(`  ${issue.path}: ${issue.message}`);
  process.exit(1);
}
fs.writeFileSync(output, Buffer.from(await res.arrayBuffer()));
const seconds = ((Date.now() - started) / 1000).toFixed(1);
console.log(`${output}: ${res.headers.get("X-Captions-Size")}, ${res.headers.get("X-Captions-Frames")} frames, in ${seconds} s`);
