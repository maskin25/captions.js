// Burn animated captions into a video from Node.
//
//   node burn.mjs [video] [transcript] [output]
//
// Without arguments it captions the sample clip in ../media. Needs ffmpeg and
// ffprobe on PATH (or FFMPEG_PATH / FFPROBE_PATH).
import { burnCaptions } from "@captionsjs/server";
import { customizePreset } from "captions.js";

const [
  video = new URL("../media/sample.mp4", import.meta.url).pathname,
  transcript = new URL("../media/sample.whisper.json", import.meta.url).pathname,
  output = "sample.captions.mp4",
] = process.argv.slice(2);

// A brand look: Karaoke with your accent color and font. The font is
// downloaded from Google Fonts once and cached; pass fonts: { fontsDir }
// to use local TTF files instead.
const brand = customizePreset("Karaoke", { accent: "#FF5A1F", font: { fontFamily: "Inter", fontWeight: "black" } });

const started = Date.now();
const result = await burnCaptions({
  video,
  // a file path, or the parsed JSON: Whisper, Deepgram, AssemblyAI,
  // ElevenLabs, SRT, WebVTT or a plain [{ word, start, end }] array
  captions: transcript,
  preset: brand,
  output,
  // keep captions clear of the Shorts buttons and description
  safeArea: "shorts",
  onProgress: ({ frame, totalFrames }) => {
    if (process.stderr.isTTY) process.stderr.write(`\rrendering ${Math.round((frame / totalFrames) * 100)}%`);
  },
});

if (process.stderr.isTTY) process.stderr.write("\n");
const seconds = ((Date.now() - started) / 1000).toFixed(1);
console.log(`${result.output}: ${result.width}x${result.height}, ${result.durationSec.toFixed(1)} s of video in ${seconds} s`);
