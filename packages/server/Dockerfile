# Multi-arch image (linux/amd64 + linux/arm64). Build from the repo root:
#   docker buildx build --platform linux/amd64,linux/arm64 \
#     -f packages/server/Dockerfile -t maskin25/captions.js-render --push .
FROM node:22-slim AS base
RUN corepack enable
WORKDIR /app

# 1. Compile TypeScript once, natively on the build machine: the JS output is
#    the same for every architecture, and tsup/esbuild are slow and flaky under
#    QEMU/Rosetta emulation.
FROM --platform=$BUILDPLATFORM node:22-slim AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages ./packages
RUN pnpm install --frozen-lockfile --filter "@captionsjs/server..."
RUN pnpm --filter captions.js build && pnpm --filter @captionsjs/server build

# 2. Install production dependencies for the *target* architecture
#    (skia-canvas ships a native binary per platform). No compilation here.
FROM base AS deploy
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages ./packages
COPY --from=build /app/packages/core/dist ./packages/core/dist
COPY --from=build /app/packages/server/dist ./packages/server/dist
RUN pnpm deploy --filter @captionsjs/server --prod /app/deploy \
 && cp -R packages/server/assets /app/deploy/assets
# Emoji Beat draws with Noto Color Emoji (25 MB, too big for git): bake it in
# from Google Fonts so the image works offline.
RUN cd /app/deploy && node -e " \
  import('./dist/render/fonts.js').then(async ({ resolveFontFile }) => { \
    const fs = await import('node:fs'); \
    const file = await resolveFontFile( \
      { fontFamily: 'Noto Color Emoji', fontWeight: 'regular', italic: false }, \
      { cacheDir: '/tmp/fonts' }); \
    fs.mkdirSync('assets/fonts/Noto_Color_Emoji', { recursive: true }); \
    fs.copyFileSync(file, 'assets/fonts/Noto_Color_Emoji/NotoColorEmoji-Regular.ttf'); \
  })" \
 && rm -rf /tmp/fonts

FROM base AS runner
RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg ca-certificates fontconfig \
 && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production \
    PORT=4000 \
    CAPTIONSJS_CACHE_DIR=/tmp/captionsjs
WORKDIR /app
COPY --from=deploy /app/deploy/ ./
USER node
LABEL org.opencontainers.image.title="captions.js render" \
      org.opencontainers.image.description="Burn captions.js animated word-level captions into video with FFmpeg" \
      org.opencontainers.image.source="https://github.com/maskin25/captions.js" \
      org.opencontainers.image.licenses="MIT"
# the CLI: `burn …`, `presets`, `prompt …`; no arguments prints help.
# `serve` starts the HTTP service on $PORT (publish it with -p 4000:4000).
ENTRYPOINT ["node", "dist/index.js"]
CMD []
