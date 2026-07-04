import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { PaginationDto } from '@app/common/dto';
import { CurrentUser } from '@app/common/decorators';

@ApiTags('Notifications') @Controller('notifications') @UseGuards(AuthGuard('jwt')) @ApiBearerAuth('JWT-auth')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get() @ApiOperation({ summary: 'List notifications' })
  findAll(@CurrentUser('id') userId: string, @Query() q: PaginationDto) { return this.service.findAll(userId, q); }

  @Get('unread-count') @ApiOperation({ summary: 'Get unread count' })
  unreadCount(@CurrentUser('id') userId: string) { return this.service.getUnreadCount(userId); }

  @Put(':id/read') @ApiOperation({ summary: 'Mark as read' })
  markAsRead(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.markAsRead(id, userId); }

  @Put('read-all') @ApiOperation({ summary: 'Mark all as read' })
  markAllAsRead(@CurrentUser('id') userId: string) { return this.service.markAllAsRead(userId); }

  @Delete(':id') @ApiOperation({ summary: 'Delete notification' })
  delete(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.delete(id, userId); }
}
