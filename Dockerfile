# Stage 1: Build the React + Vite frontend
FROM node:22-alpine AS client-builder
WORKDIR /app

COPY client/package.json client/package-lock.json ./client/
RUN npm ci --prefix client

COPY client ./client
RUN npm run build --prefix client

# Stage 2: Production Node.js + Express runtime serving API & SPA
FROM node:22-alpine AS production
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

COPY server/package.json server/package-lock.json ./server/
RUN npm ci --omit=dev --prefix server

COPY server ./server
COPY --from=client-builder /app/client/dist ./client/dist

# Ensure local uploads fallback directory exists and is owned by non-root user
RUN mkdir -p /app/server/uploads && chown -R node:node /app

USER node
EXPOSE 8080

CMD ["node", "server/server.js"]
