# Nebula KnowLab for a host with a permanent disk (Railway finds this file by itself).
# Accounts, progress and the module library are files, so /data must be a volume,
# and only one copy of the app may run at a time.

FROM node:26-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
COPY apps/web/package.json ./apps/web/
COPY packages/shared/package.json ./packages/shared/
COPY packages/db/package.json ./packages/db/
COPY apps/api/package.json ./apps/api/
COPY apps/worker/package.json ./apps/worker/
RUN npm ci --no-audit --no-fund
COPY . .
# The address of the new backend is fixed when the web app is built. Railway passes a service variable on by itself
ARG BACKEND_URL
RUN npm run build -w @knowlab/web && npm prune --omit=dev --no-audit --no-fund && rm -rf apps/web/.next/cache apps/web/.next/dev

FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 LEARNER_STORE_DIR=/data
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages ./packages
COPY --from=build /app/deploy ./deploy
# next.config.ts needs moved.ts when the app starts
COPY --from=build /app/apps/web/package.json /app/apps/web/next.config.ts /app/apps/web/moved.ts ./apps/web/
COPY --from=build /app/apps/web/public ./apps/web/public
COPY --from=build /app/apps/web/.next ./apps/web/.next
# start.sh compares it with the setting of the running container
ARG BACKEND_URL
ENV BUILT_BACKEND_URL=$BACKEND_URL
# Railway mounts volumes as root, so the image keeps the root user
CMD ["sh", "deploy/start.sh"]
