import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SoarService } from './soar.service';
import { PaginationDto } from '@app/common/dto';
import { CurrentUser, Permissions } from '@app/common/decorators';
import { PermissionsGuard } from '@app/common/guards';

@ApiTags('SOAR') @Controller('soar') @UseGuards(AuthGuard('jwt'), PermissionsGuard) @ApiBearerAuth('JWT-auth')
export class SoarController {
  constructor(private readonly service: SoarService) {}

  @Get('playbooks') @Permissions('playbooks:read') @ApiOperation({ summary: 'List playbooks' })
  findAll(@Query() q: PaginationDto) { return this.service.findAllPlaybooks(q); }

  @Get('playbooks/:id') @Permissions('playbooks:read') @ApiOperation({ summary: 'Get playbook' })
  findOne(@Param('id') id: string) { return this.service.findOnePlaybook(id); }

  @Post('playbooks') @Permissions('playbooks:create') @ApiOperation({ summary: 'Create playbook' })
  create(@Body() b: any) { return this.service.createPlaybook(b); }

  @Put('playbooks/:id') @Permissions('playbooks:update') @ApiOperation({ summary: 'Update playbook' })
  update(@Param('id') id: string, @Body() b: any) { return this.service.updatePlaybook(id, b); }

  @Delete('playbooks/:id') @Permissions('playbooks:delete') @ApiOperation({ summary: 'Delete playbook' })
  delete(@Param('id') id: string) { return this.service.deletePlaybook(id); }

  @Post('playbooks/:id/execute') @Permissions('automation:manage') @ApiOperation({ summary: 'Execute playbook' })
  execute(@Param('id') id: string, @CurrentUser('id') userId: string, @Body() b: any) { return this.service.executePlaybook(id, userId, b); }

  @Get('playbooks/:id/executions') @Permissions('playbooks:read') @ApiOperation({ summary: 'Execution history' })
  getExecs(@Param('id') id: string) { return this.service.getExecutions(id); }

  @Get('executions/:id') @Permissions('playbooks:read') @ApiOperation({ summary: 'Get execution' })
  getExec(@Param('id') id: string) { return this.service.getExecution(id); }

  @Put('executions/:id/cancel') @Permissions('automation:manage') @ApiOperation({ summary: 'Cancel execution' })
  cancel(@Param('id') id: string) { return this.service.cancelExecution(id); }

  @Get('rules') @Permissions('automation:read') @ApiOperation({ summary: 'List rules' })
  getRules() { return this.service.findAllRules(); }

  @Post('rules') @Permissions('automation:create') @ApiOperation({ summary: 'Create rule' })
  createRule(@Body() b: any) { return this.service.createRule(b); }

  @Put('rules/:id') @Permissions('automation:update') @ApiOperation({ summary: 'Update rule' })
  updateRule(@Param('id') id: string, @Body() b: any) { return this.service.updateRule(id, b); }
}
