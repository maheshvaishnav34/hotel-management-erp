import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PaymentStatus, RefundStatus } from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class RefundService {
  constructor(private readonly prisma: PrismaService) {}

  async createRefund(params: { paymentId: string; amount?: number; reason?: string }) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: params.paymentId },
      include: { refunds: true },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== PaymentStatus.PAID) {
      throw new BadRequestException('Only paid transactions can be refunded');
    }

    const alreadyRefunded = payment.refunds
      .filter((r) => r.status === RefundStatus.PROCESSED)
      .reduce((sum, r) => sum + Number(r.amount), 0);

    const maxRefundable = Number(payment.amount) - alreadyRefunded;
    const refundAmount = params.amount ?? maxRefundable;

    if (refundAmount <= 0 || refundAmount > maxRefundable) {
      throw new BadRequestException('Invalid refund amount');
    }

    return this.prisma.$transaction(async (tx) => {
      const refund = await tx.refund.create({
        data: {
          paymentId: payment.id,
          providerRefundId: `rfnd_test_${randomBytes(6).toString('hex')}`,
          amount: refundAmount,
          reason: params.reason,
          status: RefundStatus.PROCESSED,
        },
      });

      if (alreadyRefunded + refundAmount >= Number(payment.amount)) {
        await tx.payment.update({
          where: { id: payment.id },
          data: { status: PaymentStatus.REFUNDED },
        });
      }

      return refund;
    });
  }
}
