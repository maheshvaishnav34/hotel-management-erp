import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomBytes } from 'crypto';

@Injectable()
export class RazorpayService {
  constructor(private readonly configService: ConfigService) {}

  async createOrder(params: { amountInPaise: number; currency: string; receipt: string }) {
    // Sandbox/test-mode order creation; replace with official Razorpay SDK HTTP call in production
    return {
      id: `order_test_${randomBytes(6).toString('hex')}`,
      amount: params.amountInPaise,
      currency: params.currency,
      receipt: params.receipt,
      status: 'created',
    };
  }

  verifyPaymentSignature(params: {
    orderId: string;
    paymentId: string;
    signature: string;
  }): boolean {
    const secret = this.configService.get<string>('RAZORPAY_KEY_SECRET', 'test_secret');
    const expected = createHmac('sha256', secret)
      .update(`${params.orderId}|${params.paymentId}`)
      .digest('hex');
    return expected === params.signature;
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    const webhookSecret = this.configService.get<string>(
      'RAZORPAY_WEBHOOK_SECRET',
      'test_webhook_secret',
    );
    const expected = createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
    return expected === signature;
  }
}
