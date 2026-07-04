import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { ConfigService } from '@nestjs/config';
import { PaginationDto, PaginationMeta } from '@app/common/dto';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService) {}

  async findAll(userId: string, query: PaginationDto) {
    const where = { userId };
    const [data, total, unread] = await Promise.all([
      this.prisma.notification.findMany({ where, skip: query.skip, take: query.limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({ where: { userId, isRead: false } }),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit), unreadCount: unread };
  }

  async create(data: { userId: string; type: string; title: string; message: string; channel?: string; link?: string }) {
    const notification = await this.prisma.notification.create({ data: { ...data, channel: data.channel || 'in_app' } });
    // TODO: Push via WebSocket, send email/slack/teams based on channel
    return notification;
  }

  async markAsRead(id: string, userId: string) {
    return this.prisma.notification.updateMany({ where: { id, userId }, data: { isRead: true, readAt: new Date() } });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true, readAt: new Date() } });
  }

  async getUnreadCount(userId: string) {
    return { count: await this.prisma.notification.count({ where: { userId, isRead: false } }) };
  }

  async delete(id: string, userId: string) {
    await this.prisma.notification.deleteMany({ where: { id, userId } });
    return { message: 'Notification deleted' };
  }

  // ─── Send to External Channels ─────────────────────────
  async sendSlack(message: string) {
    const webhookUrl = this.config.get('SLACK_WEBHOOK_URL');
    if (!webhookUrl) return;
    try {
      await fetch(webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: message }) });
    } catch (e: any) { this.logger.error(`Slack notification failed: ${e.message}`); }
  }

  async sendTeams(message: string) {
    const webhookUrl = this.config.get('TEAMS_WEBHOOK_URL');
    if (!webhookUrl) return;
    try {
      await fetch(webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: message }) });
    } catch (e: any) { this.logger.error(`Teams notification failed: ${e.message}`); }
  }

  async sendWebhook(url: string, data: any) {
    try {
      await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    } catch (e: any) { this.logger.error(`Webhook failed: ${e.message}`); }
  }
}
