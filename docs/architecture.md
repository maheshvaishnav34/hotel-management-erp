# System Architecture

## Overview
`hotel-booking-platform` is a PNPM monorepo structured for a scalable hotel booking and management platform.

## Monorepo Structure
- `apps/web`: Next.js App Router frontend (React, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Hook Form, Zod).
- `apps/api`: NestJS REST API backend (TypeScript, Prisma ORM, PostgreSQL, Redis).
- `packages/shared-types`: Shared TypeScript enums, interfaces, and API response contracts.
- `packages/validation`: Shared Zod schemas for request/form validation.
- `packages/config`: Shared application constants and configuration helpers.
- `infrastructure/`: Dockerfiles, Nginx reverse proxy config, and setup scripts.

## Roles
- **Customer**: Search hotels, check room availability, book stays, manage bookings, leave reviews.
- **Partner (Hotelier)**: Manage properties, room types, daily inventory/pricing, and view bookings.
- **Admin**: Platform moderation, partner onboarding approval, commissions, and global analytics.
