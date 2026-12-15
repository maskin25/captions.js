# captions.js in the browser (no framework)

A `<video>` with the captions.js overlay, a style picker and an accent color,
in plain TypeScript. The transcript is a Whisper JSON file, read with
`toCaptions()`. The code is all in [src/main.ts](src/main.ts).

```bash
pnpm install
pnpm --filter captions.js build
pnpm --filter example-browser-vite dev
```

In your own project: `npm install captions.js@next konva`.

`pnpm --filter example-browser-vite test` builds the app and checks it in
headless Chromium (`npx playwright install chromium` once).
