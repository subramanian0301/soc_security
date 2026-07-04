import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { PrismaService } from '@app/database';
import { RedisService } from '@app/redis';
import { RabbitMQService } from '@app/rabbitmq';

describe('HealthController', () => {
  let controller: HealthController;
  let prisma: PrismaService;
  let redis: RedisService;
  let rabbitmq: RabbitMQService;

  const mockPrisma = {
    $queryRaw: jest.fn().mockResolvedValue([{ '1': 1 }]),
  };

  const mockRedis = {
    ping: jest.fn().mockResolvedValue(true),
  };

  const mockRabbitMQ = {
    isHealthy: jest.fn().mockResolvedValue(true),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: PrismaService, useValue: mockPrisma },
        { provide: RedisService, useValue: mockRedis },
        { provide: RabbitMQService, useValue: mockRabbitMQ },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    prisma = module.get<PrismaService>(PrismaService);
    redis = module.get<RedisService>(RedisService);
    rabbitmq = module.get<RabbitMQService>(RabbitMQService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('check', () => {
    it('should return healthy status when all services are healthy', async () => {
      // Mock FastAPI health endpoint using global fetch mock if needed, or allow timeout fallback
      const globalFetchMock = jest.spyOn(global, 'fetch').mockImplementation(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ status: 'healthy' }),
        } as any),
      );

      const result = await controller.check();
      expect(result.status).toBe('healthy');
      expect(result.services.database.status).toBe('healthy');
      expect(result.services.redis.status).toBe('healthy');
      expect(result.services.rabbitmq.status).toBe('healthy');

      globalFetchMock.mockRestore();
    });
  });

  describe('liveness', () => {
    it('should return alive', () => {
      const result = controller.liveness();
      expect(result.status).toBe('alive');
    });
  });

  describe('readiness', () => {
    it('should return ready when db is connected', async () => {
      const result = await controller.readiness();
      expect(result.status).toBe('ready');
    });
  });
});
