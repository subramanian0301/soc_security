import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CasesService } from './cases.service';
import { FilterDto } from '@app/common/dto';
import { CurrentUser, Permissions } from '@app/common/decorators';
import { PermissionsGuard } from '@app/common/guards';

@ApiTags('Cases') @Controller('cases') @UseGuards(AuthGuard('jwt'), PermissionsGuard) @ApiBearerAuth('JWT-auth')
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  @Get() @Permissions('cases:read') @ApiOperation({ summary: 'List cases' })
  findAll(@Query() query: FilterDto) { return this.casesService.findAll(query); }

  @Get(':id') @Permissions('cases:read') @ApiOperation({ summary: 'Get case' })
  findOne(@Param('id') id: string) { return this.casesService.findOne(id); }

  @Post() @Permissions('cases:create') @ApiOperation({ summary: 'Create case' })
  create(@Body() body: any, @CurrentUser('id') userId: string) { return this.casesService.create(body, userId); }

  @Put(':id') @Permissions('cases:update') @ApiOperation({ summary: 'Update case' })
  update(@Param('id') id: string, @Body() body: any, @CurrentUser('id') userId: string) { return this.casesService.update(id, body, userId); }

  @Delete(':id') @Permissions('cases:delete') @ApiOperation({ summary: 'Delete case' })
  remove(@Param('id') id: string) { return this.casesService.remove(id); }

  @Post(':id/tasks') @Permissions('cases:update') @ApiOperation({ summary: 'Add task' })
  addTask(@Param('id') id: string, @Body() body: any) { return this.casesService.addTask(id, body); }

  @Put('tasks/:taskId') @Permissions('cases:update') @ApiOperation({ summary: 'Update task' })
  updateTask(@Param('taskId') taskId: string, @Body() body: any) { return this.casesService.updateTask(taskId, body); }

  @Post(':id/comments') @Permissions('cases:update') @ApiOperation({ summary: 'Add comment' })
  addComment(@Param('id') id: string, @Body() body: { content: string }, @CurrentUser('id') userId: string) { return this.casesService.addComment(id, body.content, userId); }

  @Post(':id/evidence') @Permissions('cases:update') @ApiOperation({ summary: 'Add evidence' })
  addEvidence(@Param('id') id: string, @Body() body: any) { return this.casesService.addEvidence(id, body); }
}
