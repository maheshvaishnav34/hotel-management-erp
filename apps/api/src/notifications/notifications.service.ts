import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import type { Queue } from 'bullmq';
import { PrismaService } from '../common/prisma/prisma.service';
import { DEFAULT_JOB_OPTIONS, QUEUES } from './queues.constants';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(QUEUES.EMAIL) private readonly emailQueue: Queue,
    @InjectQueue(QUEUES.OTP) private readonly otpQueue: Queue,
    @InjectQueue(QUEUES.BOOKING_CONFIRMATION) private readonly bookingQueue: Queue,
    @InjectQueue(QUEUES.PAYMENT_NOTIFICATION) private readonly paymentQueue: Queue,
    @InjectQueue(QUEUES.CANCELLATION) private readonly cancellationQueue: Queue,
    @InjectQueue(QUEUES.REFUND) private readonly refundQueue: Queue,
    @InjectQueue(QUEUES.INVOICE_GENERATION) private readonly invoiceQueue: Queue,
    @InjectQueue(QUEUES.REPORT_GENERATION) private readonly reportQueue: Queue,
  ) {}

  async sendOtpEmail(email: string, otp: string) {
    return this.otpQueue.add(
      'send-otp',
      { email, otp },
      { ...DEFAULT_JOB_OPTIONS, jobId: `otp:${email}:${otp}` },
    );
  }

  async sendBookingConfirmation(params: {
    userId: string;
    email: string;
    bookingRef: string;
    hotelName: string;
  }) {
    await this.prisma.notification.create({
      data: {
        userId: params.userId,
        type: NotificationType.BOOKING_CONFIRMED,
        title: 'Booking Confirmed',
        message: `Your stay at ${params.hotelName} (${params.bookingRef}) is confirmed.`,
      },
    });

    await this.invoiceQueue.add(
      'generate-invoice',
      { bookingRef: params.bookingRef },
      { ...DEFAULT_JOB_OPTIONS, jobId: `invoice:${params.bookingRef}` },
    );

    return this.bookingQueue.add(
      'booking-confirmed',
      params,
      { ...DEFAULT_JOB_OPTIONS, jobId: `booking-confirm:${params.bookingRef}` },
    );
  }

  async sendPaymentNotification(params: {
    userId: string;
    paymentId: string;
    status: 'PAID' | 'FAILED';
    amount: number;
  }) {
    if (params.status === 'PAID') {
      await this.prisma.notification.create({
        data: {
          userId: params.userId,
          type: NotificationType.PAYMENT_RECEIVED,
          title: 'Payment Received',
          message: `Payment of ₹${params.amount} was successful.`,
        },
      });
    }

    return this.paymentQueue.add(
      'payment-status',
      params,
      { ...DEFAULT_JOB_OPTIONS, jobId: `payment:${params.paymentId}:${params.status}` },
    );
  }

  async sendCancellationNotification(userId: string, bookingRef: string) {
    await this.prisma.notification.create({
      data: {
        userId,
        type: NotificationType.BOOKING_CANCELLED,
        title: 'Booking Cancelled',
        message: `Booking ${bookingRef} has been cancelled.`,
      },
    });

    return this.cancellationQueue.add(
      'booking-cancelled',
      { userId, bookingRef },
      { ...DEFAULT_JOB_OPTIONS, jobId: `cancel:${bookingRef}` },
    );
  }

  async sendRefundUpdate(userId: string, refundId: string, amount: number) {
    await this.prisma.notification.create({
      data: {
        userId,
        type: NotificationType.REFUND_PROCESSED,
        title: 'Refund Processed',
        message: `Refund of ₹${amount} has been initiated.`,
      },
    });

    return this.refundQueue.add(
      'refund-processed',
      { userId, refundId, amount },
      { ...DEFAULT_JOB_OPTIONS, jobId: `refund:${refundId}` },
    );
  }

  async enqueueReportGeneration(requestedBy: string, reportType: string) {
    this.logger.log(`Enqueuing ${reportType} report for ${requestedBy}`);
    return this.reportQueue.add(
      'generate-report',
      { requestedBy, reportType },
      DEFAULT_JOB_OPTIONS,
    );
  }

  async sendGenericEmail(to: string, subject: string, body: string) {
    return this.emailQueue.add('send-email', { to, subject, body }, DEFAULT_JOB_OPTIONS);
  }
}
