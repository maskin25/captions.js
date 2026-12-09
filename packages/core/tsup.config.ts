import { defineConfig } from "tsup";

// Two entries share one chunk, so the effect registry (registerEffect in
// "captions.js", getEffect in "captions.js/internal") is a single object in
// both module formats.
export default defineConfig({
  entry: { index: "src/index.ts", internal: "src/internal.ts" },
  format: ["esm", "cjs"],
  dts: true,
  splitting: true,
  clean: true,
});
