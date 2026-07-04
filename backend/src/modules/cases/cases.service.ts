import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { FilterDto, PaginationMeta } from '@app/common/dto';
import { buildOrderBy } from '@app/common/utils';

@Injectable()
export class CasesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FilterDto) {
    const where: any = { deletedAt: null };
    if (query.status) where.status = query.status;
    if (query.assigneeId) where.assigneeId = query.assigneeId;
    if (query.search) { where.OR = [{ title: { contains: query.search } }, { description: { contains: query.search } }]; }

    const [data, total] = await Promise.all([
      this.prisma.case.findMany({
        where, skip: query.skip, take: query.limit, orderBy: buildOrderBy(query.sortBy, query.sortOrder),
        include: {
          assignee: { select: { id: true, firstName: true, lastName: true, avatar: true } },
          _count: { select: { tasks: true, evidence: true, comments: true } },
        },
      }),
      this.prisma.case.count({ where }),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async findOne(id: string) {
    const c = await this.prisma.case.findFirst({
      where: { id, deletedAt: null },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        creator: { select: { id: true, firstName: true, lastName: true } },
        tasks: { orderBy: { createdAt: 'asc' } },
        caseTimeline: { orderBy: { createdAt: 'desc' } },
        evidence: { orderBy: { createdAt: 'desc' } },
        attachments: true,
        comments: { include: { user: { select: { id: true, firstName: true, lastName: true } } }, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!c) throw new NotFoundException('Case not found');
    return c;
  }

  async create(data: any, userId?: string) {
    const c = await this.prisma.case.create({ data: { ...data, creatorId: userId } });
    await this.prisma.caseTimeline.create({ data: { caseId: c.id, action: 'created', details: 'Case created', userId } });
    return c;
  }

  async update(id: string, data: any, userId?: string) {
    await this.findOne(id);
    const c = await this.prisma.case.update({ where: { id }, data });
    if (data.status) {
      await this.prisma.caseTimeline.create({ data: { caseId: id, action: 'status_change', details: `Status: ${data.status}`, userId } });
    }
    return c;
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.case.update({ where: { id }, data: { deletedAt: new Date() } });
    return { message: 'Case deleted' };
  }

  async addTask(caseId: string, data: any) {
    return this.prisma.caseTask.create({ data: { ...data, caseId } });
  }

  async updateTask(taskId: string, data: any) {
    return this.prisma.caseTask.update({ where: { id: taskId }, data });
  }

  async addComment(caseId: string, content: string, userId: string) {
    return this.prisma.comment.create({
      data: { caseId, userId, content },
      include: { user: { select: { id: true, firstName: true, lastName: true } } },
    });
  }

  async addEvidence(caseId: string, data: any) {
    return this.prisma.evidence.create({ data: { ...data, caseId } });
  }
}
