import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { BookingStatus, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { RazorpayService } from './razorpay.service';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly razorpayService: RazorpayService,
  ) {}

  async createOrder(userId: string, bookingId: string) {
    const booking = await this.prisma.booking.findFirst({
      where: { id: bookingId, userId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    // Idempotency: reuse existing pending payment order if present
    const existing = await this.prisma.payment.findFirst({
      where: { bookingId: booking.id, status: PaymentStatus.PENDING },
    });

    if (existing && existing.providerOrderId) {
      return {
        paymentId: existing.id,
        orderId: existing.providerOrderId,
        amount: Number(existing.amount),
        currency: existing.currency,
      };
    }

    const amountInPaise = Math.round(Number(booking.totalAmount) * 100);
    const order = await this.razorpayService.createOrder({
      amountInPaise,
      currency: 'INR',
      receipt: booking.bookingRef,
    });

    const payment = await this.prisma.payment.create({
      data: {
        bookingId: booking.id,
        provider: 'RAZORPAY',
        providerOrderId: order.id,
        amount: booking.totalAmount,
        currency: 'INR',
        status: PaymentStatus.PENDING,
      },
    });

    return {
      paymentId: payment.id,
      orderId: order.id,
      amount: Number(payment.amount),
      currency: payment.currency,
    };
  }

  async verifyPayment(params: {
    orderId: string;
    paymentId: string;
    signature: string;
  }) {
    const isValid = this.razorpayService.verifyPaymentSignature(params);
    if (!isValid) {
      throw new BadRequestException('Invalid payment signature');
    }

    const payment = await this.prisma.payment.findUnique({
      where: { providerOrderId: params.orderId },
    });

    if (!payment) {
      throw new NotFoundException('Payment order not found');
    }

    if (payment.status === PaymentStatus.PAID) {
      return { status: 'already_paid', paymentId: payment.id };
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          providerPaymentId: params.paymentId,
          status: PaymentStatus.PAID,
        },
      });

      await tx.booking.update({
        where: { id: payment.bookingId },
        data: { status: BookingStatus.CONFIRMED },
      });
    });

    return { status: 'paid', paymentId: payment.id };
  }

  async handleWebhook(rawBody: string, signature: string, payload: {
    event: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string } } };
  }) {
    if (!this.razorpayService.verifyWebhookSignature(rawBody, signature)) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const entity = payload.payload?.payment?.entity;
    const orderId = entity?.order_id;
    const providerPaymentId = entity?.id;

    if (!orderId) {
      return { ignored: true };
    }

    const payment = await this.prisma.payment.findUnique({
      where: { providerOrderId: orderId },
    });

    if (!payment) {
      return { ignored: true };
    }

    // Idempotent duplicate webhook handling
    if (payment.status === PaymentStatus.PAID && payload.event === 'payment.captured') {
      return { duplicate: true };
    }

    if (payload.event === 'payment.captured') {
      await this.prisma.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: { status: PaymentStatus.PAID, providerPaymentId },
        });
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: { status: BookingStatus.CONFIRMED },
        });
      });
    } else if (payload.event === 'payment.failed') {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.FAILED, providerPaymentId },
      });
    }

    return { processed: true };
  }

  async getHistory(userId: string) {
    return this.prisma.payment.findMany({
      where: { booking: { userId } },
      include: { booking: { select: { bookingRef: true } }, refunds: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
