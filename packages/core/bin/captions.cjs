#!/usr/bin/env node
// `npx captions.js <command>` — thin launcher. Rendering to video lives in
// @captionsjs/server (FFmpeg + skia-canvas), which is kept out of this
// package so browser users don't install native modules. If it's already
// installed we run it; otherwise we fetch it on demand via npx.
"use strict";

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const SERVER_PKG = "@captionsjs/server";
const SERVER_RANGE = "^0.2.0-rc.1";
const args = process.argv.slice(2);

const findLocalServer = () => {
  for (const base of [process.cwd(), __dirname]) {
    try {
      const pkgJson = require.resolve(`${SERVER_PKG}/package.json`, { paths: [base] });
      const bin = require(pkgJson).bin;
      const rel = typeof bin === "string" ? bin : bin && bin.captionsjs;
      if (rel) return path.join(path.dirname(pkgJson), rel);
    } catch {
      // not installed from here
    }
  }
  return null;
};

// npm's own npx script, run with this Node: no shell in between, so arguments
// with spaces (`-p "Emoji Beat"`) arrive intact on every OS. Through a shell,
// Windows' cmd split them.
const findNpxCli = () => {
  const dirs = [];
  if (process.env.npm_execpath) dirs.push(path.dirname(process.env.npm_execpath));
  const nodeDir = path.dirname(process.execPath);
  dirs.push(path.join(nodeDir, "node_modules", "npm", "bin")); // Windows layout
  dirs.push(path.join(nodeDir, "..", "lib", "node_modules", "npm", "bin")); // Unix layout
  return dirs.map((dir) => path.join(dir, "npx-cli.js")).find((file) => fs.existsSync(file)) || null;
};

// last resort on Windows: cmd with every argument quoted
const quoteForCmd = (arg) => `"${String(arg).replace(/"/g, '""')}"`;

const run = () => {
  const local = findLocalServer();
  if (local) return spawnSync(process.execPath, [local, ...args], { stdio: "inherit" });
  const npxArgs = ["--yes", "--package", `${SERVER_PKG}@${SERVER_RANGE}`, "--", "captionsjs", ...args];
  const npxCli = findNpxCli();
  if (npxCli) return spawnSync(process.execPath, [npxCli, ...npxArgs], { stdio: "inherit" });
  if (process.platform === "win32") {
    return spawnSync(["npx.cmd", ...npxArgs].map(quoteForCmd).join(" "), { stdio: "inherit", shell: true });
  }
  return spawnSync("npx", npxArgs, { stdio: "inherit" });
};

const result = run();
if (result.error) {
  console.error(`captions.js: failed to start ${SERVER_PKG}: ${result.error.message}`);
  process.exit(1);
}
process.exit(result.status === null ? 1 : result.status);
