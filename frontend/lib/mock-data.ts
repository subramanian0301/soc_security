// Mock data for SOC Automation Platform

export const kpiData = {
  securityScore: 87,
  activeThreats: 24,
  criticalAlerts: 7,
  openIncidents: 42,
  assetsMonitored: 1847,
  endpointsOnline: 1623,
  endpointsOffline: 224,
}

export const threatTrendData = [
  { time: '00:00', threats: 12, blocked: 10, alerts: 8 },
  { time: '02:00', threats: 8, blocked: 7, alerts: 5 },
  { time: '04:00', threats: 5, blocked: 5, alerts: 2 },
  { time: '06:00', threats: 15, blocked: 13, alerts: 9 },
  { time: '08:00', threats: 32, blocked: 28, alerts: 18 },
  { time: '10:00', threats: 45, blocked: 40, alerts: 27 },
  { time: '12:00', threats: 38, blocked: 34, alerts: 22 },
  { time: '14:00', threats: 52, blocked: 46, alerts: 31 },
  { time: '16:00', threats: 47, blocked: 41, alerts: 28 },
  { time: '18:00', threats: 35, blocked: 30, alerts: 20 },
  { time: '20:00', threats: 29, blocked: 25, alerts: 16 },
  { time: '22:00', threats: 18, blocked: 15, alerts: 11 },
]

export const alertSeverityData = [
  { name: 'Critical', value: 7, color: '#ef4444' },
  { name: 'High', value: 18, color: '#f97316' },
  { name: 'Medium', value: 34, color: '#eab308' },
  { name: 'Low', value: 56, color: '#22c55e' },
  { name: 'Info', value: 89, color: '#3b82f6' },
]

export const recentAlerts = [
  {
    id: 'ALT-001',
    severity: 'critical',
    title: 'Ransomware Activity Detected',
    source: '192.168.1.45',
    time: '2 min ago',
    status: 'open',
    category: 'Malware',
  },
  {
    id: 'ALT-002',
    severity: 'high',
    title: 'Brute Force Attack — SSH',
    source: '10.0.0.23',
    time: '8 min ago',
    status: 'investigating',
    category: 'Authentication',
  },
  {
    id: 'ALT-003',
    severity: 'high',
    title: 'Data Exfiltration Attempt',
    source: '172.16.0.12',
    time: '15 min ago',
    status: 'open',
    category: 'DLP',
  },
  {
    id: 'ALT-004',
    severity: 'medium',
    title: 'Suspicious PowerShell Execution',
    source: 'WORKSTATION-042',
    time: '23 min ago',
    status: 'resolved',
    category: 'Endpoint',
  },
  {
    id: 'ALT-005',
    severity: 'medium',
    title: 'Lateral Movement Detected',
    source: '10.0.1.87',
    time: '31 min ago',
    status: 'investigating',
    category: 'Network',
  },
  {
    id: 'ALT-006',
    severity: 'low',
    title: 'Failed Login Attempts',
    source: 'user@domain.com',
    time: '45 min ago',
    status: 'resolved',
    category: 'Authentication',
  },
]

export const incidents = [
  {
    id: 'INC-2024-0847',
    title: 'Ransomware Campaign — Finance Dept',
    severity: 'critical',
    status: 'active',
    assignee: 'Sarah Chen',
    created: '2024-01-15 09:23',
    updated: '2 min ago',
    assets: 12,
    alerts: 47,
    description: 'Suspected ransomware activity affecting finance workstations. Multiple encrypted files detected.',
    mitre: ['T1486', 'T1489', 'T1490'],
    tags: ['ransomware', 'finance', 'urgent'],
  },
  {
    id: 'INC-2024-0846',
    title: 'APT Lateral Movement — DMZ',
    severity: 'high',
    status: 'investigating',
    assignee: 'Marcus Williams',
    created: '2024-01-15 07:45',
    updated: '18 min ago',
    assets: 8,
    alerts: 23,
    description: 'Advanced persistent threat actor detected moving laterally through DMZ infrastructure.',
    mitre: ['T1021', 'T1076', 'T1570'],
    tags: ['apt', 'lateral-movement', 'dmz'],
  },
  {
    id: 'INC-2024-0845',
    title: 'Data Exfiltration — Customer DB',
    severity: 'high',
    status: 'contained',
    assignee: 'Aisha Patel',
    created: '2024-01-14 22:10',
    updated: '1 hr ago',
    assets: 3,
    alerts: 15,
    description: 'Unauthorized access to customer database with suspected data exfiltration via cloud storage.',
    mitre: ['T1041', 'T1537'],
    tags: ['exfiltration', 'database', 'cloud'],
  },
  {
    id: 'INC-2024-0844',
    title: 'Phishing Campaign — Executive Targets',
    severity: 'medium',
    status: 'resolved',
    assignee: 'James Rodriguez',
    created: '2024-01-14 14:30',
    updated: '3 hr ago',
    assets: 5,
    alerts: 9,
    description: 'Targeted phishing campaign against C-suite executives with credential harvesting payload.',
    mitre: ['T1566', 'T1598'],
    tags: ['phishing', 'executives', 'social-engineering'],
  },
  {
    id: 'INC-2024-0843',
    title: 'Cryptominer on Cloud Servers',
    severity: 'medium',
    status: 'resolved',
    assignee: 'Emma Thompson',
    created: '2024-01-14 10:15',
    updated: '5 hr ago',
    assets: 6,
    alerts: 12,
    description: 'Unauthorized cryptocurrency mining software deployed on cloud infrastructure.',
    mitre: ['T1496'],
    tags: ['cryptomining', 'cloud', 'resource-hijacking'],
  },
]

export const liveEvents = [
  { id: 1, time: '14:23:01', level: 'CRIT', source: '192.168.1.45', event: 'Ransomware file encryption started — C:\\Users\\jsmith\\Documents' },
  { id: 2, time: '14:22:58', level: 'HIGH', source: '10.0.0.23', event: 'SSH brute force — 847 attempts in 60 seconds from 45.88.12.34' },
  { id: 3, time: '14:22:45', level: 'HIGH', source: 'FW-EDGE-01', event: 'Blocked outbound connection to known C2 server 185.220.101.42' },
  { id: 4, time: '14:22:33', level: 'MED', source: 'WORKSTATION-042', event: 'PowerShell bypass execution policy detected — encoded payload' },
  { id: 5, time: '14:22:21', level: 'MED', source: '172.16.0.12', event: 'DNS query for suspicious domain malware-c2-domain[.]xyz' },
  { id: 6, time: '14:22:09', level: 'INFO', source: 'SIEM-CORE', event: 'Correlation rule triggered: Multi-stage attack pattern identified' },
  { id: 7, time: '14:21:57', level: 'LOW', source: 'AD-SERVER-01', event: 'Failed login attempt — user: administrator from 10.0.0.99' },
  { id: 8, time: '14:21:45', level: 'INFO', source: 'SOAR', event: 'Automated playbook executed: IP Block & Endpoint Isolation' },
]

export const mitreData = [
  { tactic: 'Initial Access', covered: 8, total: 12 },
  { tactic: 'Execution', covered: 10, total: 14 },
  { tactic: 'Persistence', covered: 12, total: 19 },
  { tactic: 'Privilege Escalation', covered: 9, total: 13 },
  { tactic: 'Defense Evasion', covered: 15, total: 24 },
  { tactic: 'Credential Access', covered: 11, total: 17 },
  { tactic: 'Discovery', covered: 14, total: 16 },
  { tactic: 'Lateral Movement', covered: 7, total: 9 },
  { tactic: 'Collection', covered: 6, total: 9 },
  { tactic: 'Exfiltration', covered: 8, total: 10 },
  { tactic: 'Command & Control', covered: 12, total: 16 },
  { tactic: 'Impact', covered: 9, total: 14 },
]

export const vulnerabilities = [
  { severity: 'Critical', count: 12, patchable: 9, exploitable: 5 },
  { severity: 'High', count: 48, patchable: 41, exploitable: 18 },
  { severity: 'Medium', count: 134, patchable: 118, exploitable: 23 },
  { severity: 'Low', count: 287, patchable: 256, exploitable: 8 },
]

export const complianceData = [
  { framework: 'ISO 27001', score: 94, status: 'compliant' },
  { framework: 'NIST CSF', score: 88, status: 'compliant' },
  { framework: 'SOC 2 Type II', score: 91, status: 'compliant' },
  { framework: 'GDPR', score: 96, status: 'compliant' },
  { framework: 'PCI DSS', score: 78, status: 'attention' },
  { framework: 'HIPAA', score: 82, status: 'attention' },
]

export const threatIntelFeeds = [
  { source: 'AlienVault OTX', iocs: 1247, updated: '5 min ago', status: 'active', type: 'Multi' },
  { source: 'VirusTotal', iocs: 8934, updated: '12 min ago', status: 'active', type: 'Malware' },
  { source: 'Shodan', iocs: 342, updated: '1 hr ago', status: 'active', type: 'Network' },
  { source: 'MISP Platform', iocs: 2156, updated: '30 min ago', status: 'active', type: 'Multi' },
  { source: 'Abuse.ch', iocs: 4521, updated: '8 min ago', status: 'active', type: 'Botnet' },
  { source: 'Recorded Future', iocs: 3218, updated: '2 hr ago', status: 'degraded', type: 'APT' },
]

export const playbooks = [
  { id: 'PB-001', name: 'Ransomware Response', triggers: 12, executions: 47, status: 'active', avgTime: '4.2 min', lastRun: '2 min ago' },
  { id: 'PB-002', name: 'Phishing Email Triage', triggers: 8, executions: 124, status: 'active', avgTime: '1.8 min', lastRun: '15 min ago' },
  { id: 'PB-003', name: 'Malware Containment', triggers: 6, executions: 38, status: 'active', avgTime: '6.1 min', lastRun: '1 hr ago' },
  { id: 'PB-004', name: 'Brute Force Block', triggers: 15, executions: 891, status: 'active', avgTime: '0.3 min', lastRun: '8 min ago' },
  { id: 'PB-005', name: 'DLP Alert Response', triggers: 4, executions: 22, status: 'paused', avgTime: '3.5 min', lastRun: '2 hr ago' },
  { id: 'PB-006', name: 'Endpoint Isolation', triggers: 9, executions: 56, status: 'active', avgTime: '2.1 min', lastRun: '34 min ago' },
]

export const analystActivity = [
  { analyst: 'Sarah Chen', role: 'Lead Analyst', status: 'online', incidents: 8, alerts: 23, avatar: 'SC' },
  { analyst: 'Marcus Williams', role: 'Senior Analyst', status: 'online', incidents: 5, alerts: 17, avatar: 'MW' },
  { analyst: 'Aisha Patel', role: 'Analyst', status: 'online', incidents: 6, alerts: 14, avatar: 'AP' },
  { analyst: 'James Rodriguez', role: 'Analyst', status: 'away', incidents: 3, alerts: 9, avatar: 'JR' },
  { analyst: 'Emma Thompson', role: 'Junior Analyst', status: 'online', incidents: 2, alerts: 7, avatar: 'ET' },
]

export const geographicAttacks = [
  { country: 'Russia', attacks: 347, lat: 60, lng: 90, severity: 'critical' },
  { country: 'China', attacks: 289, lat: 35, lng: 105, severity: 'high' },
  { country: 'North Korea', attacks: 156, lat: 40, lng: 127, severity: 'high' },
  { country: 'Iran', attacks: 134, lat: 32, lng: 53, severity: 'medium' },
  { country: 'Brazil', attacks: 89, lat: -15, lng: -47, severity: 'medium' },
  { country: 'Romania', attacks: 67, lat: 46, lng: 25, severity: 'low' },
  { country: 'India', attacks: 54, lat: 20, lng: 77, severity: 'low' },
]

export const iocDatabase = [
  { type: 'IP', value: '185.220.101.42', threat: 'C2 Server', confidence: 95, lastSeen: '2 min ago', source: 'AlienVault' },
  { type: 'Domain', value: 'malware-c2-domain.xyz', threat: 'Malware Distribution', confidence: 88, lastSeen: '15 min ago', source: 'VirusTotal' },
  { type: 'Hash', value: 'a3f2b1c9d0e8f7a6...', threat: 'Ransomware', confidence: 99, lastSeen: '1 hr ago', source: 'MISP' },
  { type: 'URL', value: 'https://evil-phish.net/payload', threat: 'Phishing', confidence: 92, lastSeen: '30 min ago', source: 'PhishTank' },
  { type: 'Email', value: 'spear@evil-actor.com', threat: 'Spear Phishing', confidence: 76, lastSeen: '3 hr ago', source: 'ProofPoint' },
  { type: 'IP', value: '45.88.12.34', threat: 'Brute Force', confidence: 85, lastSeen: '8 min ago', source: 'Shodan' },
]

export const logEntries = [
  { id: 1, timestamp: '2024-01-15 14:23:01.234', host: 'WIN-WORKSTATION-042', level: 'ERROR', source: 'Security', event: 4625, message: 'An account failed to log on. Logon Type: 3, Account: Administrator' },
  { id: 2, timestamp: '2024-01-15 14:22:58.891', host: 'LINUX-WEB-01', level: 'WARN', source: 'sshd', event: null, message: 'Invalid user admin from 45.88.12.34 port 52341' },
  { id: 3, timestamp: '2024-01-15 14:22:45.120', host: 'FW-EDGE-01', level: 'CRIT', source: 'Firewall', event: null, message: 'BLOCK outbound TCP 172.16.0.12:4444 -> 185.220.101.42:443 [C2 Match]' },
  { id: 4, timestamp: '2024-01-15 14:22:33.567', host: 'WIN-WORKSTATION-042', level: 'WARN', source: 'Sysmon', event: 1, message: 'Process Create: powershell.exe -EncodedCommand JABjAGwAaQBlAG4AdAA...' },
  { id: 5, timestamp: '2024-01-15 14:22:21.003', host: 'DNS-SERVER-01', level: 'INFO', source: 'DNS', event: null, message: 'Query: malware-c2-domain.xyz A 172.16.0.12 [BLOCKED - Threat Intel]' },
  { id: 6, timestamp: '2024-01-15 14:22:09.445', host: 'AD-SERVER-01', level: 'INFO', source: 'Security', event: 4740, message: 'A user account was locked out. Account: jsmith@company.com' },
  { id: 7, timestamp: '2024-01-15 14:21:57.789', host: 'EXCHANGE-01', level: 'WARN', source: 'Exchange', event: null, message: 'Suspicious email attachment blocked: invoice_urgent.exe from phishing@evil.com' },
  { id: 8, timestamp: '2024-01-15 14:21:45.234', host: 'SIEM-CORE', level: 'INFO', source: 'Correlation', event: null, message: 'Rule fired: Multi-stage attack pattern. Correlated 47 events across 8 hosts' },
]

export const cveData = [
  { id: 'CVE-2024-0847', cvss: 9.8, product: 'Apache Log4j', description: 'Remote code execution via JNDI injection', published: '2024-01-10', exploited: true },
  { id: 'CVE-2024-0723', cvss: 8.6, product: 'OpenSSL 3.x', description: 'Buffer overflow in RSA key generation', published: '2024-01-08', exploited: false },
  { id: 'CVE-2024-0612', cvss: 7.5, product: 'Windows Server 2019', description: 'Privilege escalation via named pipe impersonation', published: '2024-01-05', exploited: true },
  { id: 'CVE-2024-0598', cvss: 9.1, product: 'Cisco IOS XE', description: 'Authentication bypass in web UI', published: '2024-01-03', exploited: true },
  { id: 'CVE-2024-0534', cvss: 6.8, product: 'VMware vSphere', description: 'SSRF in vCenter Server management interface', published: '2024-01-01', exploited: false },
]

export const notifications = [
  { id: 1, type: 'threat', title: 'Critical Threat Detected', message: 'Ransomware activity on WORKSTATION-042', time: '2 min ago', read: false, severity: 'critical' },
  { id: 2, type: 'incident', title: 'Incident Updated', message: 'INC-2024-0847 escalated to Critical', time: '8 min ago', read: false, severity: 'high' },
  { id: 3, type: 'automation', title: 'Playbook Executed', message: 'Ransomware Response PB completed in 4.2 min', time: '15 min ago', read: false, severity: 'info' },
  { id: 4, type: 'mention', title: 'You were mentioned', message: 'Sarah Chen mentioned you in INC-2024-0845', time: '32 min ago', read: true, severity: 'info' },
  { id: 5, type: 'system', title: 'SIEM Rule Updated', message: 'Correlation rule "APT Campaign Detect" updated', time: '1 hr ago', read: true, severity: 'low' },
  { id: 6, type: 'threat', title: 'New CVE Published', message: 'CVE-2024-0847 CVSS 9.8 affects your assets', time: '2 hr ago', read: true, severity: 'high' },
]

export const weeklyStats = [
  { day: 'Mon', incidents: 8, alerts: 145, blocked: 892 },
  { day: 'Tue', incidents: 12, alerts: 189, blocked: 1023 },
  { day: 'Wed', incidents: 6, alerts: 112, blocked: 756 },
  { day: 'Thu', incidents: 15, alerts: 234, blocked: 1456 },
  { day: 'Fri', incidents: 19, alerts: 287, blocked: 1789 },
  { day: 'Sat', incidents: 4, alerts: 67, blocked: 423 },
  { day: 'Sun', incidents: 3, alerts: 45, blocked: 312 },
]
