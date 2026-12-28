# Nebula KnowLab for a host with a permanent disk (Railway finds this file by itself).
# Accounts, progress and the module library are files, so /data must be a volume,
# and only one copy of the app may run at a time.

FROM node:26-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build && npm prune --omit=dev --no-audit --no-fund && rm -rf .next/cache .next/dev

FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 LEARNER_STORE_DIR=/data
COPY --from=build /app/package.json /app/next.config.ts ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/public ./public
COPY --from=build /app/deploy ./deploy
COPY --from=build /app/.next ./.next
# Railway mounts volumes as root, so the image keeps the root user
CMD ["sh", "deploy/start.sh"]
