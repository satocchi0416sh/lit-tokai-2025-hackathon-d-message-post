FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./

FROM base AS deps-production
RUN npm ci --only=production && npm cache clean --force

FROM base AS deps-development
RUN npm ci && npm cache clean --force

FROM base AS builder
COPY --from=deps-development /app/node_modules ./node_modules
COPY . .
ENV PATH="/app/node_modules/.bin:${PATH}"
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=deps-production /app/node_modules ./node_modules
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

USER nextjs

EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]