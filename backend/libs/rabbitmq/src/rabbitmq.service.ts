import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqplib from 'amqplib';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQService.name);
  private connection: any = null;
  private channel: any = null;
  private readonly maxRetries = 5;
  private retryCount = 0;

  constructor(private configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    await this.connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.disconnect();
  }

  private async connect(): Promise<void> {
    try {
      const url = this.configService.get(
        'RABBITMQ_URL',
        'amqp://soc_user:soc_password@localhost:5672',
      );
      this.connection = await amqplib.connect(url);
      this.channel = await this.connection.createChannel();

      this.connection.on('error', (err: Error) => {
        this.logger.error(`RabbitMQ connection error: ${err.message}`);
      });

      this.connection.on('close', () => {
        this.logger.warn('RabbitMQ connection closed. Reconnecting...');
        this.reconnect();
      });

      this.retryCount = 0;
      this.logger.log('Connected to RabbitMQ');
    } catch (error: any) {
      this.logger.error(`Failed to connect to RabbitMQ: ${error.message}`);
      await this.reconnect();
    }
  }

  private async reconnect(): Promise<void> {
    if (this.retryCount >= this.maxRetries) {
      this.logger.error(
        `Max RabbitMQ reconnection attempts (${this.maxRetries}) reached`,
      );
      return;
    }

    this.retryCount++;
    const delay = Math.min(1000 * Math.pow(2, this.retryCount), 30000);
    this.logger.log(
      `Reconnecting to RabbitMQ in ${delay}ms (attempt ${this.retryCount})`,
    );

    await new Promise((resolve) => setTimeout(resolve, delay));
    await this.connect();
  }

  private async disconnect(): Promise<void> {
    try {
      if (this.channel) await this.channel.close();
      if (this.connection) await this.connection.close();
      this.logger.log('Disconnected from RabbitMQ');
    } catch (error: any) {
      this.logger.error(`Error disconnecting from RabbitMQ: ${error.message}`);
    }
  }

  // ─── Publish Message ───────────────────────────────────
  async publish(queue: string, message: any): Promise<boolean> {
    try {
      if (!this.channel) {
        this.logger.error('RabbitMQ channel not available');
        return false;
      }

      await this.channel.assertQueue(queue, { durable: true });
      const sent = this.channel.sendToQueue(
        queue,
        Buffer.from(JSON.stringify(message)),
        {
          persistent: true,
          timestamp: Date.now(),
          contentType: 'application/json',
        },
      );

      this.logger.debug(`Published message to queue: ${queue}`);
      return sent;
    } catch (error: any) {
      this.logger.error(`Failed to publish to ${queue}: ${error.message}`);
      return false;
    }
  }

  // ─── Consume Messages ──────────────────────────────────
  async consume(
    queue: string,
    callback: (message: any) => Promise<void>,
  ): Promise<void> {
    try {
      if (!this.channel) {
        this.logger.error('RabbitMQ channel not available');
        return;
      }

      await this.channel.assertQueue(queue, { durable: true });
      await this.channel.prefetch(1);

      await this.channel.consume(queue, async (msg: any) => {
        if (!msg) return;

        try {
          const content = JSON.parse(msg.content.toString());
          await callback(content);
          this.channel?.ack(msg);
        } catch (error: any) {
          this.logger.error(
            `Error processing message from ${queue}: ${error.message}`,
          );
          // Reject and requeue on failure
          this.channel?.nack(msg, false, true);
        }
      });

      this.logger.log(`Consuming messages from queue: ${queue}`);
    } catch (error: any) {
      this.logger.error(`Failed to consume from ${queue}: ${error.message}`);
    }
  }

  // ─── Health Check ──────────────────────────────────────
  async isHealthy(): Promise<boolean> {
    return this.connection !== null && this.channel !== null;
  }
}
