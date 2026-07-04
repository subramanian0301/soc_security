import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { FilterDto, PaginationMeta } from '@app/common/dto';
import { buildOrderBy } from '@app/common/utils';

@Injectable()
export class VulnerabilitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FilterDto) {
    const where: any = {};
    if (query.severity) where.severity = query.severity;
    if (query.search) { where.OR = [{ cveId: { contains: query.search } }, { title: { contains: query.search } }]; }
    const [data, total] = await Promise.all([
      this.prisma.vulnerability.findMany({ where, skip: query.skip, take: query.limit, orderBy: buildOrderBy(query.sortBy, query.sortOrder), include: { _count: { select: { assetVulnerabilities: true } } } }),
      this.prisma.vulnerability.count({ where }),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async findOne(id: string) {
    const v = await this.prisma.vulnerability.findUnique({ where: { id }, include: { assetVulnerabilities: { include: { asset: { select: { id: true, name: true, type: true } } } } } });
    if (!v) throw new NotFoundException('Vulnerability not found');
    return v;
  }

  async create(data: any) { return this.prisma.vulnerability.create({ data }); }
  async update(id: string, data: any) { return this.prisma.vulnerability.update({ where: { id }, data }); }

  async linkToAsset(vulnId: string, assetId: string) {
    return this.prisma.assetVulnerability.create({ data: { vulnerabilityId: vulnId, assetId } });
  }

  async updateAssetVulnStatus(id: string, status: string) {
    return this.prisma.assetVulnerability.update({ where: { id }, data: { status, mitigatedAt: status === 'patched' ? new Date() : undefined } });
  }
}
