import { api } from "@/services/api";
import type { Activity, Card, CardDetail, Priority } from "@/types";

export interface CardCreatePayload {
  list_id: string;
  title: string;
  description?: string;
  priority?: Priority;
  due_date?: string | null;
  start_date?: string | null;
}

export interface CardUpdatePayload {
  title?: string;
  description?: string | null;
  priority?: Priority;
  due_date?: string | null;
  start_date?: string | null;
  list_id?: string;
  position?: number;
  is_archived?: boolean;
}

export const cardService = {
  create: (payload: CardCreatePayload) => api.post<Card>("/cards", payload).then((r) => r.data),
  get: (cardId: string) => api.get<CardDetail>(`/cards/${cardId}`).then((r) => r.data),
  update: (cardId: string, payload: CardUpdatePayload) =>
    api.patch<Card>(`/cards/${cardId}`, payload).then((r) => r.data),
  move: (cardId: string, listId: string, position: number) =>
    api.patch<Card>(`/cards/${cardId}`, { list_id: listId, position }).then((r) => r.data),
  duplicate: (cardId: string) => api.post<Card>(`/cards/${cardId}/duplicate`).then((r) => r.data),
  archive: (cardId: string) => api.post<Card>(`/cards/${cardId}/archive`).then((r) => r.data),
  unarchive: (cardId: string) => api.post<Card>(`/cards/${cardId}/unarchive`).then((r) => r.data),
  remove: (cardId: string) => api.delete<{ detail: string; list_id: string; position: number }>(`/cards/${cardId}`).then((r) => r.data),
  restore: (cardId: string) => api.post<Card>(`/cards/${cardId}/restore`).then((r) => r.data),
  assignMember: (cardId: string, userId: string) =>
    api.post<Card>(`/cards/${cardId}/members`, { user_id: userId }).then((r) => r.data),
  unassignMember: (cardId: string, userId: string) =>
    api.delete<Card>(`/cards/${cardId}/members/${userId}`).then((r) => r.data),
  addLabel: (cardId: string, labelId: string) =>
    api.post<Card>(`/cards/${cardId}/labels`, { label_id: labelId }).then((r) => r.data),
  removeLabel: (cardId: string, labelId: string) =>
    api.delete<Card>(`/cards/${cardId}/labels/${labelId}`).then((r) => r.data),
  activity: (cardId: string) => api.get<Activity[]>(`/cards/${cardId}/activity`).then((r) => r.data),
};
