# Build from repo root: docker build -f apps/api/Dockerfile .
FROM node:20-alpine AS builder

WORKDIR /app

# Copy workspace root and API app
COPY package.json package-lock.json* ./
COPY packages ./packages
COPY apps/api ./apps/api

# Install deps and build API (Prisma generate + Nest build)
RUN npm ci && \
  cd apps/api && \
  npx prisma generate && \
  npm run build

# Production stage – copy full app from builder (keeps dist; .dockerignore excludes dist from context)
FROM node:20-alpine AS runner

WORKDIR /app

# Copy entire app from builder (includes apps/api/dist and node_modules)
COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/api ./apps/api
COPY --from=builder /app/node_modules ./node_modules

# Remove devDependencies only (keeps dist intact)
RUN npm prune --omit=dev

# Non-root user
RUN adduser -D appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 4000

ENV NODE_ENV=production
ENV PORT=4000

# DATABASE_URL, JWT_SECRET, FRONTEND_URL, etc. must be set at runtime
CMD ["node", "apps/api/dist/src/main.js"]
