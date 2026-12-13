import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { QUEUES } from './queues.constants';

@Processor(QUEUES.EMAIL)
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  async process(job: Job<{ to: string; subject: string }>): Promise<{ sent: boolean }> {
    this.logger.log(`Processing email job ${job.id} to ${job.data.to}`);
    return { sent: true };
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job | undefined, error: Error): void {
    this.logger.error(`Job ${job?.id ?? 'unknown'} failed: ${error.message}`);
  }
}
