import { Controller, Get, Post, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { PaginationDto } from '@app/common/dto';
import { CurrentUser, Permissions } from '@app/common/decorators';
import { PermissionsGuard } from '@app/common/guards';

@ApiTags('Reports') @Controller('reports') @UseGuards(AuthGuard('jwt'), PermissionsGuard) @ApiBearerAuth('JWT-auth')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}

  @Get('templates') @Permissions('reports:read') @ApiOperation({ summary: 'List report templates' })
  findAllTemplates() { return this.service.findAllTemplates(); }

  @Get('generated') @Permissions('reports:read') @ApiOperation({ summary: 'List generated reports' })
  findAllGenerated(@Query() q: PaginationDto) { return this.service.findAllGenerated(q); }

  @Post('generate/pdf/:templateId') @Permissions('reports:export') @ApiOperation({ summary: 'Generate PDF report' })
  generatePDF(@Param('templateId') id: string, @CurrentUser('id') userId: string) { return this.service.generatePDF(id, userId); }

  @Post('generate/excel/:templateId') @Permissions('reports:export') @ApiOperation({ summary: 'Generate Excel report' })
  generateExcel(@Param('templateId') id: string, @CurrentUser('id') userId: string) { return this.service.generateExcel(id, userId); }

  @Get('scheduled') @Permissions('reports:read') @ApiOperation({ summary: 'List scheduled reports' })
  findAllScheduled() { return this.service.findAllScheduled(); }
}
