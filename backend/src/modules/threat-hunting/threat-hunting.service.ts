import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { PaginationDto, PaginationMeta } from '@app/common/dto';

@Injectable()
export class ThreatHuntingService {
  constructor(private readonly prisma: PrismaService) {}

  async createHunt(data: any) { return this.prisma.huntSession.create({ data }); }

  async findAllHunts(query: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.huntSession.findMany({ skip: query.skip, take: query.limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.huntSession.count(),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async findOneHunt(id: string) { return this.prisma.huntSession.findUnique({ where: { id } }); }
  async updateHunt(id: string, data: any) { return this.prisma.huntSession.update({ where: { id }, data }); }

  async searchIOC(value: string) {
    const [iocs, logs] = await Promise.all([
      this.prisma.threatIntelIOC.findMany({ where: { value: { contains: value } } }),
      this.prisma.securityLog.findMany({ where: { OR: [{ sourceIp: { contains: value } }, { destIp: { contains: value } }, { message: { contains: value } }] }, take: 50, orderBy: { timestamp: 'desc' } }),
    ]);
    return { iocs, matchedLogs: logs, totalMatches: iocs.length + logs.length };
  }

  async searchSigma(query: string) {
    const rules = await this.prisma.sigmaRule.findMany({ where: { OR: [{ title: { contains: query } }, { rawYaml: { contains: query } }], isActive: true } });
    return { rules, count: rules.length };
  }

  async searchYara(query: string) {
    const rules = await this.prisma.yaraRule.findMany({ where: { OR: [{ name: { contains: query } }, { ruleContent: { contains: query } }], isActive: true } });
    return { rules, count: rules.length };
  }
}
