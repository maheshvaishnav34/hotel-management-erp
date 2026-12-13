import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentStatus } from '@prisma/client';
import { createHmac } from 'crypto';
import { PaymentsService } from './payments.service';
import { RazorpayService } from './razorpay.service';
import type { PrismaService } from '../common/prisma/prisma.service';

describe('PaymentsService', () => {
  const mockTx = {
    payment: { update: jest.fn() },
    booking: { update: jest.fn() },
  };
  const mockPrisma = {
    booking: { findFirst: jest.fn() },
    payment: { findFirst: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    $transaction: jest.fn((cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)),
  };

  const mockConfig = {
    get: jest.fn((key: string, def: string) =>
      key === 'RAZORPAY_KEY_SECRET' ? 'test_secret' : key === 'RAZORPAY_WEBHOOK_SECRET' ? 'test_webhook_secret' : def,
    ),
  };

  const razorpayService = new RazorpayService(mockConfig as unknown as ConfigService);
  const paymentsService = new PaymentsService(
    mockPrisma as unknown as PrismaService,
    razorpayService,
  );

  beforeEach(() => jest.clearAllMocks());

  it('verifies valid payment signature and confirms booking', async () => {
    const orderId = 'order_123';
    const paymentId = 'pay_456';
    const signature = createHmac('sha256', 'test_secret')
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    mockPrisma.payment.findUnique.mockResolvedValue({
      id: 'pmt-1',
      bookingId: 'bkg-1',
      status: PaymentStatus.PENDING,
    });

    const result = await paymentsService.verifyPayment({ orderId, paymentId, signature });
    expect(result.status).toBe('paid');
    expect(mockTx.booking.update).toHaveBeenCalled();
  });

  it('rejects invalid payment signature', async () => {
    await expect(
      paymentsService.verifyPayment({
        orderId: 'order_123',
        paymentId: 'pay_456',
        signature: 'invalid_sig',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('handles duplicate webhook delivery idempotently', async () => {
    const payload = {
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_456', order_id: 'order_123' } } },
    };
    const rawBody = JSON.stringify(payload);
    const signature = createHmac('sha256', 'test_webhook_secret').update(rawBody).digest('hex');

    mockPrisma.payment.findUnique.mockResolvedValue({
      id: 'pmt-1',
      bookingId: 'bkg-1',
      status: PaymentStatus.PAID,
    });

    const result = await paymentsService.handleWebhook(rawBody, signature, payload);
    expect(result).toEqual({ duplicate: true });
    expect(mockTx.payment.update).not.toHaveBeenCalled();
  });

  it('rejects webhook with invalid signature', async () => {
    await expect(
      paymentsService.handleWebhook('{}', 'bad_sig', { event: 'payment.captured' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
