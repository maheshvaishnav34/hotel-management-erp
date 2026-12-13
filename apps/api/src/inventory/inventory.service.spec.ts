import { BadRequestException } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import type { PrismaService } from '../common/prisma/prisma.service';

describe('InventoryService', () => {
  const mockPrisma = {
    room: { findUnique: jest.fn() },
    roomInventory: { findMany: jest.fn() },
  };
  const service = new InventoryService(mockPrisma as unknown as PrismaService);

  beforeEach(() => jest.clearAllMocks());

  it('calculates night dates between checkIn and checkOut', () => {
    const nights = service.getNightDates(new Date('2026-12-20'), new Date('2026-12-23'));
    expect(nights).toHaveLength(3);
  });

  it('throws BadRequestException when checkOut <= checkIn', () => {
    expect(() =>
      service.getNightDates(new Date('2026-12-23'), new Date('2026-12-20')),
    ).toThrow(BadRequestException);
  });

  it('returns minimum available units across nights', async () => {
    mockPrisma.room.findUnique.mockResolvedValue({ totalUnits: 5, isActive: true, deletedAt: null });
    mockPrisma.roomInventory.findMany.mockResolvedValue([
      { date: new Date('2026-12-20'), availableUnits: 2 },
      { date: new Date('2026-12-21'), availableUnits: 4 },
    ]);

    const available = await service.getAvailableUnits(
      'rm-1',
      new Date('2026-12-20'),
      new Date('2026-12-23'),
    );
    expect(available).toBe(2);
  });
});
