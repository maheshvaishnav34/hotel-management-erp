import { Injectable } from '@nestjs/common';
import { BookingStatus, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ErpService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const [totalReservations, cancelledReservations, totalRooms, revenueAgg, gstAgg] =
      await Promise.all([
        this.prisma.booking.count(),
        this.prisma.booking.count({ where: { status: BookingStatus.CANCELLED } }),
        this.prisma.room.count({ where: { deletedAt: null } }),
        this.prisma.payment.aggregate({
          where: { status: PaymentStatus.PAID },
          _sum: { amount: true },
        }),
        this.prisma.booking.aggregate({ _sum: { taxAmount: true } }),
      ]);

    const activeBookings = await this.prisma.booking.count({
      where: { status: { in: [BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN] } },
    });
    const occupancyRate = totalRooms > 0 ? Math.min(100, Math.round((activeBookings / totalRooms) * 100)) : 0;

    return {
      totalReservations,
      cancelledReservations,
      occupancyRate,
      totalRevenue: Number(revenueAgg._sum.amount ?? 0),
      gstCollected: Number(gstAgg._sum.taxAmount ?? 0),
    };
  }

  async listReservations() {
    const bookings = await this.prisma.booking.findMany({
      include: {
        user: { select: { fullName: true } },
        rooms: { include: { room: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return bookings.map((b) => ({
      reservationRef: b.bookingRef,
      checkInDate: b.checkIn.toISOString(),
      checkOutDate: b.checkOut.toISOString(),
      totalAmount: String(b.totalAmount),
      status: b.status,
      guest: { fullName: b.user.fullName },
      room: { roomNumber: b.rooms[0]?.room.name ?? '-' },
    }));
  }

  async listGuests() {
    const guests = await this.prisma.guest.findMany({
      include: {
        booking: {
          select: {
            bookingRef: true,
            status: true,
            checkIn: true,
            checkOut: true,
            hotel: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return guests.map((g) => ({
      id: g.id,
      fullName: g.fullName,
      phone: g.phone ?? '-',
      email: g.email,
      isPrimary: g.isPrimary,
      createdAt: g.createdAt.toISOString(),
      booking: g.booking,
    }));
  }

  async createGuest(dto: { bookingId: string; fullName: string; phone?: string; email?: string }) {
    return this.prisma.guest.create({
      data: {
        bookingId: dto.bookingId,
        fullName: dto.fullName,
        phone: dto.phone,
        email: dto.email,
        isPrimary: false,
      },
    });
  }

  async listRooms() {
    const rooms = await this.prisma.room.findMany({
      where: { deletedAt: null },
      include: { hotel: { select: { name: true, city: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return rooms.map((r) => ({
      roomNumber: r.name,
      status: r.isActive ? 'AVAILABLE' : 'INACTIVE',
      branch: { name: r.hotel.name },
      floor: { name: r.hotel.city },
      roomType: { name: r.bedType, basePrice: String(r.basePrice) },
    }));
  }

  async listInvoices() {
    const bookings = await this.prisma.booking.findMany({
      include: { payments: { select: { status: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return bookings.map((b) => ({
      invoiceNumber: `INV-${b.bookingRef}`,
      subtotal: String(b.subtotal),
      taxAmount: String(b.taxAmount),
      totalAmount: String(b.totalAmount),
      reservation: { reservationRef: b.bookingRef },
      payments: b.payments,
    }));
  }

  async exportReservationsCsv(): Promise<string> {
    const bookings = await this.prisma.booking.findMany({
      include: {
        user: { select: { email: true } },
        hotel: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });

    const header = 'Ref,Hotel,CustomerEmail,CheckIn,CheckOut,TotalAmount,Status';
    const rows = bookings.map(
      (b) =>
        `${b.bookingRef},"${b.hotel.name}",${b.user.email},${b.checkIn.toISOString().slice(0, 10)},${b.checkOut.toISOString().slice(0, 10)},${b.totalAmount},${b.status}`,
    );
    return [header, ...rows].join('\n');
  }
}
