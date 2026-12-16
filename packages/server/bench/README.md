# Benchmark

How long `burnCaptions` takes, and what the captions themselves cost.

```bash
pnpm --filter captions.js build && pnpm --filter @captionsjs/server build
pnpm --filter @captionsjs/server bench                  # 720p, 1080p, 4K × three presets
pnpm --filter @captionsjs/server bench --all-presets --skip-burn --sizes 1080
pnpm --filter @captionsjs/server bench --video my-clip.mp4 --duration 60
```

Inputs are made from [`examples/media/sample.mp4`](../../../examples/media)
(a 12 s vertical clip with speech and its Whisper transcript), scaled to each
size at 30 fps. `--video` uses your own footage instead, cropped to 9:16;
`--duration` loops the clip and the transcript. `--json file` saves the
numbers with the machine they ran on. Times are the median of `--runs` (3)
runs after a warm-up run, which also downloads the fonts.

Two measurements:

- **Burn**: `burnCaptions()` end to end: decode, draw every frame, overlay,
  x264 encode (`veryfast`, CRF 20, the defaults), audio copy. Next to it, a
  plain FFmpeg re-encode of the same input with the same x264 settings, so
  the difference is what captions add.
- **Draw**: `renderFrame()` and reading the RGBA pixels, without FFmpeg.
  Frames per second, the cost of the captions alone.

The preset picks: Karaoke is a typical text-only style, Neon Bloom one of the
slowest (layered glow), Auto Contrast reads the footage to pick its colors.

## Results

captions.js burn benchmark: 12 s vertical clip (examples/media/sample.mp4) at 30 fps, x264 veryfast crf 20, median of 3
Intel(R) Core(TM) i5-14600K (20 threads), Linux 7.0.0-48-generic x64, Node v24.21.0, FFmpeg 8.0.1-3ubuntu2

| Size | Preset | Time | Speed | Over plain re-encode |
| --- | --- | ---: | ---: | ---: |
| 720p | (plain FFmpeg re-encode) | 0.22 s | 54.4× | — |
| 720p | Karaoke | 0.73 s | 16.4× | +232% |
| 720p | Neon Bloom | 1.63 s | 7.4× | +640% |
| 720p | Auto Contrast | 1.19 s | 10.1× | +438% |
| 1080p | (plain FFmpeg re-encode) | 0.28 s | 42.9× | — |
| 1080p | Karaoke | 1.30 s | 9.2× | +367% |
| 1080p | Neon Bloom | 2.81 s | 4.3× | +906% |
| 1080p | Auto Contrast | 2.01 s | 6.0× | +617% |
| 4K | (plain FFmpeg re-encode) | 0.84 s | 14.3× | — |
| 4K | Karaoke | 4.35 s | 2.8× | +420% |
| 4K | Neon Bloom | 8.23 s | 1.5× | +883% |
| 4K | Auto Contrast | 5.90 s | 2.0× | +605% |

| Size | Preset | Draw only | Per frame |
| --- | --- | ---: | ---: |
| 720p | Karaoke | 837 fps | 1.2 ms |
| 720p | Neon Bloom | 274 fps | 3.7 ms |
| 720p | Auto Contrast | 472 fps | 2.1 ms |
| 1080p | Karaoke | 559 fps | 1.8 ms |
| 1080p | Neon Bloom | 168 fps | 5.9 ms |
| 1080p | Auto Contrast | 302 fps | 3.3 ms |
| 4K | Karaoke | 137 fps | 7.3 ms |
| 4K | Neon Bloom | 49 fps | 20.6 ms |
| 4K | Auto Contrast | 86 fps | 11.6 ms |

Draw only, every preset at 1080p:

| Size | Preset | Draw only | Per frame |
| --- | --- | ---: | ---: |
| 1080p | Karaoke | 494 fps | 2.0 ms |
| 1080p | Focus Box | 525 fps | 1.9 ms |
| 1080p | Banger | 545 fps | 1.8 ms |
| 1080p | Acid | 524 fps | 1.9 ms |
| 1080p | Lovly | 163 fps | 6.2 ms |
| 1080p | Marvel | 426 fps | 2.3 ms |
| 1080p | Marker | 318 fps | 3.1 ms |
| 1080p | Neon Pulse | 239 fps | 4.2 ms |
| 1080p | Beasty | 594 fps | 1.7 ms |
| 1080p | Crazy | 504 fps | 2.0 ms |
| 1080p | Safari | 537 fps | 1.9 ms |
| 1080p | Popline | 569 fps | 1.8 ms |
| 1080p | Desert | 509 fps | 2.0 ms |
| 1080p | Hook | 478 fps | 2.1 ms |
| 1080p | Sky | 479 fps | 2.1 ms |
| 1080p | Flamingo | 503 fps | 2.0 ms |
| 1080p | Deep Diver B&W | 560 fps | 1.8 ms |
| 1080p | New | 453 fps | 2.2 ms |
| 1080p | Catchy | 536 fps | 1.9 ms |
| 1080p | From | 505 fps | 2.0 ms |
| 1080p | Classic | 467 fps | 2.1 ms |
| 1080p | Classic Big | 523 fps | 1.9 ms |
| 1080p | Old Money | 409 fps | 2.4 ms |
| 1080p | Cinema | 446 fps | 2.2 ms |
| 1080p | Midnight Serif | 380 fps | 2.6 ms |
| 1080p | Aurora Ink | 197 fps | 5.1 ms |
| 1080p | Spring Pop | 393 fps | 2.5 ms |
| 1080p | Highlight Sweep | 342 fps | 2.9 ms |
| 1080p | Neon Bloom | 153 fps | 6.5 ms |
| 1080p | Hard Extrude | 183 fps | 5.5 ms |
| 1080p | Karaoke Fill | 506 fps | 2.0 ms |
| 1080p | Gradient Wave | 231 fps | 4.3 ms |
| 1080p | Pill | 385 fps | 2.6 ms |
| 1080p | Chroma Glitch | 300 fps | 3.3 ms |
| 1080p | Typewriter | 353 fps | 2.8 ms |
| 1080p | Sticker Tape | 308 fps | 3.2 ms |
| 1080p | Slam | 357 fps | 2.8 ms |
| 1080p | Speaker Tags | 341 fps | 2.9 ms |
| 1080p | Keyword Blowup | 247 fps | 4.1 ms |
| 1080p | Blur Focus | 252 fps | 4.0 ms |
| 1080p | Emoji Beat | 243 fps | 4.1 ms |
| 1080p | Impact Shake | 216 fps | 4.6 ms |
| 1080p | Arc Baseline | 308 fps | 3.2 ms |
| 1080p | Auto Contrast | 284 fps | 3.5 ms |

Real 4K footage (an interview, cropped to 9:16) gave burn times within
about 15% of these, so the scaled sample stands in fairly for camera video.

What the numbers say:

- A 12 s 1080p short burns in 1.3 s with Karaoke and under 3 s with the
  slowest presets: 4–9× faster than real time on one desktop CPU.
- Every preset draws at 150 fps or more at 1080p (2–6.5 ms a frame).
- Most of a burn is not drawing. At 1080p, Karaoke draws its 360 frames in
  about 0.65 s and a plain re-encode takes 0.3 s; the remaining ~0.35 s is
  moving full-frame RGBA through the pipe and blending it in FFmpeg. Frames
  are drawn one at a time on the main thread while FFmpeg encodes in
  parallel.
