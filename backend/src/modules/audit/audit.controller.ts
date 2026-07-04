import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { PaginationDto } from '@app/common/dto';
import { Roles } from '@app/common/decorators';
import { RolesGuard } from '@app/common/guards';

@ApiTags('Audit') @Controller('audit') @UseGuards(AuthGuard('jwt'), RolesGuard) @ApiBearerAuth('JWT-auth')
export class AuditController {
  constructor(private readonly service: AuditService) {}

  @Get('logs') @Roles('super_admin', 'soc_manager', 'compliance_officer') @ApiOperation({ summary: 'List audit logs' })
  findAll(@Query() q: PaginationDto & { action?: string; resource?: string; userId?: string }) { return this.service.findAll(q); }
}
