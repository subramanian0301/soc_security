import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IncidentsService } from './incidents.service';
import { FilterDto } from '@app/common/dto';
import { CurrentUser, Permissions } from '@app/common/decorators';
import { PermissionsGuard } from '@app/common/guards';

@ApiTags('Incidents')
@Controller('incidents')
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@ApiBearerAuth('JWT-auth')
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @Get() @Permissions('incidents:read') @ApiOperation({ summary: 'List all incidents' })
  findAll(@Query() query: FilterDto) { return this.incidentsService.findAll(query); }

  @Get(':id') @Permissions('incidents:read') @ApiOperation({ summary: 'Get incident by ID' })
  findOne(@Param('id') id: string) { return this.incidentsService.findOne(id); }

  @Get(':id/timeline') @Permissions('incidents:read') @ApiOperation({ summary: 'Get incident timeline' })
  getTimeline(@Param('id') id: string) { return this.incidentsService.getTimeline(id); }

  @Post() @Permissions('incidents:create') @ApiOperation({ summary: 'Create incident' })
  create(@Body() body: any, @CurrentUser('id') userId: string) { return this.incidentsService.create(body, userId); }

  @Put(':id') @Permissions('incidents:update') @ApiOperation({ summary: 'Update incident' })
  update(@Param('id') id: string, @Body() body: any, @CurrentUser('id') userId: string) {
    return this.incidentsService.update(id, body, userId);
  }

  @Delete(':id') @Permissions('incidents:delete') @ApiOperation({ summary: 'Delete incident' })
  remove(@Param('id') id: string) { return this.incidentsService.remove(id); }

  @Post(':id/evidence') @Permissions('incidents:update') @ApiOperation({ summary: 'Add evidence' })
  addEvidence(@Param('id') id: string, @Body() body: any) { return this.incidentsService.addEvidence(id, body); }

  @Post(':id/notes') @Permissions('incidents:update') @ApiOperation({ summary: 'Add analyst note' })
  addNote(@Param('id') id: string, @Body() body: { content: string }, @CurrentUser('id') userId: string) {
    return this.incidentsService.addNote(id, body.content, userId);
  }

  @Post(':id/link-alert') @Permissions('incidents:update') @ApiOperation({ summary: 'Link alert to incident' })
  linkAlert(@Param('id') id: string, @Body() body: { alertId: string }) {
    return this.incidentsService.linkAlert(id, body.alertId);
  }

  @Post(':id/link-asset') @Permissions('incidents:update') @ApiOperation({ summary: 'Link asset to incident' })
  linkAsset(@Param('id') id: string, @Body() body: { assetId: string; role?: string }) {
    return this.incidentsService.linkAsset(id, body.assetId, body.role);
  }
}
