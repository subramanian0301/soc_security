import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { CurrentUser } from '@app/common/decorators';

@ApiTags('Dashboard')
@Controller('dashboard')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth('JWT-auth')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('security-score')
  @ApiOperation({ summary: 'Get overall security score' })
  getSecurityScore() { return this.dashboardService.getSecurityScore(); }

  @Get('threat-summary')
  @ApiOperation({ summary: 'Get threat summary' })
  getThreatSummary() { return this.dashboardService.getThreatSummary(); }

  @Get('alerts')
  @ApiOperation({ summary: 'Get alerts overview for dashboard' })
  getAlertsOverview() { return this.dashboardService.getAlertsOverview(); }

  @Get('incidents')
  @ApiOperation({ summary: 'Get incidents overview for dashboard' })
  getIncidentsOverview() { return this.dashboardService.getIncidentsOverview(); }

  @Get('assets')
  @ApiOperation({ summary: 'Get assets overview for dashboard' })
  getAssetsOverview() { return this.dashboardService.getAssetsOverview(); }

  @Get('vulnerabilities')
  @ApiOperation({ summary: 'Get vulnerabilities overview for dashboard' })
  getVulnerabilitiesOverview() { return this.dashboardService.getVulnerabilitiesOverview(); }

  @Get('compliance')
  @ApiOperation({ summary: 'Get compliance overview for dashboard' })
  getComplianceOverview() { return this.dashboardService.getComplianceOverview(); }

  @Get('recent-activities')
  @ApiOperation({ summary: 'Get recent activities' })
  getRecentActivities() { return this.dashboardService.getRecentActivities(); }

  @Get('analytics')
  @ApiOperation({ summary: 'Get analytics overview' })
  getAnalyticsOverview() { return this.dashboardService.getAnalyticsOverview(); }

  @Get('widgets')
  @ApiOperation({ summary: 'Get user dashboard widgets' })
  getWidgets(@CurrentUser('id') userId: string) { return this.dashboardService.getUserWidgets(userId); }

  @Put('widgets')
  @ApiOperation({ summary: 'Update user dashboard widgets' })
  updateWidgets(@CurrentUser('id') userId: string, @Body() body: { widgets: any[] }) {
    return this.dashboardService.updateWidgets(userId, body.widgets);
  }
}
