# Changelog

## Unreleased

## captions.js 2.0.0 · @captionsjs/server 0.2.0 · @captionsjs/react 0.1.0 — 2026-12-17

**captions.js 2.0 is out.** It is the same code as 2.0.0-rc.3, now on the
`latest` tag: `npm install captions.js konva`, `npx captions.js burn`. The
Docker image `maskin25/captions.js-render:latest` moves to server 0.2.0.
Coming from 1.x? Read [MIGRATION.md](./MIGRATION.md). The release candidates
below list every change.

What 2.0 brings, in short:

- **44 presets**, 18 of them new, plus `customizePreset` for your accent color,
  font and text color, in code and on the CLI.
- **Every transcript format:** Whisper (OpenAI, faster-whisper, WhisperX,
  whisper.cpp), Deepgram, AssemblyAI, ElevenLabs, SRT and WebVTT, through
  `toCaptions` or `CaptionTrack` with `validate()`.
- **Same layout in the browser and the export:** line breaks measured in font
  units, decorations scaled with the frame.
- **Speakers, safe areas** (TikTok, Reels, Shorts) and **emphasis** with LLM
  annotations.
- **`@captionsjs/react`**: `<Captions>` and `useCaptions`.
- **Custom effects** (`registerEffect`, beta).
- **The server**: `burnCaptions` and `npx captions.js burn` without a browser,
  a Docker image with an HTTP service, and a
  [benchmark](./packages/server/bench) (a 12 s 1080p clip in 1.3 s).

Since rc.3: the benchmark, and the README promises the same layout rather
than the same pixels.

## captions.js 2.0.0-rc.3 · @captionsjs/server 0.2.0-rc.3 · @captionsjs/react 0.1.0-rc.2 — 2026-12-16

Third release candidate, published with the `next` tag. No API changes since
rc.2: the CLI gains customization flags, and every export now has a doc
comment in its type definitions.

- Benchmark: `pnpm --filter @captionsjs/server bench` times `burnCaptions`
  against a plain FFmpeg re-encode at 720p, 1080p and 4K, and how fast each
  preset draws. Results and method in
  [packages/server/bench](./packages/server/bench). A 12 s 1080p short burns
  in 1.3 s with Karaoke on an i5-14600K.

- Examples: [browser-vite](./examples/browser-vite) (the overlay without a
  framework), [node-burn](./examples/node-burn) (`burnCaptions` from a script),
  [whisper-to-video](./examples/whisper-to-video) (OpenAI transcription, then
  burn) and [render-service](./examples/render-service) (the Docker HTTP
  service with a client), all tested in CI. They share a sample clip and its
  Whisper transcript in `examples/media`.

- **Added:** CLI `--accent`, `--text-color` and `--font <family[:weight]>` on
  `burn`, the command-line side of `customizePreset`:
  `npx captions.js burn talk.mp4 words.json --accent "#FF5A1F" --font Inter:black`.

- Docs: every public export of captions.js, @captionsjs/server and
  @captionsjs/react, and every field of their types, has a doc comment, which
  the site's API reference is built from. CI checks it (`docs:check`).

## captions.js 2.0.0-rc.2 · @captionsjs/server 0.2.0-rc.2 — 2026-12-09

Second release candidate, published with the `next` tag. `@captionsjs/react`
stays at 0.1.0-rc.1 (unchanged; it works with this release). The public API is
now what 2.0.0 will ship; see [MIGRATION.md](./MIGRATION.md).

### captions.js

- **The public API is settled for 2.0.** Each package now has an API report
  (`etc/*.api.md`), and CI fails when a change to the public API is not
  recorded there. See [MIGRATION.md](./MIGRATION.md) for the details below.
- **Removed:** `getParagraphs` (use `toTrack(input).paragraphs`), the
  `CaptionsInstance` alias, and `style.aplifiedWordColor` from the types (old
  saved settings still render).
- **Moved to `captions.js/internal`:** `getEffect`, `effectFonts`,
  `effectNeeds`, `getHighlightColor`, `speakersFromTrack`, `detectFormat`,
  `DECORATION`, `EMOJI_FONT`. No compatibility promise there.
- **Added:** `presetFonts(preset)`, every font family a preset draws with, for
  loading fonts before calling `renderFrame` yourself.
- **Experimental:** custom effects (`registerEffect`, the `Effect…` types,
  `attack`, `numberOption`) and `createBackdropSampler` may change in a 2.x
  minor release.
- Overlay: captions on a looping video no longer vanish on the second pass (Firefox). When frame callbacks stop or report the previous pass's time, the overlay follows `currentTime` instead.
- Overlay: a letterboxed video (`object-fit: contain` or `cover`) gets captions on the picture at its scale, not stretched over the bars.
- The browser overlay is now tested in Chromium, Firefox and WebKit on every pull request (playback, edits while paused, a looping video, letterboxed video).

### @captionsjs/server

- **Removed:** `normalizeCaptions` and `annotateCaptions`. Use `toCaptions` and
  `applyAnnotations` from `captions.js`; `loadCaptions` and `loadAnnotations`
  stay.
- **Added:** the `VideoInfo` type that `probeVideo` returns.

## captions.js 2.0.0-rc.1 · @captionsjs/server 0.2.0-rc.1 · @captionsjs/react 0.1.0-rc.1 — 2026-11-30

Release candidate, published with the `next` tag.

Upgrading from 1.x: see [MIGRATION.md](./MIGRATION.md).

### captions.js
- **Fixed:** `npx captions.js` on Windows. The package's command was named
  `captions.js`, which Windows opened with Windows Script Host instead of Node,
  so it did nothing. The command is now `captions-js`; `npx captions.js …` is
  unchanged.
- **Fixed:** arguments with spaces (`-p "Focus Box"`) reach the server intact
  on Windows: the launcher runs npm's npx script with Node instead of through
  `cmd`, which split them.
- **Added:** four presets with new effects. **Spring Pop** (`spring`): words
  appear as they are spoken, each on a damped spring with overshoot.
  **Highlight Sweep** (`highlight-sweep`): a plate grows behind the spoken word
  as it is said. **Neon Bloom** (`neon`): neon tubes that light up word by word,
  glow from stacked blurred copies. **Hard Extrude** (`extrude`): block letters
  with a solid 3D side; the spoken word rises out of it. Every size in them
  follows the word's font size, and every frame is reproducible. Options are
  documented on each effect (`springDamping`, `sweepColor`, `neonRest`,
  `extrudeDepth`, …).
- **Added:** four more. **Karaoke Fill** (`karaoke-fill`): the highlight color
  fills each word from left to right as it is spoken. **Gradient Wave**
  (`gradient-wave`): one gradient band drifts across the whole caption
  (`gradientColors`). **Pill** (`pill`): each line on a light rounded plate,
  grey words turning dark as they are spoken. **Chroma Glitch**
  (`chroma-glitch`): red and cyan passes beside each word jump apart when it
  is spoken, with a seeded jitter.
- **Added:** three more. **Typewriter** (`typewriter`): words are typed letter
  by letter as they are spoken, with a blinking caret. **Sticker Tape**
  (`sticker-tape`): each word on its own tilted strip of tape; the spoken
  word's strip is highlighted and pops in. **Slam** (`slam`): one word at a
  time, as big as fits the frame, entering by drop, slide or growth.
- **Added:** `speakers` in the settings: a color and a label per speaker
  (`Caption.speaker`). Every preset takes the color as the highlight for that
  speaker's words; a word's own `highlightColor` still wins. New preset
  **Speaker Tags** (`speaker-tags`): a name tag in the speaker's color above
  each screen. `speakersFromTrack(track)` reads names a transcript carries
  (WebVTT voices, named speakers). `SpeakerStyle` is exported.
- **Added:** two more presets. **Keyword Blowup** (`keyword-blowup`): numbers,
  amounts and trigger words are drawn 1.8× larger and blow up when spoken,
  springing in from larger and tilting, then keep the accent color.
  **Blur Focus** (`blur-focus`): each word arrives out of focus as it is
  spoken and sharpens (`blurTime`, `blurRadius`); the blur is Konva's Blur
  filter, the same in the browser and on the server.
- **Added:** the last four presets. **Emoji Beat** (`emoji-beat`): an emoji
  pops above a word as it is spoken, from `Caption.emoji` or the built-in
  `EMOJI_KEYWORDS` (`emojiFor(word)`), drawn with Noto Color Emoji in the same
  canvas. **Impact Shake** (`impact-shake`): the spoken word punches in and
  shakes, harder the louder it was said (`Caption.loudness`, filled by
  `measureLoudness(samples, sampleRate, captions)`). **Arc Baseline** (`arc`):
  lines set on a curve (`arcAngle`, `arcDirection`). **Auto Contrast**
  (`auto-contrast`): plate and outline as strong as the footage under the
  captions needs, averaged per screen so it does not flicker.
- **Added:** `Caption.emoji` and `Caption.loudness`; `renderFrame`'s
  `backdrop` option with `createBackdropSampler(frames)` and the
  `BackdropFrame`/`BackdropSampler` types; `screenStart`, `screenEnd` and
  `backdrop` in the effect context; `Effect.fonts(options)` for fonts an
  effect draws with and `Effect.needs` (`"loudness"`, `"backdrop"`), read
  with `effectFonts(settings)` and `effectNeeds(settings, input)`. The
  browser overlay loads effect fonts and samples the video it is drawn over
  when the effect needs a backdrop.
- **Added:** `autoEmphasis` in the settings: emphasis for words whose data has
  none, from numbers, amounts and `KEYWORDS` (or your own list).
  `keywordEmphasis(word, keywords?)` is exported. `emphasisMaxScale` sets how
  large a fully emphasized word gets (default 1.4).
- **Added:** `frameWidth` and `frameHeight` in the effect context, and
  `Effect.wordGap(options)`: extra space between words, in em, that layout
  leaves for an effect (Sticker Tape uses it so strips do not touch).
- **Added:** `DECORATION`, the Konva node name for nodes an effect adds only
  for looks.
- **Breaking:** Konva is a peer dependency (`npm install captions.js konva`).
- **Breaking:** `renderString` is removed.
- **Breaking:** built-in presets have no `id` or `layoutSettings`; both are
  optional on `StylePreset`. Preset covers point to captionsjs.dev posters
  instead of cdn.shorty.plus.
- **Changed:** `renderFrame({ settings, captions, time, size, layer, scale,
  debug })`, with `scale` defaulting to `height / 480`. The positional form
  still works and is deprecated. `RenderFrameOptions` is exported.
- **Changed:** the browser overlay renders on `requestVideoFrameCallback` at
  the presented frame's `mediaTime` where available, at most once per video
  frame; `requestAnimationFrame` still applies edits while paused.
- `sideEffects: false`; `renderStylePreset` is documented as browser-only.
- **Added:** `CaptionTrack`, the normalized track every input becomes: words
  with optional confidence, speaker, language and emphasis; sentences,
  paragraphs, speakers and audio events. `toTrack(input)` detects the format,
  `trackToCaptions(track)` gives the renderer's `Caption[]`, and
  `validate(track)` reports non-finite or reversed times, empty words,
  overlaps and unknown speakers.
- **Added:** input adapters in core: OpenAI Whisper `verbose_json` (also
  faster-whisper and WhisperX), whisper.cpp JSON, SRT, WebVTT, AssemblyAI,
  ElevenLabs Scribe, loose `{ word | text, start, end }` arrays and a
  `CaptionTrack` object, next to Deepgram. `toCaptions()` now accepts all of
  them, so the browser and the CLI take the same files (Whisper JSON and
  `{ word, start, end }` used to throw in the browser). Each adapter is also
  exported on its own (`fromWhisper`, `fromSrt`, ...), plus `detectFormat()`.
- **Added:** `*word*` and `*several words*` in any text input mark manual
  emphasis; the asterisks are removed from the text.
- SRT and VTT have no word times: each cue's time is spread over its words by
  length and those words are marked `approximated`. VTT inline timestamps
  (`<00:00:01.200>word`) and `<v Speaker>` are used when present. Cues that are
  only `[Music]` or `(laughs)` become events instead of words.
- Deepgram output of `toCaptions()` is unchanged (checked against 1.10.0). A
  Deepgram response with paragraphs but no word list now yields interpolated
  words instead of one "word" per sentence.
- **Changed:** a screen now ends where a sentence ends (`.`, `!`, `?`, `…`;
  not after abbreviations like `Dr.` or `e.g.`), where the speaker changes,
  and at a pause of 0.6 s or more, even when the transcript has no sentence
  times. Screens used to run across sentences ("YEAH. AND THAT / WAY. I MEAN").
  During a silence the finished screen stays up for up to 1 s instead of
  blinking off.
- **Fixed:** Focus Box (`box-word`) glued a short word to the next one,
  most visibly at 1080×1920 ("ВБАЗОВОМ"). The highlight box now scales with
  the font and the gap between words leaves room for it. Focus Box goldens
  changed; no other preset did.
- **Changed:** line breaks are decided from text widths in font units instead
  of an average letter count, so the browser preview and the server export
  break lines identically, at any output size. Before, Chromium and Skia could
  disagree near a rounding edge (From at 1080×1920 showed "BROWSER" in the
  browser and "IN YOUR BROWSER" on the server), and a small preview could wrap
  differently from the full-size export. Lines now hold about as many
  characters as before on average, but where they break changes for most
  presets; Russian lines are a little shorter, because Cyrillic is measured
  rather than estimated. Text a preset font has no glyphs for (Cyrillic in
  Kanit, Lato, Poppins, Permanent Marker) still falls back to each engine's
  own font and can wrap differently.

- **Added:** emphasis on screen. `Caption.emphasis` (0–1) and a preset's
  `expressiveness` (0–1, default 0) draw emphasized words up to 1.4× larger
  (`EMPHASIS_MAX_SCALE`), on a shared baseline, with layout making room.
  `style.emphasisColor` optionally colors strongly emphasized words. At
  `expressiveness: 0` nothing changes: every golden frame is the same.
  `*word*` markup and `emphasis` in the data now reach the renderer (they
  were dropped by `trackToCaptions` before).
- **Added:** annotations: emphasis chosen outside the library, e.g. by an LLM.
  `annotationPrompt(track)` writes the request with numbered words,
  `parseAnnotations()` reads the reply (raw, in prose or a code fence),
  `applyAnnotations(track, reply)` applies it and reports issues (shifted or
  missing words, values out of range, duplicates); manual emphasis wins.
  `ANNOTATIONS_SCHEMA` is the JSON Schema of the file. captions.js never calls
  a model.
- **Added:** a line too wide for the frame (a single long word, more likely
  with emphasis) shrinks to fit instead of running off the edge.

- **Added:** effects as modules (`canvas-captions/effects/`). Each animation
  is an `Effect` with `apply(context)`, where the context holds every word on
  screen with its state (past, active, future), line, progress and elapsed
  time, plus the screen group, `screenProgress`, `time` and `scale`.
  `registerEffect(name, effect)` adds one that `animation` can name; unknown
  names draw no animation. The ten built-in animations are ported unchanged:
  all 260 golden frames are byte-identical.
- **Added:** `animationOptions` on settings, per-effect parameters with
  today's values as defaults: `bounceScale`, `bounceAttack`, `underlineWidth`,
  `underlineDraw`, `boxPaddingX`, `boxPaddingY`, `boxRadius`, `slideOffset`.
- `CaptionsSettings.animation` is typed `BuiltInAnimation | string`.

- **Changed:** strokes, shadows, line spacing, the fixed parts of word gaps,
  the underline, slide distance and box padding now scale with the frame like
  the font does. A preset looks the same in a small preview and a 1080×1920
  export: the look it had on a 480 px tall frame. 1.x exports had thinner
  outlines and shadows than the preview; see MIGRATION.md. The 12 new presets
  keep the look they had in the gallery (their `lineSpacing` is halved to
  match). The reference height is exported as `REFERENCE_HEIGHT` (480), with
  `frameScale(height)`.

### @captionsjs/react (new)
- `<Captions video={ref} captions={words} preset="Karaoke" />` and
  `useCaptions(video, options)`: the captions.js overlay as a React component
  and hook. Presets by name or object; changes to `preset` and `captions`
  update the overlay without re-creating it. Works under StrictMode, imports
  and renders on the server, and ships with `"use client"` for the App Router.
- Peers: `react` 18 or 19, `captions.js` 2, `konva` 10.
- Vite and Next.js App Router examples in `examples/`, each with a browser test.
- The unused `useRemoteCaptions` hook in `packages/demo` is removed.

- **Added:** `safeArea` in the settings: `"tiktok"`, `"reels"`, `"shorts"`,
  `"none"` or insets as fractions of the frame. Captions are placed inside
  the area and lines wrap to its width. The platform values come from each
  platform's published ad guidance and are exported as `SAFE_AREAS`, with
  `resolveSafeArea()`. Unset keeps the old fixed bottom margin, so existing
  renders do not move. Effects see the usable width as `areaWidth`; Slam
  fits words to it.
- **Added:** `customizePreset(preset, { accent, font, textColor, name })`
  returns a new plain preset. The accent goes where each style keeps it
  (highlight, Focus Box's box, Highlight Sweep's plate, Gradient Wave's
  gradient); effects can define `accent(settings, color)` for their own.

### @captionsjs/server
- **Added:** styles that need more than the words get it: the server loads
  an effect's extra fonts (Noto Color Emoji for Emoji Beat, downloaded on
  first use and baked into the Docker image), measures each word's loudness
  from the audio for Impact Shake, and samples the video under the captions
  for Auto Contrast.
- **Breaking:** the Docker image runs the CLI: with no arguments it prints help
  instead of starting the HTTP service, and it no longer exposes a port. Start
  the service with `serve` (`docker run -p 4000:4000 … serve`).
- **Added:** `captions.js serve [--port]`: the HTTP service from the CLI.
  Express is loaded only by `serve`.
- **Added:** `POST /render` in the HTTP service: JSON in (video URL, transcript
  inline or by URL, preset, `customize`, `safeArea`, `speakers`, emphasis), the
  captioned MP4 out, and errors as JSON with a 400, 422, 503 or 500 status. It
  never reads a local path from the request and cleans up its temp files.
- **Removed:** the Google Pub/Sub push endpoint `POST /burnCaptions`. Use
  `POST /render`.
- **Fixed:** the CLI crashed with a segmentation fault now and then as it
  exited, after a complete render, on machines with a GPU. Frames are now drawn
  on the CPU (same pixels as CI and most servers); `CAPTIONSJS_GPU=1` brings the
  GPU back.
- **Changed:** downloads follow redirects and no longer print to stdout.
- **Added:** `burnCaptions({ safeArea })` and CLI `--safe-area
  shorts|reels|tiktok|none|top,bottom,left,right`.
- **Added:** `burnCaptions({ speakers })` and CLI `--speakers/-s "Scott,Neal:#4DD2FF"`;
  WebVTT voice names are used when no names are given. `loadTranscript()`
  returns the captions with the speaker names the transcript carries.
- **Added:** `burnCaptions({ expressiveness, annotations })`, CLI
  `--expressiveness/-e` and `--annotations/-a`, and `npx captions.js prompt
  <transcript>`, which prints the LLM request. The CLI reports annotation
  issues and says so when words have emphasis but expressiveness is 0.
- The CLI and `loadCaptions()` use the core adapters, so `npx captions.js burn
  talk.mp4 talk.srt` works, as do `.vtt` files and every JSON format above.
  Whisper input now carries segment bounds, so screens break at segment ends.

### Repo
- Removed `packages/docs` (the docs live on captionsjs.dev) and
  `packages/core/Dockerfile`.
- `test:overlay`: the browser overlay over a playing video in headless
  Chromium (video frames drive it, edits while paused redraw, `disable()`
  stops it).
- Golden frames: 260 PNGs (26 presets × 5 moments × 2 sizes) compared on
  every PR; see DEVELOPMENT.md. 140 of them changed with the new line breaks.
- Layout test: every preset must give the same screens and lines at three
  sizes (CI), and in Chromium (`test:parity`, with the layout check failing the
  run).

## captions.js 1.10.0 · @captionsjs/server 0.1.1 — 2026-10-01

### captions.js
- **Fixed:** the browser overlay no longer rebuilds the scene every frame
  while the video is paused (0 rebuilds when nothing changes; rebuilds on
  seek, resize, preset/captions change, font load). `getRenderCount()` for diagnostics.
- **Renamed:** `style.aplifiedWordColor` → `style.highlightColor`. The old name
  is deprecated but still read when `highlightColor` is absent, so saved
  settings keep working. New helper `getHighlightColor(settings)`.

### @captionsjs/server
- Dropped `fluent-ffmpeg` (deprecated, printed an npm warning on every
  `npx captions.js burn`); ffmpeg/ffprobe are spawned directly.
- Rotation of phone videos is read from the display matrix, as modern ffprobe reports it.
- `pnpm previews` renders every preset with the engine (mp4, webm, poster,
  manifest.json, gallery page). Published to GitHub Pages at `/presets/`.

### Repo
- Removed `packages/docs` (the docs live on captionsjs.dev) and
  `packages/core/Dockerfile`.
- `test:overlay`: the browser overlay over a playing video in headless
  Chromium (video frames drive it, edits while paused redraw, `disable()`
  stops it).
- CI: build + tests on Node 20 and 22 for every PR.

## captions.js 1.9.0 · @captionsjs/server 0.1.0 — 2026-09-30

### captions.js

- **Fixed:** `bounce` and `underline` animations were frozen in their end state
  (`easeFn(1)`). Bounce now pops in over 150 ms with a slight overshoot and pushes
  neighbouring words aside by exactly the growth of the active word (no overlap at any
  scale); underline draws in over 250 ms. Zero-length words no longer produce `NaN`.
- **Fixed:** `exports` now carries `types` for both `import` and `require`, verified
  under `bundler`, `node16` (ESM + CJS), `nodenext` and `node10` resolution.
- **Added:** `getPreset(name)` (case-insensitive, throws with the list of names) and
  `presetNames`.
- **Added:** `npx captions.js burn <video> <words.json>` — launcher for `@captionsjs/server`.
- **Removed:** `renderCaptions(ctx, text)` — a docs demo stub (red 48px text), never a
  real renderer. Use `renderFrame` / `renderStylePreset`.
- **Removed:** `postinstall` script (broke `--ignore-scripts`, flagged by audits).
- Removed stray `console.log` calls from library code.
- License file added; the project is MIT.

### @captionsjs/server (first public release)

- Publishable package: `burnCaptions()` Node API + `captionsjs` CLI.
- Accepts plain word timings, Whisper `verbose_json` and Deepgram responses.
- Fonts come from Google Fonts on demand (cached in `~/.cache/captionsjs/fonts`),
  so the 57 MB of TTFs stay out of the npm tarball. `--fonts-dir` for offline use.
- Font scale now follows the browser rule (`videoHeight / 480`), so the burned-in
  file matches the preview.
- Raw RGBA frames into FFmpeg instead of PNG per frame; output fps follows the source.
- Dropped the `canvas` (node-canvas) dependency — skia-canvas does all the drawing.
