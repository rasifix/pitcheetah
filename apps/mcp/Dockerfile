# Multi-stage Cloud Run image for @pitcheetah/mcp (Node.js 22 Alpine)
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/api/package.json apps/api/package.json
COPY apps/mcp/package.json apps/mcp/package.json
COPY apps/web/package.json apps/web/package.json

RUN npm ci --workspace=@pitcheetah/shared --workspace=@pitcheetah/mcp --include-workspace-root=false

COPY packages/shared packages/shared
COPY apps/mcp apps/mcp

RUN npm run build --workspace=@pitcheetah/shared && npm run build --workspace=@pitcheetah/mcp

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/api/package.json apps/api/package.json
COPY apps/mcp/package.json apps/mcp/package.json
COPY apps/web/package.json apps/web/package.json

RUN npm ci --omit=dev --workspace=@pitcheetah/shared --workspace=@pitcheetah/mcp --include-workspace-root=false

COPY --from=builder /app/packages/shared/dist packages/shared/dist
COPY --from=builder /app/apps/mcp/dist apps/mcp/dist

USER node
EXPOSE 8080
CMD ["node", "apps/mcp/dist/index.js"]
