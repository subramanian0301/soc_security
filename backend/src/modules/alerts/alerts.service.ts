import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { RedisService } from '@app/redis';
import { RabbitMQService } from '@app/rabbitmq';
import { FilterDto, PaginationMeta } from '@app/common/dto';
import { buildOrderBy } from '@app/common/utils';
import { RABBITMQ_QUEUES } from '@app/common/constants';

@Injectable()
export class AlertsService {
  private readonly logger = new Logger(AlertsService.name);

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
      where.OR = [
        { title: { contains: query.search } },
        { description: { contains: query.search } },
      ];
    }
    if (query.startDate) where.createdAt = { ...where.createdAt, gte: new Date(query.startDate) };
    if (query.endDate) where.createdAt = { ...where.createdAt, lte: new Date(query.endDate) };

    const [data, total] = await Promise.all([
      this.prisma.alert.findMany({
        where, skip: query.skip, take: query.limit,
        orderBy: buildOrderBy(query.sortBy, query.sortOrder),
        include: {
          assignee: { select: { id: true, firstName: true, lastName: true, avatar: true } },
          alertAssets: { include: { asset: { select: { id: true, name: true, type: true } } } },
          _count: { select: { analystNotes: true, alertTimeline: true } },
        },
      }),
      this.prisma.alert.count({ where }),
    ]);

    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async findOne(id: string) {
    const alert = await this.prisma.alert.findFirst({
      where: { id, deletedAt: null },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        creator: { select: { id: true, firstName: true, lastName: true } },
        alertAssets: { include: { asset: true } },
        alertTimeline: { orderBy: { createdAt: 'desc' } },
        analystNotes: {
          include: { user: { select: { id: true, firstName: true, lastName: true } } },
          orderBy: { createdAt: 'desc' },
        },
        alertTechniques: { include: { technique: true } },
        incident: { select: { id: true, title: true, status: true } },
        mergedAlerts: { select: { id: true, title: true } },
      },
    });
    if (!alert) throw new NotFoundException('Alert not found');
    return alert;
  }

  async create(data: any, userId?: string) {
    const alert = await this.prisma.alert.create({
      data: { ...data, creatorId: userId },
      include: { assignee: { select: { id: true, firstName: true, lastName: true } } },
    });

    // Add timeline entry
    await this.prisma.alertTimeline.create({
      data: { alertId: alert.id, action: 'created', details: 'Alert created', userId },
    });

    // Send to AI for triage
    await this.rabbitmq.publish(RABBITMQ_QUEUES.AI_THREAT_DETECTION, {
      alertId: alert.id, title: alert.title, description: alert.description,
      severity: alert.severity, rawData: alert.rawData,
    });

    // Invalidate dashboard cache
    await this.redis.invalidatePattern('dashboard:*');

    return alert;
  }

  async update(id: string, data: any, userId?: string) {
    const existing = await this.findOne(id);

    const alert = await this.prisma.alert.update({
      where: { id }, data,
      include: { assignee: { select: { id: true, firstName: true, lastName: true } } },
    });

    // Track status changes in timeline
    if (data.status && data.status !== existing.status) {
      await this.prisma.alertTimeline.create({
        data: {
          alertId: id, action: 'status_change',
          details: `Status changed from ${existing.status} to ${data.status}`, userId,
        },
      });
    }

    if (data.assigneeId && data.assigneeId !== existing.assigneeId) {
      await this.prisma.alertTimeline.create({
        data: { alertId: id, action: 'assigned', details: 'Alert reassigned', userId },
      });
    }

    await this.redis.invalidatePattern('dashboard:*');
    return alert;
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.alert.update({ where: { id }, data: { deletedAt: new Date() } });
    await this.redis.invalidatePattern('dashboard:*');
    return { message: 'Alert deleted successfully' };
  }

  async assign(id: string, assigneeId: string, userId: string) {
    return this.update(id, { assigneeId }, userId);
  }

  async escalate(id: string, userId: string) {
    const alert = await this.findOne(id);
    return this.update(id, { escalationLevel: alert.escalationLevel + 1 }, userId);
  }

  async suppress(id: string, until: Date, userId: string) {
    return this.update(id, { status: 'suppressed', suppressedUntil: until }, userId);
  }

  async merge(sourceId: string, targetId: string, userId: string) {
    await this.findOne(sourceId);
    await this.findOne(targetId);

    await this.prisma.alert.update({
      where: { id: sourceId },
      data: { mergedIntoId: targetId, status: 'closed' },
    });

    await this.prisma.alertTimeline.create({
      data: { alertId: targetId, action: 'merged', details: `Merged alert ${sourceId}`, userId },
    });

    return { message: 'Alerts merged successfully' };
  }

  async addNote(id: string, content: string, userId: string) {
    await this.findOne(id);
    const note = await this.prisma.analystNote.create({
      data: { alertId: id, userId, content },
      include: { user: { select: { id: true, firstName: true, lastName: true } } },
    });

    await this.prisma.alertTimeline.create({
      data: { alertId: id, action: 'note_added', details: 'Analyst note added', userId },
    });

    return note;
  }

  async getTimeline(id: string) {
    await this.findOne(id);
    return this.prisma.alertTimeline.findMany({
      where: { alertId: id },
      orderBy: { createdAt: 'desc' },
    });
  }
}
