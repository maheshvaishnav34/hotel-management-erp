import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { RazorpayService } from './razorpay.service';
import { RefundService } from './refund.service';
import { WebhookController } from './webhook.controller';

@Module({
  controllers: [PaymentsController, WebhookController],
  providers: [PaymentsService, RazorpayService, RefundService],
  exports: [PaymentsService, RefundService],
})
export class PaymentsModule {}
