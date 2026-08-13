import { api } from "@/services/api";
import type { Notification } from "@/types";

export const notificationService = {
  list: (limit = 30) => api.get<Notification[]>("/notifications", { params: { limit } }).then((r) => r.data),
  unreadCount: () => api.get<{ count: number }>("/notifications/unread-count").then((r) => r.data),
  markRead: (id: string) => api.post<Notification>(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.post("/notifications/read-all"),
};
