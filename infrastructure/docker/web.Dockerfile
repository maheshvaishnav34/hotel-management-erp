FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@12.29.0 --activate
WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* ./
COPY apps/web/package.json ./apps/web/
COPY packages/config/package.json ./packages/config/
COPY packages/shared-types/package.json ./packages/shared-types/
COPY packages/validation/package.json ./packages/validation/

RUN pnpm install --frozen-lockfile || pnpm install
COPY . .
RUN pnpm --filter @hotel/web build

EXPOSE 3000
CMD ["pnpm", "--filter", "@hotel/web", "start"]
