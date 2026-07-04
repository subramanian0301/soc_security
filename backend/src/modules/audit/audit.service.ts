import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { PaginationDto, PaginationMeta } from '@app/common/dto';
import { IAuditLogEntry } from '@app/common/interfaces';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(entry: IAuditLogEntry) {
    return this.prisma.auditLog.create({ data: entry });
  }

  async findAll(query: PaginationDto & { action?: string; resource?: string; userId?: string }) {
    const where: any = {};
    if (query.action) where.action = query.action;
    if (query.resource) where.resource = query.resource;
    if (query.userId) where.userId = query.userId;
    if (query.search) { where.OR = [{ action: { contains: query.search } }, { resource: { contains: query.search } }]; }

    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where, skip: query.skip, take: query.limit, orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
      }),
      this.prisma.auditLog.count({ where }),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }
}
