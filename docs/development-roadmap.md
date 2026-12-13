# Development Roadmap

## Phase 1: Foundation (Current)
- PNPM monorepo setup (`apps/web`, `apps/api`, `packages/*`)
- TypeScript strict mode, ESLint, Prettier, path aliases
- Reusable Next.js layout + TanStack Query provider
- NestJS modular core with Prisma (PostgreSQL) and Redis integration
- Docker Compose, Nginx, and documentation

## Phase 2: Authentication & Core Entities
- JWT auth (access + refresh tokens) & RBAC (`CUSTOMER`, `PARTNER`, `ADMIN`)
- Hotel, RoomType, and Amenity CRUD

## Phase 3: Search, Inventory & Booking Flow
- Date-range availability & Redis caching
- Booking creation with transactional inventory locking
- Razorpay payment integration & webhooks

## Phase 4: Partner & Admin Dashboards + Testing
- Partner property/inventory management portal
- Admin moderation & analytics
- Jest unit/integration tests & Playwright E2E tests
