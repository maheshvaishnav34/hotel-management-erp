import { Injectable, NotFoundException } from '@nestjs/common';
import { HotelStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { InventoryService } from '../inventory/inventory.service';
import { PricingService } from '../pricing/pricing.service';
import type { SearchHotelsDto } from './dto/search-hotels.dto';

@Injectable()
export class HotelsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService,
    private readonly pricingService: PricingService,
  ) {}

  async search(dto: SearchHotelsDto) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 12;
    const skip = (page - 1) * limit;

    const where: Prisma.HotelWhereInput = {
      status: HotelStatus.ACTIVE,
      deletedAt: null,
      ...(dto.city ? { city: { contains: dto.city, mode: 'insensitive' } } : {}),
      ...(dto.starRating ? { starRating: { gte: dto.starRating } } : {}),
      ...(dto.amenities && dto.amenities.length > 0
        ? {
            amenities: {
              some: {
                amenity: {
                  name: { in: dto.amenities },
                },
              },
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.hotel.findMany({
        where,
        include: {
          images: { where: { isPrimary: true }, take: 1 },
          rooms: {
            where: { isActive: true, deletedAt: null },
            orderBy: { basePrice: 'asc' },
            take: 1,
          },
          amenities: { include: { amenity: true } },
        },
        orderBy: dto.sortBy === 'rating' ? { avgRating: 'desc' } : { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.hotel.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async checkAvailability(
    slug: string,
    params: { checkIn: string; checkOut: string; rooms: number; ratePlanId?: string },
  ) {
    const hotel = await this.prisma.hotel.findUnique({
      where: { slug },
      include: { rooms: { where: { isActive: true, deletedAt: null } } },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    const checkIn = new Date(params.checkIn);
    const checkOut = new Date(params.checkOut);

    const roomsAvailability = await Promise.all(
      hotel.rooms.map(async (room) => {
        const availableUnits = await this.inventoryService.getAvailableUnits(room.id, checkIn, checkOut);
        const isAvailable = availableUnits >= params.rooms;
        const pricing = isAvailable
          ? await this.pricingService.calculateRoomPrice({
              roomId: room.id,
              checkIn,
              checkOut,
              roomsCount: params.rooms,
              ratePlanId: params.ratePlanId,
            })
          : null;

        return {
          roomId: room.id,
          name: room.name,
          availableUnits,
          isAvailable,
          pricing,
        };
      }),
    );

    return {
      hotelId: hotel.id,
      slug: hotel.slug,
      rooms: roomsAvailability,
    };
  }
}
