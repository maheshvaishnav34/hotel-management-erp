import type { Queue } from 'bullmq';
import type { PrismaService } from '../common/prisma/prisma.service';
import { NotificationsService } from './notifications.service';

jest.mock('@nestjs/bullmq', () => ({
  InjectQueue: () => () => undefined,
}));

describe('NotificationsService', () => {
  const mockQueue = { add: jest.fn().mockResolvedValue({ id: 'job-1' }) };
  const mockPrisma = {
    notification: { create: jest.fn().mockResolvedValue({ id: 'notif-1' }) },
  };

  const service = new NotificationsService(
    mockPrisma as unknown as PrismaService,
    mockQueue as unknown as Queue,
    mockQueue as unknown as Queue,
    mockQueue as unknown as Queue,
    mockQueue as unknown as Queue,
    mockQueue as unknown as Queue,
    mockQueue as unknown as Queue,
    mockQueue as unknown as Queue,
    mockQueue as unknown as Queue,
  );

  beforeEach(() => jest.clearAllMocks());

  it('enqueues OTP email with exponential backoff and deduplicated jobId', async () => {
    await service.sendOtpEmail('guest@example.com', '123456');

    expect(mockQueue.add).toHaveBeenCalledWith(
      'send-otp',
      { email: 'guest@example.com', otp: '123456' },
      expect.objectContaining({
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        jobId: 'otp:guest@example.com:123456',
      }),
    );
  });

  it('creates in-app notification and enqueues booking confirmation + invoice jobs', async () => {
    await service.sendBookingConfirmation({
      userId: 'usr-1',
      email: 'guest@example.com',
      bookingRef: 'STY-999',
      hotelName: 'The Grand Azure',
    });

    expect(mockPrisma.notification.create).toHaveBeenCalledTimes(1);
    expect(mockQueue.add).toHaveBeenCalledTimes(2);
  });
});
