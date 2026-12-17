#!/usr/bin/env bash
# A fresh Vite or Next.js app that installs captions.js@$tag and
# @captionsjs/react@$tag with npm, pnpm or bun, then type-checks and builds.
#   app.sh vite|next npm|pnpm|bun
set -euo pipefail
# `next` for a pre-release, `latest` for a release, as RELEASING.md publishes
tag="$(cd "$(dirname "$0")/../.." && node -p "require('./packages/core/package.json').version.includes('-') ? 'next' : 'latest'")"
kind="$1"; pm="$2"
here="$(cd "$(dirname "$0")" && pwd)"
cd "$(mktemp -d)"
if [ "$kind" = vite ]; then
  npm create -y vite@latest app -- --template react-ts --no-interactive
  cp "$here/App.tsx" app/src/App.tsx
else
  npx --yes create-next-app@latest app --ts --app --no-eslint --no-tailwind --no-src-dir \
    --import-alias "@/*" --use-npm --skip-install --yes
  { echo '"use client";'; grep -v '^export default App;$' "$here/App.tsx"
    echo 'export default function Page() { return <App />; }'; } > app/app/page.tsx
  rm -f app/app/page.module.css
fi
cd app
# every package manager reads the project's .npmrc (pnpm 11+ ignores npm_config_* env)
if [ -n "${NPM_CONFIG_REGISTRY:-}" ]; then echo "registry=$NPM_CONFIG_REGISTRY" > .npmrc; fi
case "$pm" in
  npm) npm install && npm install captions.js@$tag @captionsjs/react@$tag konva ;;
  pnpm) pnpm install && pnpm add captions.js@$tag @captionsjs/react@$tag konva ;;
  bun) bun install && bun add captions.js@$tag @captionsjs/react@$tag konva ;;
esac
node -e "const p=require('./package.json');console.log(p.dependencies['captions.js'],p.dependencies['@captionsjs/react'])"
"$pm" run build
