// Copies the root README into packages/core for `npm publish`, retagging its
// captionsjs.dev links from utm_source=github to utm_source=npm so site
// analytics can tell npmjs.com visitors from GitHub ones.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../README.md", import.meta.url));
const readme = readFileSync(root, "utf8").replaceAll("utm_source=github", "utm_source=npm");
writeFileSync("README.md", readme);
console.log("README.md copied for npm (utm_source=npm)");
