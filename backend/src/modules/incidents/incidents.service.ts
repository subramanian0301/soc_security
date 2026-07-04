import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { RedisService } from '@app/redis';
import { RabbitMQService } from '@app/rabbitmq';
import { FilterDto, PaginationMeta } from '@app/common/dto';
import { buildOrderBy } from '@app/common/utils';
import { RABBITMQ_QUEUES } from '@app/common/constants';

@Injectable()
export class IncidentsService {
  private readonly logger = new Logger(IncidentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly rabbitmq: RabbitMQService,
  ) {}

  async findAll(query: FilterDto) {
    const where: any = { deletedAt: null };
    if (query.status) where.status = query.status;
    if (query.severity) where.severity = query.severity;
    if (query.assigneeId) where.assigneeId = query.assigneeId;
    if (query.search) {
      where.OR = [{ title: { contains: query.search } }, { description: { contains: query.search } }];
    }

    const [data, total] = await Promise.all([
      this.prisma.incident.findMany({
        where, skip: query.skip, take: query.limit,
        orderBy: buildOrderBy(query.sortBy, query.sortOrder),
        include: {
          assignee: { select: { id: true, firstName: true, lastName: true, avatar: true } },
          _count: { select: { alerts: true, incidentAssets: true, evidence: true, analystNotes: true } },
        },
      }),
      this.prisma.incident.count({ where }),
    ]);

    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async findOne(id: string) {
    const incident = await this.prisma.incident.findFirst({
      where: { id, deletedAt: null },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        creator: { select: { id: true, firstName: true, lastName: true } },
        alerts: { select: { id: true, title: true, severity: true, status: true }, where: { deletedAt: null } },
        incidentAssets: { include: { asset: { select: { id: true, name: true, type: true, ipAddress: true } } } },
        incidentTimeline: { orderBy: { createdAt: 'desc' } },
        evidence: { orderBy: { createdAt: 'desc' } },
        attachments: { orderBy: { createdAt: 'desc' } },
        analystNotes: {
          include: { user: { select: { id: true, firstName: true, lastName: true } } },
          orderBy: { createdAt: 'desc' },
        },
        incidentTechniques: { include: { technique: { include: { tactic: true } } } },
      },
    });
    if (!incident) throw new NotFoundException('Incident not found');
    return incident;
  }

  async create(data: any, userId?: string) {
    const incident = await this.prisma.incident.create({
      data: { ...data, creatorId: userId },
    });

    await this.prisma.incidentTimeline.create({
      data: { incidentId: incident.id, action: 'created', details: 'Incident created', userId },
    });

    // Request AI summary
    await this.rabbitmq.publish(RABBITMQ_QUEUES.AI_INCIDENT_SUMMARY, {
      incidentId: incident.id, title: incident.title, description: incident.description,
    });

    await this.redis.invalidatePattern('dashboard:*');
    return incident;
  }

  async update(id: string, data: any, userId?: string) {
    const existing = await this.findOne(id);

    // Track status transitions
    if (data.status && data.status !== existing.status) {
      const statusTimestamps: Record<string, any> = {};
      if (data.status === 'contained') statusTimestamps.containedAt = new Date();
      if (data.status === 'resolved') statusTimestamps.resolvedAt = new Date();
      if (data.status === 'closed') statusTimestamps.closedAt = new Date();

      Object.assign(data, statusTimestamps);

      await this.prisma.incidentTimeline.create({
        data: {
          incidentId: id, action: 'status_change',
          details: `Status changed from ${existing.status} to ${data.status}`, userId,
        },
      });
    }

    const incident = await this.prisma.incident.update({ where: { id }, data });
    await this.redis.invalidatePattern('dashboard:*');
    return incident;
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.incident.update({ where: { id }, data: { deletedAt: new Date() } });
    await this.redis.invalidatePattern('dashboard:*');
    return { message: 'Incident deleted successfully' };
  }

  async addEvidence(id: string, data: any) {
    await this.findOne(id);
    return this.prisma.evidence.create({ data: { ...data, incidentId: id } });
  }

  async addNote(id: string, content: string, userId: string) {
    await this.findOne(id);
    return this.prisma.analystNote.create({
      data: { incidentId: id, userId, content },
      include: { user: { select: { id: true, firstName: true, lastName: true } } },
    });
  }

  async linkAlert(incidentId: string, alertId: string) {
    await this.prisma.alert.update({ where: { id: alertId }, data: { incidentId } });
    return { message: 'Alert linked to incident' };
  }

  async linkAsset(incidentId: string, assetId: string, role = 'affected') {
    await this.prisma.incidentAsset.create({ data: { incidentId, assetId, role } });
    return { message: 'Asset linked to incident' };
  }

  async getTimeline(id: string) {
    return this.prisma.incidentTimeline.findMany({
      where: { incidentId: id }, orderBy: { createdAt: 'desc' },
    });
  }
}
