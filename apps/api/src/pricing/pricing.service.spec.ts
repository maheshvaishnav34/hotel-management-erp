import { InventoryService } from '../inventory/inventory.service';
import { PricingService } from './pricing.service';
import type { PrismaService } from '../common/prisma/prisma.service';

describe('PricingService', () => {
  const mockPrisma = {
    room: { findUniqueOrThrow: jest.fn() },
    roomInventory: { findMany: jest.fn() },
    ratePlan: { findUnique: jest.fn() },
  };
  const inventoryService = new InventoryService(mockPrisma as unknown as PrismaService);
  const pricingService = new PricingService(
    mockPrisma as unknown as PrismaService,
    inventoryService,
  );

  beforeEach(() => jest.clearAllMocks());

  it('calculates multi-night, multi-room pricing with seasonal override and 12% tax', async () => {
    mockPrisma.room.findUniqueOrThrow.mockResolvedValue({ basePrice: 5000 });
    mockPrisma.roomInventory.findMany.mockResolvedValue([
      { date: new Date('2026-12-20'), priceOverride: 6000 },
    ]);

    const breakdown = await pricingService.calculateRoomPrice({
      roomId: 'rm-1',
      checkIn: new Date('2026-12-20'),
      checkOut: new Date('2026-12-22'),
      roomsCount: 2,
    });

    // Night 1: 6000, Night 2: 5000 => 11000 * 2 rooms = 22000; 12% tax = 2640; total = 24640
    expect(breakdown.nights).toBe(2);
    expect(breakdown.baseTotal).toBe(22000);
    expect(breakdown.taxAmount).toBe(2640);
    expect(breakdown.totalAmount).toBe(24640);
  });
});
