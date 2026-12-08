// Matches the current NestJS AuditLogsService response.
export interface AuditLogUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string | null;
  role: string;
}

export interface AuditLog {
  id: number;
  userId: number | null;
  action: string;
  entity: string;
  entityId: number | null;
  description: string | null;
  ipAddress: string | null;
  createdAt: string;
  user?: AuditLogUser | null;
}
