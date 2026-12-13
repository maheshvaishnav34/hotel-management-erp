import { ForbiddenException } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PartnersService } from './partners.service';
import type { PrismaService } from '../common/prisma/prisma.service';

describe('PartnersService', () => {
  const mockPrisma = {
    hotel: { findUnique: jest.fn(), create: jest.fn(), findMany: jest.fn() },
    room: { findUnique: jest.fn(), create: jest.fn() },
    booking: { findUnique: jest.fn(), update: jest.fn() },
  };

  const service = new PartnersService(mockPrisma as unknown as PrismaService);

  beforeEach(() => jest.clearAllMocks());

  it('prevents a partner from creating a room on another partner hotel', async () => {
    mockPrisma.hotel.findUnique.mockResolvedValue({
      id: 'htl-1',
      ownerId: 'owner-A',
      deletedAt: null,
    });

    await expect(
      service.createRoom('owner-B', 'htl-1', {
        name: 'Deluxe Suite',
        description: 'Suite',
        bedType: 'King',
        maxGuests: 2,
        basePrice: 5000,
        totalUnits: 3,
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('prevents a partner from updating booking status for another partner hotel', async () => {
    mockPrisma.booking.findUnique.mockResolvedValue({
      id: 'bkg-1',
      hotel: { ownerId: 'owner-A' },
    });

    await expect(
      service.updateBookingStatus('owner-B', 'bkg-1', BookingStatus.CONFIRMED),
    ).rejects.toThrow(ForbiddenException);
  });
});
