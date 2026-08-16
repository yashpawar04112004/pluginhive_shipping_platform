# Production Multi-Stage Dockerfile for AWS App Runner / ECS / Elastic Beanstalk

# Stage 1: Build React Frontend
FROM node:20-alpine AS build-client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Stage 2: Production Server Engine
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5000

COPY server/package*.json ./
RUN npm ci --only=production

COPY server/ ./
COPY --from=build-client /app/client/dist ./public

# Serve static frontend files from Express if needed or run API
EXPOSE 5000
CMD ["node", "index.js"]
