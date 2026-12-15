# Whisper to captioned video

[caption.mjs](caption.mjs) takes a video and returns it with captions. It
transcribes the audio with OpenAI's Whisper API, saves the transcript next to
the video, and burns it in with `burnCaptions`.

```bash
pnpm install
pnpm --filter captions.js --filter @captionsjs/server build
cd examples/whisper-to-video
export OPENAI_API_KEY=sk-...
node caption.mjs talk.mp4               # talk.whisper.json + talk.captions.mp4
node caption.mjs talk.mp4 "Focus Box"   # same transcript, another style
```

- The script sends only the audio track (mono AAC, 48 kbit/s): the API takes up
  to 25 MB per file, which is about an hour this way.
- The transcript is saved as `talk.whisper.json`. Fix a misheard word there and
  run the script again: it reuses the file and makes no new API call.
- Word timestamps come from `whisper-1` with `verbose_json` and
  `timestamp_granularities[]=word`. captions.js reads that response as it is.
- Already transcribing locally (whisper, faster-whisper, WhisperX,
  whisper.cpp)? Skip this script: `npx captions.js@next burn talk.mp4 talk.json`.

Needs FFmpeg. In your own project: `npm install @captionsjs/server@next`.

`pnpm --filter example-whisper-to-video test` runs the script against a local
stand-in for the OpenAI API, so it needs no key and makes no paid calls.
