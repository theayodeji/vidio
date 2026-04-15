# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
# Remove dev dependencies for the final copy
RUN npm prune --production

# Stage 2: Run
FROM alpine:3.19
# Install only Node runtime and FFmpeg (no npm/yarn)
RUN apk add --no-cache nodejs-current ffmpeg
WORKDIR /app
# Copy the compiled code, production-only node_modules, and package.json to identify ESM
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
# Ensure the uploads directory exists
RUN mkdir -p /app/uploads

EXPOSE 3000
# Running from the compiled entry point
CMD ["node", "dist/index.js"]