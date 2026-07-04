import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { PaginationDto, PaginationMeta, FilterDto } from '@app/common/dto';
import { buildOrderBy } from '@app/common/utils';

@Injectable()
export class ThreatIntelService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── IOCs ──────────────────────────────────────────────
  async findAllIOCs(query: FilterDto) {
    const where: any = {};
    if (query.search) { where.OR = [{ value: { contains: query.search } }, { description: { contains: query.search } }]; }
    if (query.severity) where.severity = query.severity;
    const [data, total] = await Promise.all([
      this.prisma.threatIntelIOC.findMany({ where, skip: query.skip, take: query.limit, orderBy: buildOrderBy(query.sortBy, query.sortOrder) }),
      this.prisma.threatIntelIOC.count({ where }),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async createIOC(data: any) { return this.prisma.threatIntelIOC.create({ data }); }
  async updateIOC(id: string, data: any) { return this.prisma.threatIntelIOC.update({ where: { id }, data }); }
  async deleteIOC(id: string) { await this.prisma.threatIntelIOC.delete({ where: { id } }); return { message: 'IOC deleted' }; }

  // ─── Threat Actors ─────────────────────────────────────
  async findAllThreatActors(query: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.threatActor.findMany({ skip: query.skip, take: query.limit, include: { _count: { select: { campaigns: true } } } }),
      this.prisma.threatActor.count(),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async createThreatActor(data: any) { return this.prisma.threatActor.create({ data }); }

  // ─── Campaigns ─────────────────────────────────────────
  async findAllCampaigns(query: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.campaign.findMany({ skip: query.skip, take: query.limit, include: { threatActor: true } }),
      this.prisma.campaign.count(),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  // ─── Malware ───────────────────────────────────────────
  async findAllMalware(query: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.malwareSample.findMany({ skip: query.skip, take: query.limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.malwareSample.count(),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async createMalware(data: any) { return this.prisma.malwareSample.create({ data }); }

  // ─── MITRE ATT&CK ─────────────────────────────────────
  async getMitreMatrix() {
    return this.prisma.mitreAttackTactic.findMany({
      include: { techniques: { where: { isSubtechnique: false }, include: { subtechniques: true } } },
    });
  }

  // ─── Sigma Rules ───────────────────────────────────────
  async findAllSigmaRules(query: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.sigmaRule.findMany({ skip: query.skip, take: query.limit }),
      this.prisma.sigmaRule.count(),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async createSigmaRule(data: any) { return this.prisma.sigmaRule.create({ data }); }

  // ─── YARA Rules ────────────────────────────────────────
  async findAllYaraRules(query: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.yaraRule.findMany({ skip: query.skip, take: query.limit }),
      this.prisma.yaraRule.count(),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async createYaraRule(data: any) { return this.prisma.yaraRule.create({ data }); }

  // ─── Reputation Lookups ────────────────────────────────
  async lookupDomain(domain: string) {
    const iocs = await this.prisma.threatIntelIOC.findMany({ where: { type: 'domain', value: domain } });
    return { domain, found: iocs.length > 0, iocs, riskLevel: iocs.length > 0 ? 'high' : 'unknown' };
  }

  async lookupIP(ip: string) {
    const iocs = await this.prisma.threatIntelIOC.findMany({ where: { type: 'ip', value: ip } });
    return { ip, found: iocs.length > 0, iocs, riskLevel: iocs.length > 0 ? 'high' : 'unknown' };
  }

  async lookupHash(hash: string) {
    const malware = await this.prisma.malwareSample.findFirst({
      where: { OR: [{ hashMd5: hash }, { hashSha1: hash }, { hashSha256: hash }] },
    });
    const iocs = await this.prisma.threatIntelIOC.findMany({
      where: { type: { in: ['hash_md5', 'hash_sha1', 'hash_sha256'] }, value: hash },
    });
    return { hash, malwareMatch: malware, iocs, found: !!malware || iocs.length > 0 };
  }
}
