import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class InvoicesService {
  constructor(private readonly prisma: PrismaService) {}

  async generateBookingInvoicePdf(bookingId: string, requesterId: string, isAdmin = false) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        user: { select: { fullName: true, email: true } },
        hotel: { select: { name: true, address: true, city: true } },
        payments: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (!isAdmin && booking.userId !== requesterId) {
      throw new ForbiddenException('You cannot access this invoice');
    }

    const lines = [
      `StayEase Tax Invoice`,
      `Booking Ref: ${booking.bookingRef}`,
      `Customer: ${booking.user.fullName} (${booking.user.email})`,
      `Hotel: ${booking.hotel.name}, ${booking.hotel.address}, ${booking.hotel.city}`,
      `Subtotal: INR ${booking.subtotal}`,
      `Discount: INR ${booking.discountAmount}`,
      `Tax (GST): INR ${booking.taxAmount}`,
      `Total Paid: INR ${booking.totalAmount}`,
    ];

    const content = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n% ${lines.join(' | ')}\n%%EOF`;
    return {
      filename: `invoice-${booking.bookingRef}.pdf`,
      buffer: Buffer.from(content, 'utf-8'),
    };
  }
}
