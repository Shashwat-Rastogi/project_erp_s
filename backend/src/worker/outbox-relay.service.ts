import { Logger } from '@nestjs/common';
import { OutboxStatus, Prisma } from '@prisma/client';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';

export const ERP_EVENTS_QUEUE = 'erp-events';

export class OutboxRelayService {
  private readonly logger = new Logger(OutboxRelayService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: Pick<Queue, 'add'>,
  ) {}

  async relayPendingEvents(batchSize = 25): Promise<number> {
    return this.prisma.$transaction(async (tx) => {
      // Lock claimed PENDING rows so concurrent relay instances skip them.
      const pending = await tx.$queryRaw<
        Array<{
          id: string;
          eventType: string;
          payload: Prisma.JsonValue;
          attempts: number;
        }>
      >`
        SELECT "id", "eventType", "payload", "attempts"
        FROM "OutboxEvent"
        WHERE "status" = 'PENDING'::"OutboxStatus"
        ORDER BY "createdAt" ASC
        LIMIT ${batchSize}
        FOR UPDATE SKIP LOCKED
      `;

      let dispatched = 0;

      for (const event of pending) {
        try {
          await this.queue.add(
            event.eventType,
            {
              outboxId: event.id,
              eventType: event.eventType,
              payload: event.payload,
            },
            {
              jobId: event.id,
              attempts: 3,
              backoff: { type: 'exponential', delay: 2000 },
              removeOnComplete: 1000,
              removeOnFail: 5000,
            },
          );

          await tx.outboxEvent.update({
            where: { id: event.id },
            data: { status: OutboxStatus.DISPATCHED },
          });
          dispatched += 1;
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          const nextAttempts = event.attempts + 1;
          await tx.outboxEvent.update({
            where: { id: event.id },
            data: {
              attempts: nextAttempts,
              lastError: message,
              status:
                nextAttempts >= 5 ? OutboxStatus.FAILED : OutboxStatus.PENDING,
            },
          });
          this.logger.warn(
            `Failed to relay OutboxEvent ${event.id}: ${message}`,
          );
        }
      }

      return dispatched;
    });
  }
}
