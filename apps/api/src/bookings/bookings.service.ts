import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, DiscountType } from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from '../common/prisma/prisma.service';
import { InventoryService } from '../inventory/inventory.service';
import { PricingService } from '../pricing/pricing.service';
import type { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService,
    private readonly pricingService: PricingService,
  ) {}

  async createBooking(userId: string, dto: CreateBookingDto) {
    const checkIn = new Date(dto.checkIn);
    const checkOut = new Date(dto.checkOut);
    const nights = this.inventoryService.getNightDates(checkIn, checkOut);

    const pricing = await this.pricingService.calculateRoomPrice({
      roomId: dto.roomId,
      checkIn,
      checkOut,
      roomsCount: dto.roomsCount,
      ratePlanId: dto.ratePlanId,
    });

    return this.prisma.$transaction(async (tx) => {
      const room = await tx.room.findUnique({
        where: { id: dto.roomId },
        select: { id: true, hotelId: true, totalUnits: true, basePrice: true, isActive: true },
      });

      if (!room || !room.isActive || room.hotelId !== dto.hotelId) {
        throw new NotFoundException('Room not found for this hotel');
      }

      // Lock/check inventory for each night atomically
      for (const night of nights) {
        const existingInv = await tx.roomInventory.findUnique({
          where: { roomId_date: { roomId: dto.roomId, date: night } },
        });

        const available = existingInv ? existingInv.availableUnits : room.totalUnits;
        if (available < dto.roomsCount) {
          throw new ConflictException(
            `Insufficient rooms available on ${night.toISOString().slice(0, 10)}`,
          );
        }

        if (existingInv) {
          await tx.roomInventory.update({
            where: { id: existingInv.id },
            data: {
              availableUnits: existingInv.availableUnits - dto.roomsCount,
              bookedUnits: existingInv.bookedUnits + dto.roomsCount,
            },
          });
        } else {
          await tx.roomInventory.create({
            data: {
              roomId: dto.roomId,
              date: night,
              availableUnits: room.totalUnits - dto.roomsCount,
              bookedUnits: dto.roomsCount,
            },
          });
        }
      }

      // Validate and apply coupon server-side
      let discountAmount = 0;
      let couponId: string | undefined;

      if (dto.couponCode) {
        const now = new Date();
        const coupon = await tx.coupon.findUnique({
          where: { code: dto.couponCode.trim().toUpperCase() },
        });

        if (!coupon || !coupon.isActive || coupon.validFrom > now || coupon.validUntil < now) {
          throw new BadRequestException('Invalid or expired coupon code');
        }

        if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
          throw new BadRequestException('Coupon usage limit reached');
        }

        discountAmount =
          coupon.discountType === DiscountType.PERCENTAGE
            ? Math.round(pricing.baseTotal * (Number(coupon.discountValue) / 100) * 100) / 100
            : Math.min(pricing.baseTotal, Number(coupon.discountValue));

        couponId = coupon.id;
        await tx.coupon.update({
          where: { id: coupon.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      const totalAmount = Math.max(
        0,
        Math.round((pricing.baseTotal - discountAmount + pricing.taxAmount) * 100) / 100,
      );
      const bookingRef = `STY-${randomBytes(3).toString('hex').toUpperCase()}`;

      const booking = await tx.booking.create({
        data: {
          bookingRef,
          userId,
          hotelId: dto.hotelId,
          couponId,
          checkIn,
          checkOut,
          subtotal: pricing.baseTotal,
          discountAmount,
          taxAmount: pricing.taxAmount,
          totalAmount,
          status: BookingStatus.PENDING,
          specialRequest: dto.specialRequest,
          rooms: {
            create: {
              roomId: dto.roomId,
              quantity: dto.roomsCount,
              unitPrice: room.basePrice,
            },
          },
          guests: {
            create: dto.guests.map((g, index) => ({
              fullName: g.fullName,
              email: g.email,
              phone: g.phone,
              isPrimary: g.isPrimary ?? index === 0,
            })),
          },
        },
        include: {
          rooms: true,
          guests: true,
        },
      });

      try {
        await tx.auditLog?.create({
          data: { userId, action: 'BOOKING_CREATED', entityType: 'Booking', entityId: booking.id },
        });
      } catch {
        // non-fatal
      }

      return booking;
    });
  }

  async getMyBookings(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { hotel: true, rooms: { include: { room: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async cancelBooking(userId: string, bookingId: string) {
    const booking = await this.prisma.booking.findFirst({
      where: { id: bookingId, userId },
    });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const updated = await this.prisma.booking.update({
      where: { id: booking.id },
      data: { status: BookingStatus.CANCELLED },
    });

    try {
      await this.prisma.auditLog?.create({
        data: { userId, action: 'BOOKING_CANCELLED', entityType: 'Booking', entityId: booking.id },
      });
    } catch {
      // non-fatal
    }

    return updated;
  }
}
