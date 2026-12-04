# Web build of the admin for the S9+ (admin.nati.dpdns.org). The Electron app is built separately.
FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN npm i -g pnpm@10
COPY package.json pnpm-lock.yaml ./
# Only the renderer is served; the Electron binary is never needed here.
ENV ELECTRON_SKIP_BINARY_DOWNLOAD=1
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm exec vite build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
# The S9+ runs Android: only root or the inet group may open sockets, and nginx
# workers drop supplementary groups, so they run as root to reach the website.
RUN sed -i 's/^user .*/user root;/' /etc/nginx/nginx.conf
