# Build from repo root: docker build -f apps/web/Dockerfile .
# Optional build arg for API URL (baked into client): --build-arg NEXT_PUBLIC_API_URL=https://api.example.com
FROM node:20-alpine AS builder

ARG NEXT_PUBLIC_API_URL=http://localhost:4000
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

WORKDIR /app

COPY package.json package-lock.json* ./
COPY packages ./packages
COPY apps/web ./apps/web

RUN npm ci && npm run build --workspace=web

# Production stage – Next.js standalone
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
# Render (and most hosts) set PORT at runtime; default for local
ENV PORT=3000
# Must listen on 0.0.0.0 so the host can reach the container
ENV HOSTNAME=0.0.0.0

RUN adduser -D appuser

# Copy standalone server and static assets
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /app/apps/web/public ./apps/web/public

# Start script: binds to 0.0.0.0 and uses PORT (required for Render; avoids CRLF issues on Windows)
RUN printf '%s\n' '#!/bin/sh' 'set -e' 'export HOSTNAME="${HOSTNAME:-0.0.0.0}"' 'export PORT="${PORT:-3000}"' 'exec node apps/web/server.js' > /app/start-server.sh && chmod +x /app/start-server.sh

RUN chown -R appuser:appuser /app
USER appuser

EXPOSE 3000

CMD ["/app/start-server.sh"]
