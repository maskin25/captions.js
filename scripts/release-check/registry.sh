#!/usr/bin/env bash
# Starts a local registry and publishes the packed tarballs in $1 to it with
# the dist-tag a real release would use (`next` for a pre-release). Prints nothing on success.
set -euo pipefail
# `next` for a pre-release, `latest` for a release, as RELEASING.md publishes
tag="$(cd "$(dirname "$0")/../.." && node -p "require('./packages/core/package.json').version.includes('-') ? 'next' : 'latest'")"
tarballs="$(cd "$1" && pwd)"
here="$(cd "$(dirname "$0")" && pwd)"
work="${RUNNER_TEMP:-/tmp}/release-registry"
mkdir -p "$work"
cp "$here/verdaccio.yaml" "$work/config.yaml"
# install first (slow on Windows), then start; the redirect covers the whole
# background command, so nothing keeps this script's output open after it exits
npm install --prefix "$work/bin" --no-save --no-audit --no-fund verdaccio@6
(cd "$work" && exec node "$work/bin/node_modules/verdaccio/bin/verdaccio" --config ./config.yaml) \
  < /dev/null > "$work/log.txt" 2>&1 &
for _ in $(seq 1 120); do
  curl -sf http://127.0.0.1:4873/-/ping > /dev/null && break
  sleep 1
done
curl -sf http://127.0.0.1:4873/-/ping > /dev/null || {
  echo "the local registry did not start in 120 s:"; cat "$work/log.txt"; exit 1; }
# core first: the server depends on it
for name in captions.js captionsjs-server captionsjs-react; do
  npm publish "$(ls "$tarballs"/"$name"-[0-9]*.tgz)" --tag "$tag" \
    --registry http://127.0.0.1:4873/ --//127.0.0.1:4873/:_authToken=release-check
done
