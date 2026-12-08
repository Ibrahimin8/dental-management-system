export interface ApiError {
  status?: number;
  data?: {
    message?: string | string[];
    error?: string;
    statusCode?: number;
  };
}

export type Status =
  | "ACTIVE"
  | "INACTIVE"
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED";