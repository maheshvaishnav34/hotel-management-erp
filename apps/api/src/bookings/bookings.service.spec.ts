import { ConflictException } from '@nestjs/common';
import { InventoryService } from '../inventory/inventory.service';
import { PricingService } from '../pricing/pricing.service';
import { BookingsService } from './bookings.service';
import type { PrismaService } from '../common/prisma/prisma.service';

describe('BookingsService', () => {
  const mockTx = {
    room: { findUnique: jest.fn() },
    roomInventory: {
      findUnique: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
    },
    coupon: { findUnique: jest.fn(), update: jest.fn() },
    booking: { create: jest.fn() },
  };

  const mockPrisma = {
    room: { findUniqueOrThrow: jest.fn() },
    roomInventory: { findMany: jest.fn() },
    ratePlan: { findUnique: jest.fn() },
    $transaction: jest.fn((cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)),
  };

  const inventoryService = new InventoryService(mockPrisma as unknown as PrismaService);
  const pricingService = new PricingService(
    mockPrisma as unknown as PrismaService,
    inventoryService,
  );
  const bookingsService = new BookingsService(
    mockPrisma as unknown as PrismaService,
    inventoryService,
    pricingService,
  );

  beforeEach(() => jest.clearAllMocks());

  it('creates a booking inside a transaction and locks inventory', async () => {
    mockPrisma.room.findUniqueOrThrow.mockResolvedValue({ basePrice: 5000 });
    mockPrisma.roomInventory.findMany.mockResolvedValue([]);
    mockTx.room.findUnique.mockResolvedValue({
      id: 'rm-1',
      hotelId: 'htl-1',
      totalUnits: 5,
      basePrice: 5000,
      isActive: true,
    });
    mockTx.roomInventory.findUnique.mockResolvedValue(null);
    mockTx.booking.create.mockResolvedValue({
      id: 'bkg-1',
      bookingRef: 'STY-123456',
      status: 'PENDING',
    });

    const result = await bookingsService.createBooking('usr-1', {
      hotelId: 'htl-1',
      roomId: 'rm-1',
      checkIn: '2026-12-20',
      checkOut: '2026-12-22',
      roomsCount: 2,
      guests: [{ fullName: 'Aarav Mehta', email: 'aarav@example.com' }],
    });

    expect(result.bookingRef).toBe('STY-123456');
    expect(mockTx.roomInventory.create).toHaveBeenCalledTimes(2);
  });

  it('prevents overbooking by throwing ConflictException', async () => {
    mockPrisma.room.findUniqueOrThrow.mockResolvedValue({ basePrice: 5000 });
    mockPrisma.roomInventory.findMany.mockResolvedValue([]);
    mockTx.room.findUnique.mockResolvedValue({
      id: 'rm-1',
      hotelId: 'htl-1',
      totalUnits: 2,
      basePrice: 5000,
      isActive: true,
    });
    mockTx.roomInventory.findUnique.mockResolvedValue({
      id: 'inv-1',
      availableUnits: 1,
      bookedUnits: 1,
    });

    await expect(
      bookingsService.createBooking('usr-1', {
        hotelId: 'htl-1',
        roomId: 'rm-1',
        checkIn: '2026-12-20',
        checkOut: '2026-12-21',
        roomsCount: 2,
        guests: [{ fullName: 'Aarav Mehta' }],
      }),
    ).rejects.toThrow(ConflictException);
  });
});
