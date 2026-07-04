import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, Worker, Job, QueueEvents } from 'bullmq';

interface QueueConfig {
  name: string;
  processor: (job: Job) => Promise<any>;
  concurrency?: number;
}

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);
  private readonly queues = new Map<string, Queue>();
  private readonly workers = new Map<string, Worker>();
  private readonly connection: { host: string; port: number; password?: string };

  constructor(private configService: ConfigService) {
    this.connection = {
      host: this.configService.get('REDIS_HOST', 'localhost'),
      port: this.configService.get('REDIS_PORT', 6379),
      password: this.configService.get('REDIS_PASSWORD', '') || undefined,
    };
  }

  // ─── Create Queue ──────────────────────────────────────
  createQueue(name: string): Queue {
    if (this.queues.has(name)) {
      return this.queues.get(name)!;
    }

    const queue = new Queue(name, {
      connection: this.connection,
      defaultJobOptions: {
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 50 },
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
    });

    this.queues.set(name, queue);
    this.logger.log(`Created queue: ${name}`);
    return queue;
  }

  // ─── Register Worker ───────────────────────────────────
  registerWorker(config: QueueConfig): Worker {
    const worker = new Worker(
      config.name,
      async (job: Job) => {
        this.logger.debug(
          `Processing job ${job.id} from queue ${config.name}`,
        );
        return config.processor(job);
      },
      {
        connection: this.connection,
        concurrency: config.concurrency || 5,
      },
    );

    worker.on('completed', (job: Job) => {
      this.logger.debug(
        `Job ${job.id} completed in queue ${config.name}`,
      );
    });

    worker.on('failed', (job: Job | undefined, error: Error) => {
      this.logger.error(
        `Job ${job?.id} failed in queue ${config.name}: ${error.message}`,
      );
    });

    this.workers.set(config.name, worker);
    this.logger.log(
      `Registered worker for queue: ${config.name} (concurrency: ${config.concurrency || 5})`,
    );
    return worker;
  }

  // ─── Add Job ───────────────────────────────────────────
  async addJob(
    queueName: string,
    data: any,
    options?: {
      delay?: number;
      priority?: number;
      repeat?: { cron: string };
      jobId?: string;
    },
  ): Promise<Job> {
    let queue = this.queues.get(queueName);
    if (!queue) {
      queue = this.createQueue(queueName);
    }

    const job = await queue.add(queueName, data, {
      delay: options?.delay,
      priority: options?.priority,
      repeat: options?.repeat as any,
      jobId: options?.jobId,
    });

    this.logger.debug(`Added job ${job.id} to queue: ${queueName}`);
    return job;
  }

  // ─── Get Queue Stats ──────────────────────────────────
  async getQueueStats(
    queueName: string,
  ): Promise<{ waiting: number; active: number; completed: number; failed: number }> {
    const queue = this.queues.get(queueName);
    if (!queue) {
      return { waiting: 0, active: 0, completed: 0, failed: 0 };
    }

    const [waiting, active, completed, failed] = await Promise.all([
      queue.getWaitingCount(),
      queue.getActiveCount(),
      queue.getCompletedCount(),
      queue.getFailedCount(),
    ]);

    return { waiting, active, completed, failed };
  }

  // ─── Cleanup ───────────────────────────────────────────
  async onModuleDestroy(): Promise<void> {
    for (const [name, worker] of this.workers) {
      await worker.close();
      this.logger.log(`Closed worker: ${name}`);
    }
    for (const [name, queue] of this.queues) {
      await queue.close();
      this.logger.log(`Closed queue: ${name}`);
    }
  }
}
