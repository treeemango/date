export type NotificationLevel = "info" | "success" | "warning" | "error";

export interface NotificationPayload {
  id?: string;
  title: string;
  body?: string;
  level?: NotificationLevel;
  data?: Record<string, unknown>;
  createdAt?: string;
}

export function makeId(prefix = "n_") {
  return prefix + Math.random().toString(36).slice(2, 9);
}
