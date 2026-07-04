import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { QueueService } from '@app/queue';
import { PaginationDto, PaginationMeta } from '@app/common/dto';

@Injectable()
export class SoarService {
  private readonly logger = new Logger(SoarService.name);
  constructor(private readonly prisma: PrismaService, private readonly queue: QueueService) {}

  // ─── Playbooks ─────────────────────────────────────────
  async findAllPlaybooks(query: PaginationDto) {
    const where = { deletedAt: null as any };
    const [data, total] = await Promise.all([
      this.prisma.playbook.findMany({ where, skip: query.skip, take: query.limit, include: { _count: { select: { steps: true, executions: true } } } }),
      this.prisma.playbook.count({ where }),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async findOnePlaybook(id: string) {
    const pb = await this.prisma.playbook.findFirst({ where: { id, deletedAt: null }, include: { steps: { orderBy: { order: 'asc' } }, executions: { orderBy: { createdAt: 'desc' }, take: 10 } } });
    if (!pb) throw new NotFoundException('Playbook not found');
    return pb;
  }

  async createPlaybook(data: any) { return this.prisma.playbook.create({ data }); }
  async updatePlaybook(id: string, data: any) { await this.findOnePlaybook(id); return this.prisma.playbook.update({ where: { id }, data }); }
  async deletePlaybook(id: string) { await this.findOnePlaybook(id); await this.prisma.playbook.update({ where: { id }, data: { deletedAt: new Date() } }); return { message: 'Playbook deleted' }; }

  // ─── Automation Rules ──────────────────────────────────
  async findAllRules() { return this.prisma.automationRule.findMany({ orderBy: { priority: 'desc' } }); }
  async createRule(data: any) { return this.prisma.automationRule.create({ data }); }
  async updateRule(id: string, data: any) { return this.prisma.automationRule.update({ where: { id }, data }); }

  // ─── Workflow Execution ────────────────────────────────
  async executePlaybook(playbookId: string, triggeredBy: string, triggerData?: any) {
    const playbook = await this.findOnePlaybook(playbookId);
    const execution = await this.prisma.workflowExecution.create({
      data: { playbookId, triggeredBy, triggerData, status: 'pending', startedAt: new Date() },
    });

    // Queue for background execution
    await this.queue.addJob('workflow_execution', { executionId: execution.id, playbookId, steps: playbook.steps });

    return execution;
  }

  async getExecutions(playbookId: string) {
    return this.prisma.workflowExecution.findMany({
      where: { playbookId }, orderBy: { createdAt: 'desc' }, take: 50,
    });
  }

  async getExecution(id: string) {
    const exec = await this.prisma.workflowExecution.findUnique({ where: { id }, include: { playbook: true } });
    if (!exec) throw new NotFoundException('Execution not found');
    return exec;
  }

  async cancelExecution(id: string) {
    return this.prisma.workflowExecution.update({ where: { id }, data: { status: 'cancelled', completedAt: new Date() } });
  }
}
