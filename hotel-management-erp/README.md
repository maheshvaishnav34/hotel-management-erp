# Hotel Management ERP

Production-ready Hotel Management ERP monorepo built with Next.js App Router, NestJS, PostgreSQL, Prisma, Redis, and BullMQ.

## Structure
- `apps/web` — Next.js 14+ App Router frontend (`@erp/web`)
- `apps/api` — NestJS REST API backend (`@erp/api`)
- `packages/shared` — Shared TypeScript types & Zod schemas (`@erp/shared`)
- `packages/config` — Shared constants & configuration (`@erp/config`)

## Quick Start
```powershell
pnpm install
pnpm typecheck
pnpm build
pnpm dev
```
