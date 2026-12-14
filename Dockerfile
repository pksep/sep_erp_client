# syntax=docker/dockerfile:1.7

ARG BUN_VERSION=1.3.13

# ---------- Dependencies Stage ----------
FROM oven/bun:${BUN_VERSION}-alpine AS deps
WORKDIR /app

ENV CI=1
ENV PNPM_SKIP_PREPARE=1

COPY package.json bun.lock ./
COPY packages/erp-widgets/package.json ./packages/erp-widgets/package.json
COPY patches ./patches
COPY vendor ./vendor
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile --ignore-scripts || \
    (echo "bun install failed; clearing bun cache and retrying" && \
     rm -rf /root/.bun/install/cache/* && \
     bun install --frozen-lockfile --ignore-scripts)

# ---------- Build Stage ----------
FROM deps AS build
WORKDIR /app

ENV CI=1
ENV PNPM_SKIP_PREPARE=1
ENV NODE_ENV=production

COPY package.json bun.lock ./
ARG ENV_FILE=.env.production
ARG VITE_APP_VERSION=local
ENV VITE_APP_VERSION=${VITE_APP_VERSION}
COPY . .
COPY ${ENV_FILE} ./.env.production

RUN bun run build

# ---------- Production Stage ----------
FROM nginx:stable-alpine AS production
ARG ERP_GIT_REVISION
LABEL org.opencontainers.image.source="https://github.com/pksep/sep_erp_client" org.opencontainers.image.revision="$ERP_GIT_REVISION"

# Удаляем дефолтный конфиг
RUN rm /etc/nginx/conf.d/default.conf

# Кладём свой конфиг Vite SPA
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --chmod=755 deploy/archive-release-assets.sh /docker-entrypoint.d/40-archive-erp-assets.sh

# Копируем билд из предыдущего контейнера
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
