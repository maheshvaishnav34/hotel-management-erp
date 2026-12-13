import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { InventoryService } from '../inventory/inventory.service';

export interface PriceBreakdown {
  nights: number;
  rooms: number;
  baseTotal: number;
  taxAmount: number;
  totalAmount: number;
}

@Injectable()
export class PricingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService,
  ) {}

  async calculateRoomPrice(params: {
    roomId: string;
    checkIn: Date;
    checkOut: Date;
    roomsCount: number;
    ratePlanId?: string;
  }): Promise<PriceBreakdown> {
    const room = await this.prisma.room.findUniqueOrThrow({
      where: { id: params.roomId },
      select: { basePrice: true },
    });

    const nights = this.inventoryService.getNightDates(params.checkIn, params.checkOut);
    const overrides = await this.prisma.roomInventory.findMany({
      where: {
        roomId: params.roomId,
        date: { in: nights },
      },
      select: { date: true, priceOverride: true },
    });

    let rateModifier = 1;
    if (params.ratePlanId) {
      const plan = await this.prisma.ratePlan.findUnique({
        where: { id: params.ratePlanId },
        select: { priceModifier: true },
      });
      if (plan) {
        rateModifier = Number(plan.priceModifier);
      }
    }

    const overrideMap = new Map(
      overrides.map((o) => [o.date.toISOString().slice(0, 10), o.priceOverride]),
    );

    let nightlySum = 0;
    for (const night of nights) {
      const key = night.toISOString().slice(0, 10);
      const override = overrideMap.get(key);
      const nightPrice = override ? Number(override) : Number(room.basePrice);
      nightlySum += nightPrice * rateModifier;
    }

    const baseTotal = Math.round(nightlySum * params.roomsCount * 100) / 100;
    const taxAmount = Math.round(baseTotal * 0.12 * 100) / 100;
    const totalAmount = Math.round((baseTotal + taxAmount) * 100) / 100;

    return {
      nights: nights.length,
      rooms: params.roomsCount,
      baseTotal,
      taxAmount,
      totalAmount,
    };
  }
}
