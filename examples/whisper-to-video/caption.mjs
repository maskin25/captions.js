// Transcribe a video with OpenAI's Whisper API, then burn the captions in.
//
//   OPENAI_API_KEY=sk-... node caption.mjs talk.mp4 [preset]
//
// Writes talk.whisper.json (the transcript, to edit or reuse) and
// talk.captions.mp4. A transcript that already exists is reused, so
// rendering again with another preset costs no second API call.
import { burnCaptions } from "@captionsjs/server";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [video, preset = "Karaoke"] = process.argv.slice(2);
if (!video) {
  console.error("usage: node caption.mjs <video> [preset]");
  process.exit(1);
}
const base = video.replace(/\.[^./\\]+$/, "");
const transcriptFile = `${base}.whisper.json`;

if (!fs.existsSync(transcriptFile)) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("Set OPENAI_API_KEY (https://platform.openai.com/api-keys).");
    process.exit(1);
  }

  // The API takes files up to 25 MB. Sending just the speech, mono at
  // 48 kbit/s, keeps about an hour of video under that.
  const audio = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "whisper-")), "audio.m4a");
  const ffmpeg = spawnSync(
    process.env.FFMPEG_PATH || "ffmpeg",
    ["-loglevel", "error", "-y", "-i", video, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "aac", "-b:a", "48k", audio],
    { stdio: "inherit" },
  );
  if (ffmpeg.status !== 0) process.exit(1);

  // Word timestamps need whisper-1 with verbose_json.
  const form = new FormData();
  form.append("file", new Blob([fs.readFileSync(audio)], { type: "audio/mp4" }), "audio.m4a");
  form.append("model", "whisper-1");
  form.append("response_format", "verbose_json");
  form.append("timestamp_granularities[]", "word");

  console.error("transcribing…");
  const baseUrl = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";
  const res = await fetch(`${baseUrl}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });
  fs.rmSync(path.dirname(audio), { recursive: true, force: true });
  if (!res.ok) {
    console.error(`OpenAI answered ${res.status}: ${await res.text()}`);
    process.exit(1);
  }
  fs.writeFileSync(transcriptFile, await res.text());
  console.error(`saved ${transcriptFile}`);
}

// burnCaptions reads the Whisper response as it is: no mapping code.
const result = await burnCaptions({
  video,
  captions: transcriptFile,
  preset,
  output: `${base}.captions.mp4`,
});
console.log(`${result.output} (${result.width}x${result.height}, ${result.durationSec.toFixed(1)} s)`);
