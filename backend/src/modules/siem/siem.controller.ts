import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SiemService } from './siem.service';
import { CurrentUser, Permissions } from '@app/common/decorators';
import { PermissionsGuard } from '@app/common/guards';

@ApiTags('SIEM') @Controller('siem') @UseGuards(AuthGuard('jwt'), PermissionsGuard) @ApiBearerAuth('JWT-auth')
export class SiemController {
  constructor(private readonly service: SiemService) {}

  @Post('logs') @Permissions('logs:create') @ApiOperation({ summary: 'Ingest logs' })
  ingest(@Body() body: { logs: any[] }) { return this.service.ingestLogs(body.logs); }

  @Get('logs') @Permissions('logs:read') @ApiOperation({ summary: 'Search logs' })
  search(@Query() q: any) { return this.service.searchLogs(q); }

  @Get('logs/stats') @Permissions('logs:read') @ApiOperation({ summary: 'Log statistics' })
  stats() { return this.service.getLogStats(); }

  @Get('queries') @Permissions('logs:read') @ApiOperation({ summary: 'Saved queries' })
  getQueries(@CurrentUser('id') userId: string) { return this.service.getSavedQueries(userId); }

  @Post('queries') @Permissions('logs:create') @ApiOperation({ summary: 'Save query' })
  saveQuery(@Body() b: any, @CurrentUser('id') userId: string) { return this.service.saveQuery({ ...b, userId }); }

  @Get('rules') @Permissions('logs:read') @ApiOperation({ summary: 'Alert rules' })
  getRules() { return this.service.getAlertRules(); }

  @Post('rules') @Permissions('logs:create') @ApiOperation({ summary: 'Create alert rule' })
  createRule(@Body() b: any) { return this.service.createAlertRule(b); }

  @Put('rules/:id') @Permissions('logs:update') @ApiOperation({ summary: 'Update alert rule' })
  updateRule(@Param('id') id: string, @Body() b: any) { return this.service.updateAlertRule(id, b); }
}
