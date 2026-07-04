import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';

// ─── Library Modules ─────────────────────────────────────
import { DatabaseModule } from '@app/database';
import { RedisModule } from '@app/redis';
import { RabbitMQModule } from '@app/rabbitmq';
import { QueueModule } from '@app/queue';

// ─── Feature Modules ─────────────────────────────────────
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AssetsModule } from './modules/assets/assets.module';
import { AlertsModule } from './modules/alerts/alerts.module';
import { IncidentsModule } from './modules/incidents/incidents.module';
import { CasesModule } from './modules/cases/cases.module';
import { ThreatIntelModule } from './modules/threat-intel/threat-intel.module';
import { ComplianceModule } from './modules/compliance/compliance.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ReportsModule } from './modules/reports/reports.module';
import { SiemModule } from './modules/siem/siem.module';
import { SoarModule } from './modules/soar/soar.module';
import { WebsocketModule } from './modules/websocket/websocket.module';
import { VulnerabilitiesModule } from './modules/vulnerabilities/vulnerabilities.module';
import { ThreatHuntingModule } from './modules/threat-hunting/threat-hunting.module';
import { AuditModule } from './modules/audit/audit.module';

@Module({
  imports: [
    // ─── Configuration ───────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // ─── Rate Limiting ───────────────────────────────────
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 10,
      },
      {
        name: 'medium',
        ttl: 10000,
        limit: 50,
      },
      {
        name: 'long',
        ttl: 60000,
        limit: 100,
      },
    ]),

    // ─── Scheduling ──────────────────────────────────────
    ScheduleModule.forRoot(),

    // ─── Infrastructure ──────────────────────────────────
    DatabaseModule,
    RedisModule,
    RabbitMQModule,
    QueueModule,

    // ─── Feature Modules ─────────────────────────────────
    HealthModule,
    AuthModule,
    UsersModule,
    DashboardModule,
    AssetsModule,
    AlertsModule,
    IncidentsModule,
    CasesModule,
    ThreatIntelModule,
    ComplianceModule,
    NotificationsModule,
    ReportsModule,
    SiemModule,
    SoarModule,
    WebsocketModule,
    VulnerabilitiesModule,
    ThreatHuntingModule,
    AuditModule,
  ],
  providers: [
    // Global throttler guard
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
