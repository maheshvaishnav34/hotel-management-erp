import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { NotificationsProcessor } from './notifications.processor';
import { NotificationsService } from './notifications.service';
import { QUEUES } from './queues.constants';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: QUEUES.EMAIL },
      { name: QUEUES.OTP },
      { name: QUEUES.BOOKING_CONFIRMATION },
      { name: QUEUES.PAYMENT_NOTIFICATION },
      { name: QUEUES.CANCELLATION },
      { name: QUEUES.REFUND },
      { name: QUEUES.INVOICE_GENERATION },
      { name: QUEUES.REPORT_GENERATION },
    ),
  ],
  providers: [NotificationsService, NotificationsProcessor],
  exports: [NotificationsService],
})
export class NotificationsModule {}
