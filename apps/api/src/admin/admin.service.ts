import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  BookingStatus,
  DiscountType,
  HotelStatus,
  PaymentStatus,
  RefundStatus,
  UserRole,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [
      totalBookings,
      confirmedBookings,
      revenueAgg,
      gstAgg,
      totalCustomers,
      totalPartners,
      totalHotels,
      activeHotels,
      pendingHotels,
      totalRooms,
      activeCouponsCount,
      recentBookings,
      recentHotels,
      recentAuditLogs,
    ] = await Promise.all([
      this.prisma.booking.count(),
      this.prisma.booking.count({
        where: { status: { in: [BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN] } },
      }),
      this.prisma.payment.aggregate({
        where: { status: PaymentStatus.PAID },
        _sum: { amount: true },
      }),
      this.prisma.booking.aggregate({ _sum: { taxAmount: true } }),
      this.prisma.user.count({ where: { role: UserRole.CUSTOMER, deletedAt: null } }),
      this.prisma.user.count({ where: { role: UserRole.HOTEL_OWNER, deletedAt: null } }),
      this.prisma.hotel.count({ where: { deletedAt: null } }),
      this.prisma.hotel.count({ where: { status: HotelStatus.ACTIVE, deletedAt: null } }),
      this.prisma.hotel.count({ where: { status: HotelStatus.PENDING_APPROVAL, deletedAt: null } }),
      this.prisma.room.count({ where: { deletedAt: null } }),
      this.prisma.coupon.count({ where: { isActive: true } }),
      this.prisma.booking.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { fullName: true, email: true } },
          hotel: { select: { name: true, city: true } },
        },
      }),
      this.prisma.hotel.findMany({
        take: 5,
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, city: true, status: true, starRating: true },
      }),
      this.prisma.auditLog.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { fullName: true, email: true } } },
      }),
    ]);

    const occupancyRate =
      totalRooms > 0 ? Math.min(100, Math.round((confirmedBookings / totalRooms) * 100)) : 0;

    return {
      totalBookings,
      totalRevenue: Number(revenueAgg._sum.amount ?? 0),
      gstCollected: Number(gstAgg._sum.taxAmount ?? 0),
      occupancyRate,
      totalCustomers,
      totalPartners,
      totalHotels,
      activeHotels,
      pendingHotels,
      totalRooms,
      activeCouponsCount,
      recentBookings,
      recentHotels,
      recentAuditLogs,
    };
  }

  async listHotels(page = 1, limit = 20, status?: HotelStatus) {
    const skip = (page - 1) * limit;
    const where = { deletedAt: null, ...(status ? { status } : {}) };
    const [items, total] = await Promise.all([
      this.prisma.hotel.findMany({
        where,
        include: {
          owner: { select: { fullName: true, email: true } },
          rooms: {
            where: { deletedAt: null },
            select: {
              id: true,
              name: true,
              bedType: true,
              basePrice: true,
              totalUnits: true,
              isActive: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.hotel.count({ where }),
    ]);
    return { items, total, page, limit };
  }

  async createHotel(
    adminId: string,
    dto: {
      name: string;
      city: string;
      state: string;
      address: string;
      description: string;
      starRating?: number;
      status?: HotelStatus;
    },
  ) {
    const slug = `${dto.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;

    const hotel = await this.prisma.hotel.create({
      data: {
        ownerId: adminId,
        name: dto.name,
        slug,
        city: dto.city,
        state: dto.state,
        address: dto.address,
        description: dto.description,
        starRating: dto.starRating ?? 4,
        status: dto.status ?? HotelStatus.ACTIVE,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'HOTEL_CREATED_BY_ADMIN',
        entityType: 'Hotel',
        entityId: hotel.id,
      },
    });

    return hotel;
  }

  async createRoom(
    adminId: string,
    hotelId: string,
    dto: {
      name: string;
      description?: string;
      bedType: string;
      maxGuests?: number;
      basePrice: number;
      totalUnits?: number;
    },
  ) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) throw new NotFoundException('Hotel not found');

    const room = await this.prisma.room.create({
      data: {
        hotelId,
        name: dto.name,
        description: dto.description ?? `${dto.name} with modern amenities`,
        bedType: dto.bedType,
        maxGuests: dto.maxGuests ?? 2,
        basePrice: dto.basePrice,
        totalUnits: dto.totalUnits ?? 5,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'ROOM_CREATED_BY_ADMIN',
        entityType: 'Room',
        entityId: room.id,
      },
    });

    return room;
  }

  async updateHotelStatus(adminId: string, hotelId: string, status: HotelStatus) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) throw new NotFoundException('Hotel not found');

    const updated = await this.prisma.hotel.update({
      where: { id: hotelId },
      data: { status },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: `HOTEL_STATUS_${status}`,
        entityType: 'Hotel',
        entityId: hotelId,
      },
    });

    return updated;
  }

  async listUsers(role?: UserRole, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where = { deletedAt: null, ...(role ? { role } : {}) };
    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          role: true,
          isActive: true,
          isEmailVerified: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { bookings: true, ownedHotels: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);
    return { items, total, page, limit };
  }

  async createUser(
    adminId: string,
    dto: { fullName: string; email: string; phone?: string; role: UserRole; password: string },
  ) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('A user with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        role: dto.role,
        passwordHash,
        isEmailVerified: true,
        isActive: true,
      },
      select: { id: true, email: true, fullName: true, role: true },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: `USER_CREATED_${dto.role}`,
        entityType: 'User',
        entityId: user.id,
      },
    });

    return user;
  }

  async toggleUserStatus(adminId: string, userId: string, isActive: boolean) {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: { id: true, email: true, isActive: true },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: isActive ? 'USER_ACTIVATED' : 'USER_BLOCKED',
        entityType: 'User',
        entityId: userId,
      },
    });

    return updated;
  }

  async listBookings(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.booking.findMany({
        include: {
          user: { select: { fullName: true, email: true } },
          hotel: { select: { name: true, city: true } },
          rooms: { include: { room: { select: { name: true } } } },
          guests: { select: { fullName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.booking.count(),
    ]);
    return { items, total, page, limit };
  }

  async createBooking(
    adminId: string,
    dto: {
      hotelId: string;
      roomId: string;
      checkIn: string;
      checkOut: string;
      roomsCount?: number;
      guestName: string;
      guestEmail?: string;
    },
  ) {
    const checkIn = new Date(dto.checkIn);
    const checkOut = new Date(dto.checkOut);
    const nights = Math.max(
      1,
      Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)),
    );
    const roomsCount = dto.roomsCount ?? 1;

    const room = await this.prisma.room.findUnique({ where: { id: dto.roomId } });
    if (!room) throw new NotFoundException('Room not found');

    const subtotal = Math.round(Number(room.basePrice) * nights * roomsCount * 100) / 100;
    const taxAmount = Math.round(subtotal * 0.12 * 100) / 100;
    const totalAmount = Math.round((subtotal + taxAmount) * 100) / 100;
    const bookingRef = `STY-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    const booking = await this.prisma.booking.create({
      data: {
        bookingRef,
        userId: adminId,
        hotelId: dto.hotelId,
        checkIn,
        checkOut,
        subtotal,
        taxAmount,
        totalAmount,
        status: BookingStatus.CONFIRMED,
        rooms: {
          create: {
            roomId: dto.roomId,
            quantity: roomsCount,
            unitPrice: room.basePrice,
          },
        },
        guests: {
          create: {
            fullName: dto.guestName,
            email: dto.guestEmail,
            isPrimary: true,
          },
        },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'BOOKING_CREATED_BY_ADMIN',
        entityType: 'Booking',
        entityId: booking.id,
      },
    });

    return booking;
  }

  async updateBookingStatus(adminId: string, bookingId: string, status: BookingStatus) {
    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: `BOOKING_STATUS_${status}`,
        entityType: 'Booking',
        entityId: bookingId,
      },
    });

    return updated;
  }

  async cancelBooking(adminId: string, bookingId: string) {
    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.CANCELLED },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'BOOKING_CANCELLED_BY_ADMIN',
        entityType: 'Booking',
        entityId: bookingId,
      },
    });

    return updated;
  }

  async listPayments(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.payment.findMany({
        include: {
          booking: {
            select: {
              bookingRef: true,
              hotel: { select: { name: true } },
              user: { select: { fullName: true, email: true } },
            },
          },
          refunds: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.payment.count(),
    ]);
    return { items, total, page, limit };
  }

  async recordPayment(
    adminId: string,
    dto: { bookingId: string; amount: number; provider?: string; providerPaymentId?: string },
  ) {
    const booking = await this.prisma.booking.findUnique({ where: { id: dto.bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');

    const payment = await this.prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          bookingId: dto.bookingId,
          provider: dto.provider ?? 'RAZORPAY',
          providerOrderId: `ord_adm_${Date.now().toString(36)}`,
          providerPaymentId: dto.providerPaymentId || `pay_adm_${Date.now().toString(36)}`,
          amount: dto.amount,
          currency: 'INR',
          status: PaymentStatus.PAID,
        },
      });

      await tx.booking.update({
        where: { id: dto.bookingId },
        data: { status: BookingStatus.CONFIRMED },
      });

      return created;
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'PAYMENT_RECORDED_BY_ADMIN',
        entityType: 'Payment',
        entityId: payment.id,
      },
    });

    return payment;
  }

  async issueRefund(
    adminId: string,
    paymentId: string,
    dto: { amount?: number; reason?: string },
  ) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { refunds: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== PaymentStatus.PAID) {
      throw new BadRequestException('Only paid transactions can be refunded');
    }

    const alreadyRefunded = payment.refunds
      .filter((r) => r.status === RefundStatus.PROCESSED)
      .reduce((sum, r) => sum + Number(r.amount), 0);
    const maxRefundable = Number(payment.amount) - alreadyRefunded;
    const refundAmount = dto.amount ?? maxRefundable;

    if (refundAmount <= 0 || refundAmount > maxRefundable) {
      throw new BadRequestException('Invalid refund amount');
    }

    const refund = await this.prisma.$transaction(async (tx) => {
      const created = await tx.refund.create({
        data: {
          paymentId,
          providerRefundId: `rfnd_adm_${Date.now().toString(36)}`,
          amount: refundAmount,
          reason: dto.reason,
          status: RefundStatus.PROCESSED,
        },
      });
      if (alreadyRefunded + refundAmount >= Number(payment.amount)) {
        await tx.payment.update({
          where: { id: paymentId },
          data: { status: PaymentStatus.REFUNDED },
        });
      }
      return created;
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'REFUND_ISSUED_BY_ADMIN',
        entityType: 'Refund',
        entityId: refund.id,
      },
    });

    return refund;
  }

  async listCoupons() {
    return this.prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async createCoupon(dto: {
    code: string;
    discountType: DiscountType;
    discountValue: number;
    validUntil: string;
  }) {
    return this.prisma.coupon.create({
      data: {
        code: dto.code.trim().toUpperCase(),
        discountType: dto.discountType,
        discountValue: dto.discountValue,
        validFrom: new Date(),
        validUntil: new Date(dto.validUntil),
      },
    });
  }

  async listAuditLogs(page = 1, limit = 30) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        include: { user: { select: { email: true, fullName: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.auditLog.count(),
    ]);
    return { items, total, page, limit };
  }

  async exportBookingsCsv(): Promise<string> {
    const bookings = await this.prisma.booking.findMany({
      include: {
        user: { select: { email: true } },
        hotel: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });

    const header = 'BookingRef,Hotel,CustomerEmail,TotalAmount,Status,CreatedAt';
    const rows = bookings.map(
      (b) =>
        `${b.bookingRef},"${b.hotel.name}",${b.user.email},${b.totalAmount},${b.status},${b.createdAt.toISOString()}`,
    );
    return [header, ...rows].join('\n');
  }
}
