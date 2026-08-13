import { api } from "@/services/api";
import type { Label } from "@/types";

export const labelService = {
  list: (boardId: string) => api.get<Label[]>(`/boards/${boardId}/labels`).then((r) => r.data),
  create: (boardId: string, name: string, color: string) =>
    api.post<Label>(`/boards/${boardId}/labels`, { name, color }).then((r) => r.data),
  update: (labelId: string, payload: Partial<{ name: string; color: string }>) =>
    api.patch<Label>(`/labels/${labelId}`, payload).then((r) => r.data),
  remove: (labelId: string) => api.delete(`/labels/${labelId}`),
};
