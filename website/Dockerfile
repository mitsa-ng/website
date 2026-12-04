# Self-hosted image (linux-arm64 for the S9+). Vercel ignores this file.
FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN npm i -g pnpm@10
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# Baked into the client bundle, so it is a build arg, not a runtime env.
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_TELEMETRY_DISABLED=1
RUN pnpm build && pnpm prune --prod && rm -rf .next/cache

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
# Whole app dir: .next/node_modules symlinks point into node_modules/.pnpm.
COPY --from=build /app ./
CMD ["node_modules/.bin/next", "start"]
