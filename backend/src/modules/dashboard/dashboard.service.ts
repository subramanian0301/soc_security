import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { RedisService } from '@app/redis';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);
  private readonly CACHE_TTL = 300; // 5 minutes

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  // ─── Security Score ────────────────────────────────────
  async getSecurityScore() {
    return this.redis.getOrSet('dashboard:security_score', this.CACHE_TTL, async () => {
      const [totalAlerts, criticalAlerts, openIncidents, complianceScore] = await Promise.all([
        this.prisma.alert.count({ where: { deletedAt: null } }),
        this.prisma.alert.count({ where: { severity: 'critical', status: 'open', deletedAt: null } }),
        this.prisma.incident.count({ where: { status: { in: ['open', 'investigating'] }, deletedAt: null } }),
        this.getComplianceScoreInternal(),
      ]);

      const alertPenalty = Math.min(criticalAlerts * 5, 30);
      const incidentPenalty = Math.min(openIncidents * 3, 20);
      const score = Math.max(0, Math.min(100, 100 - alertPenalty - incidentPenalty + (complianceScore * 0.5)));

      return {
        score: Math.round(score),
        trend: 'stable',
        factors: {
          criticalAlerts,
          openIncidents,
          complianceScore,
        },
      };
    });
  }

  // ─── Threat Summary ────────────────────────────────────
  async getThreatSummary() {
    return this.redis.getOrSet('dashboard:threat_summary', this.CACHE_TTL, async () => {
      const [totalThreats, activeCampaigns, malwareSamples, iocCount] = await Promise.all([
        this.prisma.threatIntelIOC.count({ where: { isActive: true } }),
        this.prisma.campaign.count({ where: { status: 'active' } }),
        this.prisma.malwareSample.count(),
        this.prisma.threatIntelIOC.count(),
      ]);

      return { totalThreats, activeCampaigns, malwareSamples, iocCount };
    });
  }

  // ─── Alerts Overview ───────────────────────────────────
  async getAlertsOverview() {
    return this.redis.getOrSet('dashboard:alerts_overview', this.CACHE_TTL, async () => {
      const [total, bySeverity, byStatus, recentAlerts] = await Promise.all([
        this.prisma.alert.count({ where: { deletedAt: null } }),
        this.prisma.alert.groupBy({
          by: ['severity'],
          where: { deletedAt: null },
          _count: true,
        }),
        this.prisma.alert.groupBy({
          by: ['status'],
          where: { deletedAt: null },
          _count: true,
        }),
        this.prisma.alert.findMany({
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true, title: true, severity: true, status: true, createdAt: true,
            assignee: { select: { firstName: true, lastName: true } },
          },
        }),
      ]);

      return {
        total,
        bySeverity: Object.fromEntries(bySeverity.map((s) => [s.severity, s._count])),
        byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count])),
        recent: recentAlerts,
      };
    });
  }

  // ─── Incidents Overview ────────────────────────────────
  async getIncidentsOverview() {
    return this.redis.getOrSet('dashboard:incidents_overview', this.CACHE_TTL, async () => {
      const [total, byStatus, bySeverity, recentIncidents] = await Promise.all([
        this.prisma.incident.count({ where: { deletedAt: null } }),
        this.prisma.incident.groupBy({ by: ['status'], where: { deletedAt: null }, _count: true }),
        this.prisma.incident.groupBy({ by: ['severity'], where: { deletedAt: null }, _count: true }),
        this.prisma.incident.findMany({
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true, title: true, severity: true, status: true, createdAt: true,
            assignee: { select: { firstName: true, lastName: true } },
          },
        }),
      ]);

      return {
        total,
        byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count])),
        bySeverity: Object.fromEntries(bySeverity.map((s) => [s.severity, s._count])),
        recent: recentIncidents,
      };
    });
  }

  // ─── Assets Overview ───────────────────────────────────
  async getAssetsOverview() {
    return this.redis.getOrSet('dashboard:assets_overview', this.CACHE_TTL, async () => {
      const [total, byType, byStatus] = await Promise.all([
        this.prisma.asset.count({ where: { deletedAt: null } }),
        this.prisma.asset.groupBy({ by: ['type'], where: { deletedAt: null }, _count: true }),
        this.prisma.asset.groupBy({ by: ['status'], where: { deletedAt: null }, _count: true }),
      ]);

      return {
        total,
        byType: Object.fromEntries(byType.map((t) => [t.type, t._count])),
        byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count])),
      };
    });
  }

  // ─── Vulnerabilities Overview ──────────────────────────
  async getVulnerabilitiesOverview() {
    return this.redis.getOrSet('dashboard:vulnerabilities_overview', this.CACHE_TTL, async () => {
      const [total, bySeverity, byPatchStatus] = await Promise.all([
        this.prisma.vulnerability.count(),
        this.prisma.vulnerability.groupBy({ by: ['severity'], _count: true }),
        this.prisma.vulnerability.groupBy({ by: ['patchStatus'], _count: true }),
      ]);

      return {
        total,
        bySeverity: Object.fromEntries(bySeverity.map((s) => [s.severity, s._count])),
        byPatchStatus: Object.fromEntries(byPatchStatus.map((s) => [s.patchStatus, s._count])),
      };
    });
  }

  // ─── Compliance Overview ───────────────────────────────
  async getComplianceOverview() {
    return this.redis.getOrSet('dashboard:compliance_overview', this.CACHE_TTL, async () => {
      const frameworks = await this.prisma.complianceFramework.findMany({
        where: { isActive: true },
        include: {
          controls: {
            include: { assessments: { orderBy: { assessedAt: 'desc' }, take: 1 } },
          },
        },
      });

      return frameworks.map((f) => {
        const totalControls = f.controls.length;
        const compliant = f.controls.filter(
          (c) => c.assessments[0]?.status === 'compliant',
        ).length;
        const score = totalControls > 0 ? Math.round((compliant / totalControls) * 100) : 0;

        return {
          id: f.id,
          name: f.name,
          totalControls,
          compliant,
          score,
        };
      });
    });
  }

  // ─── Recent Activities ─────────────────────────────────
  async getRecentActivities() {
    return this.redis.getOrSet('dashboard:recent_activities', 60, async () => {
      return this.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: {
          user: { select: { firstName: true, lastName: true, avatar: true } },
        },
      });
    });
  }

  // ─── Dashboard Widgets ─────────────────────────────────
  async getUserWidgets(userId: string) {
    return this.prisma.dashboardWidget.findMany({
      where: { userId },
      orderBy: { position: 'asc' },
    });
  }

  async updateWidgets(userId: string, widgets: any[]) {
    // Delete existing
    await this.prisma.dashboardWidget.deleteMany({ where: { userId } });

    // Create new
    await this.prisma.dashboardWidget.createMany({
      data: widgets.map((w, i) => ({
        userId,
        type: w.type,
        title: w.title,
        config: w.config || {},
        position: i,
        isVisible: w.isVisible !== false,
      })),
    });

    return this.getUserWidgets(userId);
  }

  // ─── Analytics Overview ────────────────────────────────
  async getAnalyticsOverview() {
    return this.redis.getOrSet('dashboard:analytics_overview', this.CACHE_TTL, async () => {
      const now = new Date();
      const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const [alerts24h, incidents24h, logs24h, alerts7d] = await Promise.all([
        this.prisma.alert.count({ where: { createdAt: { gte: last24h }, deletedAt: null } }),
        this.prisma.incident.count({ where: { createdAt: { gte: last24h }, deletedAt: null } }),
        this.prisma.securityLog.count({ where: { createdAt: { gte: last24h } } }),
        this.prisma.alert.count({ where: { createdAt: { gte: last7d }, deletedAt: null } }),
      ]);

      return {
        last24Hours: { alerts: alerts24h, incidents: incidents24h, logs: logs24h },
        last7Days: { alerts: alerts7d },
        timestamp: now.toISOString(),
      };
    });
  }

  private async getComplianceScoreInternal(): Promise<number> {
    const assessments = await this.prisma.complianceAssessment.findMany({
      where: { status: 'compliant' },
    });
    const total = await this.prisma.complianceControl.count();
    return total > 0 ? (assessments.length / total) * 100 : 50;
  }
}
