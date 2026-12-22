# syntax=docker/dockerfile:1

# ---- Dependencies -----------------------------------------------------------
FROM oven/bun:1-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
# Run by the postinstall hook; it does nothing here (no NODE_ENV=production).
COPY scripts ./scripts
RUN bun install --frozen-lockfile

# ---- Build ------------------------------------------------------------------
# Also used by the `migrate` service in docker-compose.yml, as it keeps
# drizzle-kit and the migration files.
FROM deps AS build
COPY . .
# Public values are baked into the client bundle at build time.
ARG VITE_SITE_URL=http://localhost:3000
ARG VITE_APP_TITLE
ENV VITE_SITE_URL=$VITE_SITE_URL \
    VITE_APP_TITLE=$VITE_APP_TITLE
# Building under Bun would make Nitro target Bun; the runtime below is Node.
ENV NITRO_PRESET=node-server
# Secrets are only needed when the server starts, not to build it.
RUN SKIP_ENV_VALIDATION=1 bun run build

# ---- Runtime ----------------------------------------------------------------
# The build output bundles its own dependencies, so plain Node is enough.
FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", ".output/server/index.mjs"]
