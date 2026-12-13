import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  getNightDates(checkIn: Date, checkOut: Date): Date[] {
    const start = new Date(Date.UTC(checkIn.getUTCFullYear(), checkIn.getUTCMonth(), checkIn.getUTCDate()));
    const end = new Date(Date.UTC(checkOut.getUTCFullYear(), checkOut.getUTCMonth(), checkOut.getUTCDate()));

    if (end <= start) {
      throw new BadRequestException('Check-out date must be after check-in date');
    }

    const dates: Date[] = [];
    const cursor = new Date(start);
    while (cursor < end) {
      dates.push(new Date(cursor));
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    return dates;
  }

  async getAvailableUnits(roomId: string, checkIn: Date, checkOut: Date): Promise<number> {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      select: { totalUnits: true, isActive: true, deletedAt: true },
    });

    if (!room || !room.isActive || room.deletedAt) {
      return 0;
    }

    const nights = this.getNightDates(checkIn, checkOut);
    const records = await this.prisma.roomInventory.findMany({
      where: {
        roomId,
        date: { in: nights },
      },
      select: { date: true, availableUnits: true },
    });

    const byDate = new Map(records.map((r) => [r.date.toISOString().slice(0, 10), r.availableUnits]));
    let minAvailable = room.totalUnits;

    for (const night of nights) {
      const key = night.toISOString().slice(0, 10);
      const available = byDate.get(key) ?? room.totalUnits;
      if (available < minAvailable) {
        minAvailable = available;
      }
    }

    return Math.max(0, minAvailable);
  }
}
