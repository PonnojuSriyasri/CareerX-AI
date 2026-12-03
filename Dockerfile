# syntax=docker/dockerfile:1

FROM node:22-slim AS builder
WORKDIR /app

# Install all dependencies (including devDependencies for Vite and esbuild)
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Copy application source and build frontend (dist/) + server (server.js)
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

# Copy production artifacts and pruned runtime dependencies
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.js ./server.js

# Ensure writable data directory for ephemeral session storage as non-root user
RUN mkdir -p /app/data && chown -R node:node /app/data

USER node
EXPOSE 8080

CMD ["node", "server.js"]
