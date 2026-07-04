import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '@app/database';
import { RedisService } from '@app/redis';
import { RabbitMQService } from '@app/rabbitmq';
import { Public } from '@app/common/decorators';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly rabbitmq: RabbitMQService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Health check - all services' })
  async check() {
    const checks: Record<string, { status: string; latency?: number }> = {};

    // ─── Database Check ──────────────────────────────────
    const dbStart = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.database = { status: 'healthy', latency: Date.now() - dbStart };
    } catch {
      checks.database = { status: 'unhealthy', latency: Date.now() - dbStart };
    }

    // ─── Redis Check ─────────────────────────────────────
    const redisStart = Date.now();
    try {
      const ping = await this.redis.ping();
      checks.redis = {
        status: ping ? 'healthy' : 'unhealthy',
        latency: Date.now() - redisStart,
      };
    } catch {
      checks.redis = { status: 'unhealthy', latency: Date.now() - redisStart };
    }

    // ─── RabbitMQ Check ──────────────────────────────────
    try {
      const healthy = await this.rabbitmq.isHealthy();
      checks.rabbitmq = { status: healthy ? 'healthy' : 'unhealthy' };
    } catch {
      checks.rabbitmq = { status: 'unhealthy' };
    }

    // ─── FastAPI Check ───────────────────────────────────
    try {
      const fastApiUrl = process.env.FASTAPI_URL || 'http://localhost:8000';
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const response = await fetch(`${fastApiUrl}/health`, {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      checks.fastapi = {
        status: response.ok ? 'healthy' : 'unhealthy',
      };
    } catch {
      checks.fastapi = { status: 'unhealthy' };
    }

    const allHealthy = Object.values(checks).every(
      (c) => c.status === 'healthy',
    );

    return {
      status: allHealthy ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      services: checks,
      uptime: process.uptime(),
    };
  }

  @Get('liveness')
  @Public()
  @ApiOperation({ summary: 'Liveness probe' })
  liveness() {
    return { status: 'alive', timestamp: new Date().toISOString() };
  }

  @Get('readiness')
  @Public()
  @ApiOperation({ summary: 'Readiness probe' })
  async readiness() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ready', timestamp: new Date().toISOString() };
    } catch {
      return { status: 'not_ready', timestamp: new Date().toISOString() };
    }
  }
}
