import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

declare const process: any;


const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // ─── 1. Clean Database (Truncate/Delete) ───────────────────
  console.log('🧹 Cleaning old database records...');
  await prisma.rolePermission.deleteMany({});
  await prisma.userRole.deleteMany({});
  await prisma.userTeam.deleteMany({});
  await prisma.session.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.analystNote.deleteMany({});
  await prisma.comment.deleteMany({});
  await prisma.caseTask.deleteMany({});
  await prisma.caseTimeline.deleteMany({});
  await prisma.evidence.deleteMany({});
  await prisma.attachment.deleteMany({});
  await prisma.case.deleteMany({});
  await prisma.incidentTimeline.deleteMany({});
  await prisma.alertTimeline.deleteMany({});
  await prisma.alertAsset.deleteMany({});
  await prisma.incidentAsset.deleteMany({});
  await prisma.alertTechnique.deleteMany({});
  await prisma.incidentTechnique.deleteMany({});
  await prisma.alert.deleteMany({});
  await prisma.incident.deleteMany({});
  await prisma.assetVulnerability.deleteMany({});
  await prisma.vulnerability.deleteMany({});
  await prisma.asset.deleteMany({});
  await prisma.playbookStep.deleteMany({});
  await prisma.playbook.deleteMany({});
  await prisma.automationRule.deleteMany({});
  await prisma.savedQuery.deleteMany({});
  await prisma.securityLog.deleteMany({});
  await prisma.logAlertRule.deleteMany({});
  await prisma.complianceAssessment.deleteMany({});
  await prisma.complianceControl.deleteMany({});
  await prisma.complianceFramework.deleteMany({});
  await prisma.threatIntelIOC.deleteMany({});
  await prisma.campaign.deleteMany({});
  await prisma.threatActor.deleteMany({});
  await prisma.malwareSample.deleteMany({});
  await prisma.mitreAttackTechnique.deleteMany({});
  await prisma.mitreAttackTactic.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.team.deleteMany({});
  await prisma.department.deleteMany({});
  await prisma.role.deleteMany({});
  await prisma.permission.deleteMany({});

  // ─── 2. Seed Permissions ──────────────────────────────────
  console.log('🔑 Seeding permissions...');
  const modules = [
    'users', 'roles', 'alerts', 'incidents', 'cases', 'assets',
    'dashboard', 'reports', 'compliance', 'threat_intel',
    'threat_hunting', 'playbooks', 'automation', 'logs', 'notifications', 'vulnerabilities'
  ];
  const actions = ['create', 'read', 'update', 'delete', 'manage', 'export', 'assign', 'escalate'];

  const permissionsList: { id: string; name: string; displayName: string; module: string; action: string }[] = [];

  for (const mod of modules) {
    for (const act of actions) {
      permissionsList.push({
        id: uuidv4(),
        name: `${mod}:${act}`,
        displayName: `${act.toUpperCase()} ${mod.toUpperCase()}`,
        module: mod,
        action: act,
      });
    }
  }

  await prisma.permission.createMany({ data: permissionsList });
  const allPermissions = await prisma.permission.findMany();

  // ─── 3. Seed Roles ────────────────────────────────────────
  console.log('👥 Seeding roles...');
  const rolesData = [
    { name: 'super_admin', displayName: 'Super Administrator', description: 'Full access to all platform resources', level: 100 },
    { name: 'soc_manager', displayName: 'SOC Manager', description: 'Manages SOC operations, alerts, playbooks and reports', level: 80 },
    { name: 'soc_analyst_l1', displayName: 'SOC Analyst L1', description: 'Triages alerts and performs initial investigations', level: 20 },
    { name: 'soc_analyst_l2', displayName: 'SOC Analyst L2', description: 'Handles escalated alerts and deep investigations', level: 40 },
    { name: 'soc_analyst_l3', displayName: 'SOC Analyst L3', description: 'Advanced threat analysis and incident handling', level: 60 },
    { name: 'threat_hunter', displayName: 'Threat Hunter', description: 'Proactively hunts for indicators of compromise', level: 50 },
    { name: 'incident_responder', displayName: 'Incident Responder', description: 'Handles active critical incidents and containment', level: 70 },
    { name: 'compliance_officer', displayName: 'Compliance Officer', description: 'Manages compliance reviews and audit logs', level: 30 },
    { name: 'viewer', displayName: 'Viewer', description: 'Read-only access to basic dashboards', level: 10 },
  ];

  const createdRoles = await Promise.all(
    rolesData.map(role => prisma.role.create({ data: { ...role, isSystem: true } }))
  );

  const superAdminRole = createdRoles.find((r: any) => r.name === 'super_admin')!;
  const managerRole = createdRoles.find((r: any) => r.name === 'soc_manager')!;
  const analystL1Role = createdRoles.find((r: any) => r.name === 'soc_analyst_l1')!;

  // ─── 4. Link Roles to Permissions ─────────────────────────
  console.log('🔗 Linking roles to permissions...');
  // Super Admin gets all permissions
  await prisma.rolePermission.createMany({
    data: allPermissions.map((p: any) => ({ roleId: superAdminRole.id, permissionId: p.id })),
  });

  // SOC Manager gets most permissions except role management deletes
  const managerPermissions = allPermissions.filter((p: any) => !p.name.startsWith('roles:delete'));
  await prisma.rolePermission.createMany({
    data: managerPermissions.map((p: any) => ({ roleId: managerRole.id, permissionId: p.id })),
  });

  // L1 Analyst gets read on all, and create/update on alerts/logs
  const l1Permissions = allPermissions.filter((p: any) => 
    p.action === 'read' || 
    p.name.startsWith('alerts:') || 
    p.name.startsWith('logs:')
  );
  await prisma.rolePermission.createMany({
    data: l1Permissions.map((p: any) => ({ roleId: analystL1Role.id, permissionId: p.id })),
  });

  // ─── 5. Seed Departments & Teams ─────────────────────────
  console.log('🏢 Seeding departments & teams...');
  const deptSoc = await prisma.department.create({ data: { name: 'Security Operations', description: 'Core SOC and incident operations' } });
  const deptCompliance = await prisma.department.create({ data: { name: 'Risk & Compliance', description: 'Assesses framework metrics' } });

  const teamIr = await prisma.team.create({ data: { name: 'Incident Response Team', description: 'Handles P0/P1 compromises', departmentId: deptSoc.id } });
  const teamHunting = await prisma.team.create({ data: { name: 'Threat Hunting Team', description: 'Proactive hunting tasks', departmentId: deptSoc.id } });

  // ─── 6. Seed Users ────────────────────────────────────────
  console.log('👤 Seeding users...');
  const passwordHash = await bcrypt.hash('SecureP@ss123', 12);

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@socplatform.local',
      password: passwordHash,
      firstName: 'System',
      lastName: 'Administrator',
      isEmailVerified: true,
      departmentId: deptSoc.id,
      userRoles: { create: { roleId: superAdminRole.id } },
    },
  });

  const analystUser = await prisma.user.create({
    data: {
      email: 'analyst@socplatform.local',
      password: passwordHash,
      firstName: 'Sarah',
      lastName: 'Connor',
      isEmailVerified: true,
      departmentId: deptSoc.id,
      userRoles: { create: { roleId: analystL1Role.id } },
      userTeams: { create: { teamId: teamIr.id, role: 'member' } },
    },
  });

  // ─── 7. Seed Assets ───────────────────────────────────────
  console.log('💻 Seeding assets...');
  const assetsData = [
    { name: 'dc-primary.corp.local', type: 'server', hostname: 'dc-primary', ipAddress: '10.0.1.10', os: 'Windows Server 2022', criticality: 'critical' },
    { name: 'web-prod-01', type: 'server', hostname: 'web-prod-01', ipAddress: '10.0.2.15', os: 'Ubuntu 22.04', criticality: 'high' },
    { name: 'database-prod-01', type: 'database', hostname: 'db-prod', ipAddress: '10.0.3.50', os: 'RHEL 9', criticality: 'critical' },
    { name: 'firewall-perimeter', type: 'firewall', hostname: 'fw-perimeter', ipAddress: '198.51.100.1', os: 'Palo Alto PAN-OS', criticality: 'critical' },
    { name: 'workstation-ceo', type: 'endpoint', hostname: 'ws-ceo-mac', ipAddress: '10.0.5.120', os: 'macOS Sonoma', criticality: 'high' },
  ];
  const createdAssets = await Promise.all(assetsData.map(a => prisma.asset.create({ data: a })));

  // ─── 8. Seed Vulnerabilities ──────────────────────────────
  console.log('🛡️ Seeding vulnerabilities...');
  const vulnLog4j = await prisma.vulnerability.create({
    data: {
      cveId: 'CVE-2021-44228',
      title: 'Apache Log4j2 Remote Code Execution',
      description: 'Apache Log4j2 JNDI features do not protect against attacker controlled LDAP endpoints.',
      severity: 'critical',
      cvssScore: 10.0,
      recommendations: 'Upgrade to Log4j 2.15.0 or later.',
    },
  });

  const vulnStruts = await prisma.vulnerability.create({
    data: {
      cveId: 'CVE-2023-50164',
      title: 'Apache Struts Remote Code Execution',
      description: 'An attacker can perform parameter manipulation to upload a malicious file and achieve RCE.',
      severity: 'critical',
      cvssScore: 9.8,
      recommendations: 'Upgrade to Apache Struts 2.5.33 or 6.3.0.2 or later.',
    },
  });

  // Link vulnerabilities to production server
  await prisma.assetVulnerability.create({
    data: { assetId: createdAssets[1].id, vulnerabilityId: vulnStruts.id, status: 'vulnerable' },
  });

  // ─── 9. Seed Alerts ───────────────────────────────────────
  console.log('🚨 Seeding alerts...');
  const alert1 = await prisma.alert.create({
    data: {
      title: 'Brute Force Attack on Web Gateway',
      description: 'Multiple failed SSH login attempts detected from external IP 203.0.113.10',
      severity: 'high',
      status: 'open',
      source: 'syslog-gateway',
      assigneeId: analystUser.id,
      rawData: { failedAttempts: 57, user: 'root', targetIp: '10.0.2.15' },
      alertAssets: { create: { assetId: createdAssets[1].id } },
    },
  });

  const alert2 = await prisma.alert.create({
    data: {
      title: 'Suspicious Data Transfer volume',
      description: 'Host workstation-ceo transferred 15GB of zip files to rapidshare-clone.com',
      severity: 'medium',
      status: 'open',
      source: 'zeek-nids',
      rawData: { domain: 'rapidshare-clone.com', bytesTransferred: 16106127360, mimeType: 'application/zip' },
      alertAssets: { create: { assetId: createdAssets[4].id } },
    },
  });

  // ─── 10. Seed Incidents ───────────────────────────────────
  console.log('🔥 Seeding incidents...');
  const incident = await prisma.incident.create({
    data: {
      title: 'Potential Compromise of Web Production Server',
      description: 'Correlated brute force attacks and strange outbound requests indicate active compromised host.',
      severity: 'high',
      status: 'investigating',
      priority: 'high',
      category: 'unauthorized_access',
      assigneeId: analystUser.id,
      creatorId: adminUser.id,
      alerts: { connect: { id: alert1.id } },
      incidentAssets: { create: { assetId: createdAssets[1].id, role: 'affected' } },
    },
  });

  // Add timeline entry
  await prisma.incidentTimeline.create({
    data: { incidentId: incident.id, action: 'triage', details: 'Incident opened and assigned to Sarah Connor', userId: adminUser.id },
  });

  // ─── 11. Seed Threat Intelligence IOCs ────────────────────
  console.log('🔬 Seeding threat intelligence IOCs...');
  await prisma.threatIntelIOC.create({
    data: { type: 'ip', value: '203.0.113.10', confidence: 95, severity: 'critical', description: 'Active brute force scanner originating from Russian subnet.' },
  });
  await prisma.threatIntelIOC.create({
    data: { type: 'domain', value: 'rapidshare-clone.com', confidence: 80, severity: 'high', description: 'Malicious exfiltration portal masquerading as filesharing host.' },
  });

  // ─── 12. Seed Compliance Frameworks ──────────────────────
  console.log('📜 Seeding compliance frameworks...');
  const fwSoc2 = await prisma.complianceFramework.create({
    data: { name: 'SOC 2 Type II', description: 'System and Organization Controls Trust Services Criteria' },
  });

  const controlCc6 = await prisma.complianceControl.create({
    data: {
      frameworkId: fwSoc2.id,
      controlId: 'CC6.1',
      title: 'Access Control Logic',
      description: 'The entity restricts logical access to system components, data, and physical facilities.',
      category: 'Logical Access',
    },
  });

  await prisma.complianceAssessment.create({
    data: { controlId: controlCc6.id, status: 'compliant', notes: 'MFA enabled on all SSH and cloud endpoints.', assessedBy: adminUser.id },
  });

  // ─── 13. Seed Playbooks ───────────────────────────────────
  console.log('🤖 Seeding playbooks...');
  const playbook = await prisma.playbook.create({
    data: {
      name: 'Host Compromise Playbook',
      description: 'Standard workflow for isolating hosts showing indications of compromise',
      triggerType: 'incident',
      definition: { steps: 3 },
      createdBy: adminUser.id,
      steps: {
        create: [
          { order: 1, name: 'Request Approval to Isolate Host', type: 'approval', config: { approverRole: 'soc_manager' } },
          { order: 2, name: 'Trigger Asset Isolation API', type: 'action', config: { target: 'EDR-isolate' } },
          { order: 3, name: 'Notify System Admin', type: 'notification', config: { channels: ['slack', 'email'] } },
        ],
      },
    },
  });

  // ─── 14. Seed Security Logs (SIEM) ────────────────────────
  console.log('📊 Seeding security logs...');
  const logsCount = 200;
  const logsList: any[] = [];
  const eventTypes = ['auth_failed', 'auth_success', 'dns_query', 'file_modify', 'network_flow'];
  const severities = ['info', 'low', 'medium', 'high'];

  for (let i = 0; i < logsCount; i++) {
    const et = eventTypes[i % eventTypes.length];
    const sev = severities[i % severities.length];
    logsList.push({
      timestamp: new Date(Date.now() - i * 60000),
      source: 'firewall-perimeter',
      sourceIp: '198.51.100.55',
      destIp: '10.0.2.15',
      eventType: et,
      severity: sev,
      message: `System message logic event ${i} for type ${et} with status code 200`,
      rawLog: JSON.stringify({ eventIndex: i, status: 'processed', service: 'seeding' }),
    });
  }

  await prisma.securityLog.createMany({ data: logsList });

  console.log('✅ Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Database seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
