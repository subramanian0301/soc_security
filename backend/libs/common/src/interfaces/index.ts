// ─── Authenticated User Interface ────────────────────────
export interface IAuthenticatedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  permissions: string[];
  isActive: boolean;
}

// ─── JWT Payload ─────────────────────────────────────────
export interface IJwtPayload {
  sub: string;
  email: string;
  roles: string[];
  permissions: string[];
  type: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

// ─── Paginated Result ────────────────────────────────────
export interface IPaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// ─── Service Response ────────────────────────────────────
export interface IServiceResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

// ─── WebSocket Events ────────────────────────────────────
export interface IWebSocketEvent {
  event: string;
  data: any;
  room?: string;
  userId?: string;
}

// ─── Audit Log Entry ─────────────────────────────────────
export interface IAuditLogEntry {
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}
