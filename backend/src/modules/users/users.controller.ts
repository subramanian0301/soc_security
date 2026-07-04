import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { PaginationDto } from '@app/common/dto';
import { Roles, Permissions } from '@app/common/decorators';
import { RolesGuard, PermissionsGuard } from '@app/common/guards';

@ApiTags('Users')
@Controller('users')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth('JWT-auth')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Permissions('users:read')
  @ApiOperation({ summary: 'List all users' })
  findAll(@Query() query: PaginationDto) {
    return this.usersService.findAll(query);
  }

  @Get('roles')
  @Permissions('roles:read')
  @ApiOperation({ summary: 'List all roles' })
  findAllRoles() {
    return this.usersService.findAllRoles();
  }

  @Get('permissions')
  @Roles('super_admin')
  @ApiOperation({ summary: 'List all permissions' })
  findAllPermissions() {
    return this.usersService.findAllPermissions();
  }

  @Get('teams')
  @Permissions('users:read')
  @ApiOperation({ summary: 'List all teams' })
  findAllTeams(@Query() query: PaginationDto) {
    return this.usersService.findAllTeams(query);
  }

  @Get('departments')
  @Permissions('users:read')
  @ApiOperation({ summary: 'List all departments' })
  findAllDepartments() {
    return this.usersService.findAllDepartments();
  }

  @Get(':id')
  @Permissions('users:read')
  @ApiOperation({ summary: 'Get user by ID' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Post()
  @Roles('super_admin', 'soc_manager')
  @ApiOperation({ summary: 'Create a new user' })
  create(@Body() body: any) {
    return this.usersService.create(body);
  }

  @Put(':id')
  @Permissions('users:update')
  @ApiOperation({ summary: 'Update user' })
  update(@Param('id') id: string, @Body() body: any) {
    return this.usersService.update(id, body);
  }

  @Delete(':id')
  @Roles('super_admin')
  @ApiOperation({ summary: 'Delete user (soft)' })
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @Put(':id/roles')
  @Roles('super_admin', 'soc_manager')
  @ApiOperation({ summary: 'Assign roles to user' })
  assignRoles(@Param('id') id: string, @Body() body: { roleIds: string[] }) {
    return this.usersService.assignRoles(id, body.roleIds);
  }
}
