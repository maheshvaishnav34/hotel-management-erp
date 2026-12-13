export const QUEUES = {
  EMAIL: 'email-queue',
  OTP: 'otp-queue',
  BOOKING_CONFIRMATION: 'booking-confirmation-queue',
  PAYMENT_NOTIFICATION: 'payment-notification-queue',
  CANCELLATION: 'cancellation-queue',
  REFUND: 'refund-queue',
  INVOICE_GENERATION: 'invoice-generation-queue',
  REPORT_GENERATION: 'report-generation-queue',
} as const;

export const DEFAULT_JOB_OPTIONS = {
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 2000,
  },
  removeOnComplete: true,
};
