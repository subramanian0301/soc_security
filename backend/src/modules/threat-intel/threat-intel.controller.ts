import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ThreatIntelService } from './threat-intel.service';
import { PaginationDto, FilterDto } from '@app/common/dto';
import { Permissions } from '@app/common/decorators';
import { PermissionsGuard } from '@app/common/guards';

@ApiTags('Threat Intelligence') @Controller('threat-intel') @UseGuards(AuthGuard('jwt'), PermissionsGuard) @ApiBearerAuth('JWT-auth')
export class ThreatIntelController {
  constructor(private readonly service: ThreatIntelService) {}

  @Get('iocs') @Permissions('threat_intel:read') @ApiOperation({ summary: 'List IOCs' })
  findAllIOCs(@Query() q: FilterDto) { return this.service.findAllIOCs(q); }

  @Post('iocs') @Permissions('threat_intel:create') @ApiOperation({ summary: 'Create IOC' })
  createIOC(@Body() b: any) { return this.service.createIOC(b); }

  @Put('iocs/:id') @Permissions('threat_intel:update') @ApiOperation({ summary: 'Update IOC' })
  updateIOC(@Param('id') id: string, @Body() b: any) { return this.service.updateIOC(id, b); }

  @Delete('iocs/:id') @Permissions('threat_intel:delete') @ApiOperation({ summary: 'Delete IOC' })
  deleteIOC(@Param('id') id: string) { return this.service.deleteIOC(id); }

  @Get('actors') @Permissions('threat_intel:read') @ApiOperation({ summary: 'List threat actors' })
  findAllActors(@Query() q: PaginationDto) { return this.service.findAllThreatActors(q); }

  @Post('actors') @Permissions('threat_intel:create') @ApiOperation({ summary: 'Create threat actor' })
  createActor(@Body() b: any) { return this.service.createThreatActor(b); }

  @Get('campaigns') @Permissions('threat_intel:read') @ApiOperation({ summary: 'List campaigns' })
  findAllCampaigns(@Query() q: PaginationDto) { return this.service.findAllCampaigns(q); }

  @Get('malware') @Permissions('threat_intel:read') @ApiOperation({ summary: 'List malware' })
  findAllMalware(@Query() q: PaginationDto) { return this.service.findAllMalware(q); }

  @Post('malware') @Permissions('threat_intel:create') @ApiOperation({ summary: 'Create malware entry' })
  createMalware(@Body() b: any) { return this.service.createMalware(b); }

  @Get('mitre') @Permissions('threat_intel:read') @ApiOperation({ summary: 'Get MITRE ATT&CK matrix' })
  getMitre() { return this.service.getMitreMatrix(); }

  @Get('sigma') @Permissions('threat_intel:read') @ApiOperation({ summary: 'List Sigma rules' })
  findAllSigma(@Query() q: PaginationDto) { return this.service.findAllSigmaRules(q); }

  @Post('sigma') @Permissions('threat_intel:create') @ApiOperation({ summary: 'Create Sigma rule' })
  createSigma(@Body() b: any) { return this.service.createSigmaRule(b); }

  @Get('yara') @Permissions('threat_intel:read') @ApiOperation({ summary: 'List YARA rules' })
  findAllYara(@Query() q: PaginationDto) { return this.service.findAllYaraRules(q); }

  @Post('yara') @Permissions('threat_intel:create') @ApiOperation({ summary: 'Create YARA rule' })
  createYara(@Body() b: any) { return this.service.createYaraRule(b); }

  @Get('lookup/domain/:domain') @Permissions('threat_intel:read') @ApiOperation({ summary: 'Domain reputation' })
  lookupDomain(@Param('domain') d: string) { return this.service.lookupDomain(d); }

  @Get('lookup/ip/:ip') @Permissions('threat_intel:read') @ApiOperation({ summary: 'IP reputation' })
  lookupIP(@Param('ip') ip: string) { return this.service.lookupIP(ip); }

  @Get('lookup/hash/:hash') @Permissions('threat_intel:read') @ApiOperation({ summary: 'Hash lookup' })
  lookupHash(@Param('hash') h: string) { return this.service.lookupHash(h); }
}
