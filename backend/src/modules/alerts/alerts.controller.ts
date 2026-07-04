import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AlertsService } from './alerts.service';
import { FilterDto } from '@app/common/dto';
import { CurrentUser, Permissions } from '@app/common/decorators';
import { PermissionsGuard } from '@app/common/guards';

@ApiTags('Alerts')
@Controller('alerts')
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@ApiBearerAuth('JWT-auth')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Get() @Permissions('alerts:read') @ApiOperation({ summary: 'List all alerts' })
  findAll(@Query() query: FilterDto) { return this.alertsService.findAll(query); }

  @Get(':id') @Permissions('alerts:read') @ApiOperation({ summary: 'Get alert by ID' })
  findOne(@Param('id') id: string) { return this.alertsService.findOne(id); }

  @Get(':id/timeline') @Permissions('alerts:read') @ApiOperation({ summary: 'Get alert timeline' })
  getTimeline(@Param('id') id: string) { return this.alertsService.getTimeline(id); }

  @Post() @Permissions('alerts:create') @ApiOperation({ summary: 'Create alert' })
  create(@Body() body: any, @CurrentUser('id') userId: string) { return this.alertsService.create(body, userId); }

  @Put(':id') @Permissions('alerts:update') @ApiOperation({ summary: 'Update alert' })
  update(@Param('id') id: string, @Body() body: any, @CurrentUser('id') userId: string) {
    return this.alertsService.update(id, body, userId);
  }

  @Delete(':id') @Permissions('alerts:delete') @ApiOperation({ summary: 'Delete alert' })
  remove(@Param('id') id: string) { return this.alertsService.remove(id); }

  @Put(':id/assign') @Permissions('alerts:assign') @ApiOperation({ summary: 'Assign alert' })
  assign(@Param('id') id: string, @Body() body: { assigneeId: string }, @CurrentUser('id') userId: string) {
    return this.alertsService.assign(id, body.assigneeId, userId);
  }

  @Put(':id/escalate') @Permissions('alerts:escalate') @ApiOperation({ summary: 'Escalate alert' })
  escalate(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.alertsService.escalate(id, userId);
  }

  @Put(':id/suppress') @Permissions('alerts:update') @ApiOperation({ summary: 'Suppress alert' })
  suppress(@Param('id') id: string, @Body() body: { until: string }, @CurrentUser('id') userId: string) {
    return this.alertsService.suppress(id, new Date(body.until), userId);
  }

  @Post(':id/merge') @Permissions('alerts:update') @ApiOperation({ summary: 'Merge alerts' })
  merge(@Param('id') id: string, @Body() body: { targetId: string }, @CurrentUser('id') userId: string) {
    return this.alertsService.merge(id, body.targetId, userId);
  }

  @Post(':id/notes') @Permissions('alerts:update') @ApiOperation({ summary: 'Add analyst note' })
  addNote(@Param('id') id: string, @Body() body: { content: string }, @CurrentUser('id') userId: string) {
    return this.alertsService.addNote(id, body.content, userId);
  }
}
