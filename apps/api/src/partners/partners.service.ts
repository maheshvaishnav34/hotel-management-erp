import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, HotelStatus, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class PartnersService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertHotelOwnership(ownerId: string, hotelId: string) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel || hotel.deletedAt) {
      throw new NotFoundException('Hotel not found');
    }
    if (hotel.ownerId !== ownerId) {
      throw new ForbiddenException('You do not have permission to manage this property');
    }
    return hotel;
  }

  async onboardHotel(
    ownerId: string,
    dto: {
      name: string;
      slug: string;
      description: string;
      address: string;
      city: string;
      state: string;
      starRating?: number;
    },
  ) {
    const hotel = await this.prisma.hotel.create({
      data: {
        ownerId,
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        address: dto.address,
        city: dto.city,
        state: dto.state,
        starRating: dto.starRating ?? 3,
        status: HotelStatus.PENDING_APPROVAL,
      },
    });
    try {
      await this.prisma.auditLog?.create({
        data: { userId: ownerId, action: 'HOTEL_ONBOARDED', entityType: 'Hotel', entityId: hotel.id },
      });
    } catch {
      // non-fatal
    }
    return hotel;
  }

  async listMyHotels(ownerId: string) {
    return this.prisma.hotel.findMany({
      where: { ownerId, deletedAt: null },
      include: { rooms: { where: { deletedAt: null } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createRoom(
    ownerId: string,
    hotelId: string,
    dto: {
      name: string;
      description: string;
      bedType: string;
      maxGuests: number;
      basePrice: number;
      totalUnits: number;
    },
  ) {
    await this.assertHotelOwnership(ownerId, hotelId);
    return this.prisma.room.create({
      data: {
        hotelId,
        name: dto.name,
        description: dto.description,
        bedType: dto.bedType,
        maxGuests: dto.maxGuests,
        basePrice: dto.basePrice,
        totalUnits: dto.totalUnits,
      },
    });
  }

  async updateRoomInventory(
    ownerId: string,
    roomId: string,
    dto: { date: string; availableUnits: number; priceOverride?: number },
  ) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: { hotel: true },
    });
    if (!room) throw new NotFoundException('Room not found');
    if (room.hotel.ownerId !== ownerId) {
      throw new ForbiddenException('You do not have permission to manage this room');
    }

    const targetDate = new Date(dto.date);
    return this.prisma.roomInventory.upsert({
      where: { roomId_date: { roomId, date: targetDate } },
      update: {
        availableUnits: dto.availableUnits,
        priceOverride: dto.priceOverride,
      },
      create: {
        roomId,
        date: targetDate,
        availableUnits: dto.availableUnits,
        priceOverride: dto.priceOverride,
      },
    });
  }

  async listBookings(ownerId: string, status?: BookingStatus) {
    return this.prisma.booking.findMany({
      where: {
        hotel: { ownerId },
        ...(status ? { status } : {}),
      },
      include: {
        hotel: { select: { name: true } },
        user: { select: { fullName: true, email: true } },
        rooms: { include: { room: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateBookingStatus(ownerId: string, bookingId: string, status: BookingStatus) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { hotel: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.hotel.ownerId !== ownerId) {
      throw new ForbiddenException('You do not have permission to manage this booking');
    }

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: { status },
    });
  }

  async getEarnings(ownerId: string) {
    const agg = await this.prisma.payment.aggregate({
      where: {
        status: PaymentStatus.PAID,
        booking: { hotel: { ownerId } },
      },
      _sum: { amount: true },
      _count: true,
    });

    return {
      totalEarnings: Number(agg._sum.amount ?? 0),
      paidBookingsCount: agg._count,
    };
  }
}
