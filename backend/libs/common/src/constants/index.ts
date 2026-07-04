// ─── Role Constants ──────────────────────────────────────
export enum RoleName {
  SUPER_ADMIN = 'super_admin',
  SOC_MANAGER = 'soc_manager',
  SOC_ANALYST_L1 = 'soc_analyst_l1',
  SOC_ANALYST_L2 = 'soc_analyst_l2',
  SOC_ANALYST_L3 = 'soc_analyst_l3',
  THREAT_HUNTER = 'threat_hunter',
  INCIDENT_RESPONDER = 'incident_responder',
  COMPLIANCE_OFFICER = 'compliance_officer',
  VIEWER = 'viewer',
}

// ─── Permission Modules ──────────────────────────────────
export enum PermissionModule {
  USERS = 'users',
  ROLES = 'roles',
  ALERTS = 'alerts',
  INCIDENTS = 'incidents',
  CASES = 'cases',
  ASSETS = 'assets',
  DASHBOARD = 'dashboard',
  REPORTS = 'reports',
  COMPLIANCE = 'compliance',
  THREAT_INTEL = 'threat_intel',
  THREAT_HUNTING = 'threat_hunting',
  PLAYBOOKS = 'playbooks',
  AUTOMATION = 'automation',
  LOGS = 'logs',
  NOTIFICATIONS = 'notifications',
  SETTINGS = 'settings',
  VULNERABILITIES = 'vulnerabilities',
}

// ─── Permission Actions ──────────────────────────────────
export enum PermissionAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  MANAGE = 'manage', // full access
  EXPORT = 'export',
  ASSIGN = 'assign',
  ESCALATE = 'escalate',
}

// ─── Alert Severity ──────────────────────────────────────
export enum AlertSeverity {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
  INFO = 'info',
}

// ─── Alert Status ────────────────────────────────────────
export enum AlertStatus {
  OPEN = 'open',
  INVESTIGATING = 'investigating',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
  SUPPRESSED = 'suppressed',
}

// ─── Incident Status ─────────────────────────────────────
export enum IncidentStatus {
  OPEN = 'open',
  INVESTIGATING = 'investigating',
  CONTAINED = 'contained',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
}

// ─── Case Status ─────────────────────────────────────────
export enum CaseStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  PENDING = 'pending',
  CLOSED = 'closed',
}

// ─── Asset Types ─────────────────────────────────────────
export enum AssetType {
  SERVER = 'server',
  ENDPOINT = 'endpoint',
  FIREWALL = 'firewall',
  ROUTER = 'router',
  CLOUD = 'cloud',
  APPLICATION = 'application',
  DATABASE = 'database',
  CONTAINER = 'container',
}

// ─── Asset Status ────────────────────────────────────────
export enum AssetStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DECOMMISSIONED = 'decommissioned',
  MAINTENANCE = 'maintenance',
}

// ─── Notification Channels ───────────────────────────────
export enum NotificationChannel {
  IN_APP = 'in_app',
  EMAIL = 'email',
  SLACK = 'slack',
  TEAMS = 'teams',
  WEBHOOK = 'webhook',
}

// ─── Compliance Frameworks ───────────────────────────────
export enum ComplianceFrameworkName {
  ISO_27001 = 'ISO 27001',
  SOC_2 = 'SOC 2',
  PCI_DSS = 'PCI DSS',
  HIPAA = 'HIPAA',
  GDPR = 'GDPR',
  NIST = 'NIST',
}

// ─── Workflow Status ─────────────────────────────────────
export enum WorkflowStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

// ─── Auth Constants ──────────────────────────────────────
export const AUTH_CONSTANTS = {
  BCRYPT_ROUNDS: 12,
  ACCESS_TOKEN_EXPIRY: '15m',
  REFRESH_TOKEN_EXPIRY: '7d',
  EMAIL_VERIFY_EXPIRY: '24h',
  RESET_PASSWORD_EXPIRY: '1h',
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
} as const;

// ─── Redis Keys ──────────────────────────────────────────
export const REDIS_KEYS = {
  TOKEN_BLACKLIST: 'token:blacklist:',
  SESSION: 'session:',
  DASHBOARD_CACHE: 'dashboard:cache:',
  RATE_LIMIT: 'rate_limit:',
  USER_CACHE: 'user:cache:',
  ALERT_COUNT: 'alert:count:',
} as const;

// ─── RabbitMQ ────────────────────────────────────────────
export const RABBITMQ_QUEUES = {
  AI_THREAT_DETECTION: 'ai.threat.detection',
  AI_LOG_ANALYSIS: 'ai.log.analysis',
  AI_INCIDENT_SUMMARY: 'ai.incident.summary',
  AI_MALWARE: 'ai.malware',
  AI_ROOT_CAUSE: 'ai.root.cause',
  AI_RISK_PREDICTION: 'ai.risk.prediction',
  NOTIFICATION: 'notification',
  REPORT_GENERATION: 'report.generation',
  LOG_PROCESSING: 'log.processing',
} as const;

// ─── Pagination Defaults ─────────────────────────────────
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;
