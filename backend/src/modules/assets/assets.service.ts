import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { FilterDto, PaginationMeta } from '@app/common/dto';
import { buildOrderBy } from '@app/common/utils';

@Injectable()
export class AssetsService {
  private readonly logger = new Logger(AssetsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FilterDto) {
    const where: any = { deletedAt: null };
    if (query.status) where.status = query.status;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { hostname: { contains: query.search } },
        { ipAddress: { contains: query.search } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.asset.findMany({
        where, skip: query.skip, take: query.limit,
        orderBy: buildOrderBy(query.sortBy, query.sortOrder),
        include: {
          _count: { select: { vulnerabilities: true, incidentAssets: true, alertAssets: true } },
        },
      }),
      this.prisma.asset.count({ where }),
    ]);

    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async findOne(id: string) {
    const asset = await this.prisma.asset.findFirst({
      where: { id, deletedAt: null },
      include: {
        vulnerabilities: { include: { vulnerability: true } },
        incidentAssets: { include: { incident: { select: { id: true, title: true, severity: true, status: true } } } },
        alertAssets: { include: { alert: { select: { id: true, title: true, severity: true, status: true } } } },
      },
    });
    if (!asset) throw new NotFoundException('Asset not found');
    return asset;
  }

  async create(data: any) {
    return this.prisma.asset.create({ data });
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    return this.prisma.asset.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.asset.update({ where: { id }, data: { deletedAt: new Date() } });
    return { message: 'Asset deleted successfully' };
  }

  async findByType(type: string) {
    return this.prisma.asset.findMany({ where: { type, deletedAt: null } });
  }
}
