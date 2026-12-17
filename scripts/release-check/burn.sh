#!/usr/bin/env bash
# `npx captions.js@$tag burn` from an empty folder: the launcher fetches the
# server, the server fetches fonts (Noto Color Emoji included), FFmpeg renders.
set -euo pipefail
# `next` for a pre-release, `latest` for a release, as RELEASING.md publishes
tag="$(cd "$(dirname "$0")/../.." && node -p "require('./packages/core/package.json').version.includes('-') ? 'next' : 'latest'")"
dir="$(mktemp -d)"
cd "$dir"
ffmpeg -loglevel error -f lavfi -i testsrc2=s=540x960:d=3:r=30 -f lavfi -i "sine=f=220:d=3" \
  -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac clip.mp4
cat > words.json <<'JSON'
[{"word":"Stop","start":0.1,"end":0.5},{"word":"scrolling","start":0.5,"end":1.0},
 {"word":"this","start":1.0,"end":1.3},{"word":"is","start":1.3,"end":1.5},
 {"word":"insane","start":1.5,"end":2.2},{"word":"money","start":2.2,"end":2.8}]
JSON
version="$(npx --yes captions.js@$tag --version)"
# an empty answer means the launcher never ran (Windows once opened a bin
# named captions.js with Windows Script Host instead of Node)
[ -n "$version" ] || { echo "npx captions.js --version printed nothing"; exit 1; }
echo "server $version"
for preset in "Karaoke" "Emoji Beat" "Impact Shake" "Auto Contrast"; do
  out="out ${preset}.mp4"   # spaces in arguments must survive every OS
  npx --yes captions.js@$tag burn clip.mp4 words.json -p "$preset" -o "$out"
  duration="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out")"
  echo "$preset: $out, ${duration}s"
  awk "BEGIN { exit !($duration > 2.5) }"
done
