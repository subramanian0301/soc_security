import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { QueueService } from '@app/queue';
import { PaginationDto, PaginationMeta } from '@app/common/dto';
import * as PDFDocument from 'pdfkit';
import * as ExcelJS from 'exceljs';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);
  private readonly outputDir = path.join(process.cwd(), 'uploads', 'reports');

  constructor(private readonly prisma: PrismaService, private readonly queue: QueueService) {
    if (!fs.existsSync(this.outputDir)) fs.mkdirSync(this.outputDir, { recursive: true });
  }

  async findAllTemplates() { return this.prisma.reportTemplate.findMany(); }
  async findAllGenerated(query: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.generatedReport.findMany({ skip: query.skip, take: query.limit, orderBy: { createdAt: 'desc' }, include: { template: true } }),
      this.prisma.generatedReport.count(),
    ]);
    return { data, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  async generatePDF(templateId: string, userId: string): Promise<any> {
    const template = await this.prisma.reportTemplate.findUnique({ where: { id: templateId } });
    if (!template) throw new Error('Template not found');

    const fileName = `report_${Date.now()}.pdf`;
    const filePath = path.join(this.outputDir, fileName);

    const doc = new PDFDocument();
    const writeStream = fs.createWriteStream(filePath);
    doc.pipe(writeStream);
    doc.fontSize(20).text(`SOC Platform - ${template.name}`, { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${new Date().toISOString()}`);
    doc.moveDown();
    doc.text('This is an auto-generated security report.', { align: 'left' });
    doc.moveDown();

    // Add summary data
    const [alertCount, incidentCount, assetCount] = await Promise.all([
      this.prisma.alert.count({ where: { deletedAt: null } }),
      this.prisma.incident.count({ where: { deletedAt: null } }),
      this.prisma.asset.count({ where: { deletedAt: null } }),
    ]);
    doc.text(`Total Alerts: ${alertCount}`);
    doc.text(`Total Incidents: ${incidentCount}`);
    doc.text(`Total Assets: ${assetCount}`);
    doc.end();

    await new Promise<void>((resolve) => writeStream.on('finish', resolve));
    const stats = fs.statSync(filePath);

    return this.prisma.generatedReport.create({
      data: { templateId, name: template.name, format: 'pdf', filePath, fileSize: stats.size, generatedBy: userId },
    });
  }

  async generateExcel(templateId: string, userId: string) {
    const template = await this.prisma.reportTemplate.findUnique({ where: { id: templateId } });
    if (!template) throw new Error('Template not found');

    const fileName = `report_${Date.now()}.xlsx`;
    const filePath = path.join(this.outputDir, fileName);
    const workbook = new ExcelJS.Workbook();

    // Alerts sheet
    const alertSheet = workbook.addWorksheet('Alerts');
    alertSheet.columns = [
      { header: 'Title', key: 'title', width: 40 },
      { header: 'Severity', key: 'severity', width: 12 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Created', key: 'createdAt', width: 20 },
    ];
    const alerts = await this.prisma.alert.findMany({ where: { deletedAt: null }, take: 1000, select: { title: true, severity: true, status: true, createdAt: true } });
    alerts.forEach(a => alertSheet.addRow(a));

    // Incidents sheet
    const incSheet = workbook.addWorksheet('Incidents');
    incSheet.columns = [
      { header: 'Title', key: 'title', width: 40 },
      { header: 'Severity', key: 'severity', width: 12 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Created', key: 'createdAt', width: 20 },
    ];
    const incidents = await this.prisma.incident.findMany({ where: { deletedAt: null }, take: 1000, select: { title: true, severity: true, status: true, createdAt: true } });
    incidents.forEach(i => incSheet.addRow(i));

    await workbook.xlsx.writeFile(filePath);
    const stats = fs.statSync(filePath);

    return this.prisma.generatedReport.create({
      data: { templateId, name: template.name, format: 'excel', filePath, fileSize: stats.size, generatedBy: userId },
    });
  }

  async generateCSV(data: any[], fileName: string) {
    const filePath = path.join(this.outputDir, `${fileName}_${Date.now()}.csv`);
    const header = Object.keys(data[0] || {}).join(',');
    const rows = data.map(r => Object.values(r).join(','));
    fs.writeFileSync(filePath, [header, ...rows].join('\n'));
    return { filePath, fileName };
  }

  async findAllScheduled() { return this.prisma.scheduledReport.findMany({ include: { template: true } }); }

  async createSchedule(data: any) { return this.prisma.scheduledReport.create({ data }); }
}
