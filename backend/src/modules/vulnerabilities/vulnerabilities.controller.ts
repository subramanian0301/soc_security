import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { VulnerabilitiesService } from './vulnerabilities.service';
import { FilterDto } from '@app/common/dto';
import { Permissions } from '@app/common/decorators';
import { PermissionsGuard } from '@app/common/guards';

@ApiTags('Vulnerabilities') @Controller('vulnerabilities') @UseGuards(AuthGuard('jwt'), PermissionsGuard) @ApiBearerAuth('JWT-auth')
export class VulnerabilitiesController {
  constructor(private readonly service: VulnerabilitiesService) {}

  @Get() @Permissions('vulnerabilities:read') @ApiOperation({ summary: 'List vulnerabilities' })
  findAll(@Query() q: FilterDto) { return this.service.findAll(q); }

  @Get(':id') @Permissions('vulnerabilities:read') @ApiOperation({ summary: 'Get vulnerability' })
  findOne(@Param('id') id: string) { return this.service.findOne(id); }

  @Post() @Permissions('vulnerabilities:create') @ApiOperation({ summary: 'Create vulnerability' })
  create(@Body() b: any) { return this.service.create(b); }

  @Put(':id') @Permissions('vulnerabilities:update') @ApiOperation({ summary: 'Update vulnerability' })
  update(@Param('id') id: string, @Body() b: any) { return this.service.update(id, b); }

  @Post(':id/assets') @Permissions('vulnerabilities:update') @ApiOperation({ summary: 'Link to asset' })
  link(@Param('id') id: string, @Body() b: { assetId: string }) { return this.service.linkToAsset(id, b.assetId); }
}
