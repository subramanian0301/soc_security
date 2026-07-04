import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as helmet from 'helmet';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from '@app/common/filters';
import { LoggingInterceptor, RequestIdInterceptor, TransformInterceptor } from '@app/common/interceptors';
import { Reflector } from '@nestjs/core';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);
  const port = configService.get('PORT', 3000);
  const apiPrefix = configService.get('API_PREFIX', 'api/v1');

  // ─── Global Prefix ────────────────────────────────────
  app.setGlobalPrefix(apiPrefix);

  // ─── Security ──────────────────────────────────────────
  app.use(helmet.default());
  app.enableCors({
    origin: configService.get('FRONTEND_URL', 'http://localhost:3000'),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Request-ID',
      'X-Requested-With',
    ],
  });

  // ─── Global Pipes ─────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // ─── Global Filters ───────────────────────────────────
  app.useGlobalFilters(new GlobalExceptionFilter());

  // ─── Global Interceptors ──────────────────────────────
  const reflector = app.get(Reflector);
  app.useGlobalInterceptors(
    new RequestIdInterceptor(),
    new LoggingInterceptor(),
    new TransformInterceptor(reflector),
  );

  // ─── Swagger Documentation ────────────────────────────
  const swaggerConfig = new DocumentBuilder()
    .setTitle('SOC Platform API')
    .setDescription(
      'Enterprise Security Operations Center Automation Platform API Documentation',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Users', 'User management endpoints')
    .addTag('Dashboard', 'Dashboard data endpoints')
    .addTag('Assets', 'Asset management endpoints')
    .addTag('Alerts', 'Alert management endpoints')
    .addTag('Incidents', 'Incident management endpoints')
    .addTag('Cases', 'Case management endpoints')
    .addTag('Threat Intelligence', 'Threat intelligence endpoints')
    .addTag('Compliance', 'Compliance management endpoints')
    .addTag('Reports', 'Report generation endpoints')
    .addTag('Notifications', 'Notification endpoints')
    .addTag('SIEM', 'SIEM log management endpoints')
    .addTag('SOAR', 'SOAR automation endpoints')
    .addTag('Health', 'Health check endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      filter: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  // ─── Start Server ─────────────────────────────────────
  await app.listen(port);
  logger.log(`🚀 SOC Platform API running on http://localhost:${port}`);
  logger.log(`📚 Swagger docs: http://localhost:${port}/docs`);
  logger.log(`🔧 Environment: ${configService.get('NODE_ENV', 'development')}`);
}

bootstrap();
