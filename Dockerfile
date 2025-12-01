# Stage 1: Dependencies 설치
FROM node:20-alpine AS deps
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app

# pnpm lockfile과 package.json만 먼저 복사하여 캐시 최적화
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Stage 2: Prisma Client 생성
FROM node:20-alpine AS prisma
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app

# 의존성 복사
COPY --from=deps /app/node_modules ./node_modules
COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma

# Prisma Client 생성
RUN pnpm prisma generate

# Stage 3: 빌드
FROM node:20-alpine AS builder
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app

# 의존성 및 Prisma Client 복사
COPY --from=deps /app/node_modules ./node_modules
COPY --from=prisma /app/node_modules/.prisma ./node_modules/.prisma
COPY package.json pnpm-lock.yaml ./

# 소스 코드 복사
COPY . .

# 빌드 타임 환경변수 (Dokploy에서 Build Args로 전달)
# NEXT_PUBLIC_* 변수는 빌드 타임에 필요
ARG NEXT_PUBLIC_R2_HOSTNAME
ENV NEXT_PUBLIC_R2_HOSTNAME=$NEXT_PUBLIC_R2_HOSTNAME

# Prisma 클라이언트 생성을 위해 DATABASE_URL 환경변수 설정
ARG DATABASE_URL
ENV DATABASE_URL=$DATABASE_URL

# Next.js 빌드
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

# Stage 4: 프로덕션 런타임
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# 보안을 위한 non-root 사용자 생성
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# 필요한 파일만 복사
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Prisma 관련 파일 복사
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# 소유권 변경
RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]

