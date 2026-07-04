import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ThreatHuntingService } from './threat-hunting.service';
import { PaginationDto } from '@app/common/dto';
import { CurrentUser, Permissions } from '@app/common/decorators';
import { PermissionsGuard } from '@app/common/guards';

@ApiTags('Threat Hunting') @Controller('threat-hunting') @UseGuards(AuthGuard('jwt'), PermissionsGuard) @ApiBearerAuth('JWT-auth')
export class ThreatHuntingController {
  constructor(private readonly service: ThreatHuntingService) {}

  @Get('hunts') @Permissions('threat_hunting:read') @ApiOperation({ summary: 'List hunts' })
  findAll(@Query() q: PaginationDto) { return this.service.findAllHunts(q); }

  @Get('hunts/:id') @Permissions('threat_hunting:read') @ApiOperation({ summary: 'Get hunt' })
  findOne(@Param('id') id: string) { return this.service.findOneHunt(id); }

  @Post('hunts') @Permissions('threat_hunting:create') @ApiOperation({ summary: 'Create hunt' })
  create(@Body() b: any, @CurrentUser('id') userId: string) { return this.service.createHunt({ ...b, createdBy: userId }); }

  @Put('hunts/:id') @Permissions('threat_hunting:update') @ApiOperation({ summary: 'Update hunt' })
  update(@Param('id') id: string, @Body() b: any) { return this.service.updateHunt(id, b); }

  @Get('search/ioc') @Permissions('threat_hunting:read') @ApiOperation({ summary: 'Search IOC' })
  searchIOC(@Query('value') value: string) { return this.service.searchIOC(value); }

  @Get('search/sigma') @Permissions('threat_hunting:read') @ApiOperation({ summary: 'Search Sigma rules' })
  searchSigma(@Query('q') q: string) { return this.service.searchSigma(q); }

  @Get('search/yara') @Permissions('threat_hunting:read') @ApiOperation({ summary: 'Search YARA rules' })
  searchYara(@Query('q') q: string) { return this.service.searchYara(q); }
}
