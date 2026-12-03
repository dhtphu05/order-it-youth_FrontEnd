# Use the same Node and pnpm versions as CI and Vercel.
FROM node:22-alpine AS base

WORKDIR /app

# Bật corepack để dùng pnpm
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@10.28.0 --activate

# ----------------------
# Stage 1: Install dependencies, including build tooling.
# ----------------------
FROM base AS deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile

# ----------------------
# Stage 2: Build Next.js using the committed API client and prepared media.
# ----------------------
FROM base AS builder

ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Env build-time
COPY .env.production .env.production

# No backend or OpenAPI network dependency during the build.
RUN pnpm run build

# ----------------------
# Stage 3: Runtime
# ----------------------
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable && corepack prepare pnpm@10.28.0 --activate
RUN apk add --no-cache curl

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package.json ./package.json
COPY --from=deps    /app/node_modules ./node_modules

EXPOSE 3000

# Giả sử script "start": "next start"
CMD ["pnpm", "start"]
