export type NotificationType =
  | "APPOINTMENT_CREATED"
  | "APPOINTMENT_UPDATED"
  | "APPOINTMENT_CANCELLED"
  | "APPOINTMENT_CONFIRMED"
  | "APPOINTMENT_CHECKED_IN"
  | "APPOINTMENT_COMPLETED"
  | "APPOINTMENT_NO_SHOW"
  | "APPOINTMENT_REMINDER"
  | "GENERAL";

export interface Notification {
  id: number;

  userId: number;

  type: NotificationType;

  title: string;

  message: string;

  isRead: boolean;

  entityId?: number | null;

  entityType?: string | null;

  createdAt: string;

  updatedAt: string;
}

export interface UnreadCountResponse {
  count: number;
}

export interface MarkAllAsReadResponse {
  message: string;

  count: number;
}

export interface DeleteNotificationResponse {
  message: string;
}

