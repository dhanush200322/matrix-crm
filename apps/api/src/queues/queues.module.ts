import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { DEFAULT_BULLMQ_JOB_OPTIONS, QUEUE_NAMES } from '@matrix-crm/types';
import { env } from '../config/env';
import { buildBullMqConnectionOptions } from './redis-connection';
import { QueueSubmissionService } from './queue-submission.service';

@Module({
  imports: [
    BullModule.forRoot({
      connection: buildBullMqConnectionOptions(env.REDIS_URL),
      defaultJobOptions: {
        ...DEFAULT_BULLMQ_JOB_OPTIONS,
      },
    }),
    BullModule.registerQueue(
      { name: QUEUE_NAMES.AI_PROCESSING },
      { name: QUEUE_NAMES.DOCUMENT_PROCESSING },
      { name: QUEUE_NAMES.EMAIL_DELIVERY },
      { name: QUEUE_NAMES.SCHEDULED_TASKS },
    ),
  ],
  providers: [QueueSubmissionService],
  exports: [BullModule, QueueSubmissionService],
})
export class QueuesModule {}
