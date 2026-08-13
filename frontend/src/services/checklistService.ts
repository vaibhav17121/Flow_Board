import { api } from "@/services/api";
import type { Checklist, ChecklistItem } from "@/types";

export const checklistService = {
  create: (cardId: string, title = "Checklist") =>
    api.post<Checklist>(`/cards/${cardId}/checklists`, { title }).then((r) => r.data),
  remove: (checklistId: string) => api.delete(`/checklists/${checklistId}`),
  addItem: (checklistId: string, text: string) =>
    api.post<ChecklistItem>(`/checklists/${checklistId}/items`, { text }).then((r) => r.data),
  updateItem: (itemId: string, payload: Partial<{ text: string; is_complete: boolean }>) =>
    api.patch<ChecklistItem>(`/checklist-items/${itemId}`, payload).then((r) => r.data),
  removeItem: (itemId: string) => api.delete(`/checklist-items/${itemId}`),
};
