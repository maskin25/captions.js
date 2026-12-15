# Burn captions into a video with Node

[burn.mjs](burn.mjs) calls `burnCaptions` from `@captionsjs/server`: it reads a
Whisper transcript, styles it with a brand version of Karaoke
(`customizePreset`), keeps it clear of the YouTube Shorts interface and writes
an MP4 with the audio untouched.

```bash
pnpm install
pnpm --filter captions.js --filter @captionsjs/server build
cd examples/node-burn
node burn.mjs                                  # the sample clip → sample.captions.mp4
node burn.mjs talk.mp4 talk.json talk.out.mp4  # your own video and transcript
```

Needs FFmpeg (`ffmpeg` and `ffprobe` on PATH). In your own project:
`npm install @captionsjs/server@next captions.js@next`.

`pnpm --filter example-node-burn test` typechecks the script, runs it and
checks the output.
