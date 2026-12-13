# Test & Security Audit Report

## 1. Automated Test Execution Summary

- **Backend Jest Unit Tests (`pnpm --filter @hotel/api test`)**:
  - `auth.service.spec.ts`: Registration, duplicate email conflict, login, invalid password.
  - `inventory.service.spec.ts`: Night date calculation, invalid date range rejection, minimum available units.
  - `pricing.service.spec.ts`: Multi-night, multi-room pricing with seasonal override and 12% GST.
  - `bookings.service.spec.ts`: Transactional booking creation + inventory locking, overbooking prevention (`ConflictException`).
  - `payments.service.spec.ts`: Razorpay HMAC signature verification, invalid signature rejection, duplicate webhook idempotency, invalid webhook signature rejection.
  - `partners.service.spec.ts`: Ownership enforcement (`ForbiddenException` on cross-partner room/booking access).
  - `notifications.service.spec.ts`: BullMQ job enqueueing with exponential backoff and `jobId` deduplication.
  - `uploads.service.spec.ts`: File type/size validation, authenticated private document mode, invoice ownership check.
- **TypeScript & Build Verification**:
  - `pnpm typecheck`: Passed across all 5 workspace packages.
  - `pnpm build`: Passed for `@hotel/api` and `@hotel/web`.
- **Playwright E2E (`apps/web/e2e/booking-flow.spec.ts`)**:
  - E2E suite created; requires running `pnpm dev` + PostgreSQL + Redis + Playwright browsers (`npx playwright install`) to execute live.

## 2. Security Audit Checklist

| Control | Implementation | Status |
| :--- | :--- | :--- |
| SQL Injection | Prisma ORM parameterized queries throughout | Verified |
| Input Validation | Global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })` + Zod | Verified |
| Password Hashing | `bcryptjs` (salt rounds 10–12); no plaintext storage | Verified |
| Authentication & Sessions | JWT access tokens (15m) + HttpOnly refresh token rotation | Verified |
| Authorization (RBAC) | `JwtAuthGuard` + `RolesGuard` + `@Roles(...)` + Partner ownership checks | Verified |
| Rate Limiting | Global `ThrottlerGuard` (60 req/min) | Verified |
| Payment Security | Backend-only Razorpay order creation + HMAC-SHA256 signature & webhook verification | Verified |
| Private Documents | `authenticated` access mode for `hotel-docs`, `booking-invoices`, `refund-docs` | Verified |
