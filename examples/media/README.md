# Sample media

`sample.mp4` and `sample.webm` hold the same 12-second vertical talking-head
clip (360×640, with audio), generated with Kling AI for captions.js. The examples in
this folder use the `.webm` in the browser, because Playwright's Chromium has no
H.264, and the `.mp4` in Node.

`sample.whisper.json` is its transcript in the shape OpenAI's transcription API
returns with `response_format: "verbose_json"` and word timestamps.
