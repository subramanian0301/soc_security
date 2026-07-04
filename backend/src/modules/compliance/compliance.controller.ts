import { Controller, Get, Put, Body, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ComplianceService } from './compliance.service';
import { Permissions } from '@app/common/decorators';
import { PermissionsGuard } from '@app/common/guards';

@ApiTags('Compliance') @Controller('compliance') @UseGuards(AuthGuard('jwt'), PermissionsGuard) @ApiBearerAuth('JWT-auth')
export class ComplianceController {
  constructor(private readonly service: ComplianceService) {}

  @Get('frameworks') @Permissions('compliance:read') @ApiOperation({ summary: 'List frameworks' })
  findAll() { return this.service.findAllFrameworks(); }

  @Get('frameworks/:id') @Permissions('compliance:read') @ApiOperation({ summary: 'Framework details' })
  getDetails(@Param('id') id: string) { return this.service.getFrameworkDetails(id); }

  @Get('frameworks/:id/score') @Permissions('compliance:read') @ApiOperation({ summary: 'Compliance score' })
  getScore(@Param('id') id: string) { return this.service.getComplianceScore(id); }

  @Get('frameworks/:id/gaps') @Permissions('compliance:read') @ApiOperation({ summary: 'Gap analysis' })
  getGaps(@Param('id') id: string) { return this.service.getGapAnalysis(id); }

  @Put('controls/:controlId/assess') @Permissions('compliance:update') @ApiOperation({ summary: 'Update assessment' })
  assess(@Param('controlId') id: string, @Body() body: any) { return this.service.updateAssessment(id, body); }
}
