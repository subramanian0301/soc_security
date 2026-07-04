import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { RabbitMQService } from '@app/rabbitmq';
import { PaginationMeta } from '@app/common/dto';
import { RABBITMQ_QUEUES } from '@app/common/constants';

@Injectable()
export class SiemService {
  private readonly logger = new Logger(SiemService.name);
  constructor(private readonly prisma: PrismaService, private readonly rabbitmq: RabbitMQService) {}

  async ingestLogs(logs: any[]) {
    const created = await this.prisma.securityLog.createMany({ data: logs });
    // Forward large batches to FastAPI for analysis
    if (logs.length > 100) {
      await this.rabbitmq.publish(RABBITMQ_QUEUES.AI_LOG_ANALYSIS, { logCount: logs.length, sampleLogs: logs.slice(0, 10) });
    }
    return { ingested: created.count };
  }

  async searchLogs(query: { search?: string; source?: string; severity?: string; eventType?: string; startDate?: string; endDate?: string; page?: number; limit?: number }) {
    const where: any = {};
    if (query.search) { where.OR = [{ message: { contains: query.search } }, { sourceIp: { contains: query.search } }, { destIp: { contains: query.search } }]; }
    if (query.source) where.source = query.source;
    if (query.severity) where.severity = query.severity;
    if (query.eventType) where.eventType = query.eventType;
    if (query.startDate) where.timestamp = { ...where.timestamp, gte: new Date(query.startDate) };
    if (query.endDate) where.timestamp = { ...where.timestamp, lte: new Date(query.endDate) };

    const page = query.page || 1;
    const limit = Math.min(query.limit || 50, 200);
    const [data, total] = await Promise.all([
      this.prisma.securityLog.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { timestamp: 'desc' } }),
      this.prisma.securityLog.count({ where }),
    ]);
    return { data, meta: new PaginationMeta(total, page, limit) };
  }

  async getLogStats() {
    const [total, bySource, bySeverity, byEventType] = await Promise.all([
      this.prisma.securityLog.count(),
      this.prisma.securityLog.groupBy({ by: ['source'], _count: true, orderBy: { _count: { source: 'desc' } }, take: 10 }),
      this.prisma.securityLog.groupBy({ by: ['severity'], _count: true }),
      this.prisma.securityLog.groupBy({ by: ['eventType'], _count: true, orderBy: { _count: { eventType: 'desc' } }, take: 10 }),
    ]);
    return { total, bySource: Object.fromEntries(bySource.map(s => [s.source, s._count])), bySeverity: Object.fromEntries(bySeverity.map(s => [s.severity, s._count])), byEventType: Object.fromEntries(byEventType.map(s => [s.eventType, s._count])) };
  }

  async getSavedQueries(userId: string) { return this.prisma.savedQuery.findMany({ where: { OR: [{ userId }, { isPublic: true }] } }); }
  async saveQuery(data: any) { return this.prisma.savedQuery.create({ data }); }

  async getAlertRules() { return this.prisma.logAlertRule.findMany(); }
  async createAlertRule(data: any) { return this.prisma.logAlertRule.create({ data }); }
  async updateAlertRule(id: string, data: any) { return this.prisma.logAlertRule.update({ where: { id }, data }); }
}
