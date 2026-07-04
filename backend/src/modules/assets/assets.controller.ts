import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AssetsService } from './assets.service';
import { FilterDto } from '@app/common/dto';
import { Permissions } from '@app/common/decorators';
import { PermissionsGuard } from '@app/common/guards';

@ApiTags('Assets')
@Controller('assets')
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@ApiBearerAuth('JWT-auth')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Get() @Permissions('assets:read') @ApiOperation({ summary: 'List all assets' })
  findAll(@Query() query: FilterDto) { return this.assetsService.findAll(query); }

  @Get(':id') @Permissions('assets:read') @ApiOperation({ summary: 'Get asset by ID' })
  findOne(@Param('id') id: string) { return this.assetsService.findOne(id); }

  @Get('type/:type') @Permissions('assets:read') @ApiOperation({ summary: 'Get assets by type' })
  findByType(@Param('type') type: string) { return this.assetsService.findByType(type); }

  @Post() @Permissions('assets:create') @ApiOperation({ summary: 'Create asset' })
  create(@Body() body: any) { return this.assetsService.create(body); }

  @Put(':id') @Permissions('assets:update') @ApiOperation({ summary: 'Update asset' })
  update(@Param('id') id: string, @Body() body: any) { return this.assetsService.update(id, body); }

  @Delete(':id') @Permissions('assets:delete') @ApiOperation({ summary: 'Delete asset' })
  remove(@Param('id') id: string) { return this.assetsService.remove(id); }
}
