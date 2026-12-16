FROM node:22-alpine

# The app defaults to 8080; overriding PORT also moves the health check.
ENV NODE_ENV=production \
    PORT=8080
WORKDIR /app

# Install runtime dependencies first so Docker can cache this layer.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

# Copy source, then drop root. The server only writes to /tmp.
COPY --chown=node:node . .
USER node
STOPSIGNAL SIGTERM

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
  CMD ["sh", "-c", "wget -qO- http://127.0.0.1:${PORT:-8080}/healthz >/dev/null || exit 1"]

CMD ["node", "main.ts"]
