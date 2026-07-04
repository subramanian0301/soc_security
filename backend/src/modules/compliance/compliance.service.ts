import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { PaginationDto, PaginationMeta } from '@app/common/dto';

@Injectable()
export class ComplianceService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllFrameworks() {
    return this.prisma.complianceFramework.findMany({
      where: { isActive: true },
      include: { _count: { select: { controls: true } } },
    });
  }

  async getFrameworkDetails(id: string) {
    return this.prisma.complianceFramework.findUnique({
      where: { id },
      include: {
        controls: { include: { assessments: { orderBy: { assessedAt: 'desc' }, take: 1 } }, orderBy: { controlId: 'asc' } },
      },
    });
  }

  async getComplianceScore(frameworkId: string) {
    const framework = await this.prisma.complianceFramework.findUnique({
      where: { id: frameworkId },
      include: { controls: { include: { assessments: { orderBy: { assessedAt: 'desc' }, take: 1 } } } },
    });
    if (!framework) return { score: 0 };
    const total = framework.controls.length;
    const compliant = framework.controls.filter(c => c.assessments[0]?.status === 'compliant').length;
    const partial = framework.controls.filter(c => c.assessments[0]?.status === 'partially_compliant').length;
    return { frameworkName: framework.name, total, compliant, partiallyCompliant: partial, nonCompliant: total - compliant - partial, score: total > 0 ? Math.round(((compliant + partial * 0.5) / total) * 100) : 0 };
  }

  async getGapAnalysis(frameworkId: string) {
    const framework = await this.getFrameworkDetails(frameworkId);
    if (!framework) return [];
    return framework.controls.filter(c => {
      const latest = c.assessments[0];
      return !latest || latest.status === 'non_compliant' || latest.status === 'not_assessed';
    }).map(c => ({ controlId: c.controlId, title: c.title, category: c.category, status: c.assessments[0]?.status || 'not_assessed' }));
  }

  async updateAssessment(controlId: string, data: any) {
    const existing = await this.prisma.complianceAssessment.findFirst({ where: { controlId }, orderBy: { assessedAt: 'desc' } });
    if (existing) {
      return this.prisma.complianceAssessment.update({ where: { id: existing.id }, data: { ...data, assessedAt: new Date() } });
    }
    return this.prisma.complianceAssessment.create({ data: { controlId, ...data, assessedAt: new Date() } });
  }
}
