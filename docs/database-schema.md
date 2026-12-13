# Database Schema

## Overview
PostgreSQL database managed via Prisma ORM (`apps/api/prisma/schema.prisma`).

## Models (21 Core + RefreshSession)
1. **User**, **Role**, **Permission**, **RefreshSession**: Authentication, RBAC (`CUSTOMER`, `HOTEL_OWNER`, `ADMIN`, `SUPER_ADMIN`), and refresh token rotation.
2. **Hotel**, **HotelImage**, **Room**, **RoomImage**, **Amenity**, **HotelAmenity**, **RoomAmenity**: Property catalog with soft-delete (`deletedAt`) and composite search indexes (`[city, status]`, `[hotelId, isActive]`).
3. **RoomInventory**, **RatePlan**: Daily room availability (`@@unique([roomId, date])` prevents double-booking conflicts) and pricing plans.
4. **Booking**, **BookingRoom**, **Guest**, **Coupon**: Transactional reservations with `Decimal(10, 2)` monetary fields.
5. **Payment**, **Refund**: Razorpay payment & refund tracking.
6. **Review**, **Notification**, **AuditLog**: Guest reviews, user notifications, and system audit trail.

## Transactional Booking Strategy
All booking creation operations must execute inside `prisma.$transaction(...)` to atomically decrement `RoomInventory.availableUnits`, increment `bookedUnits`, and create `Booking` + `BookingRoom` records.
