import { api } from "@/services/api";
import type { BoardList } from "@/types";

export const listService = {
  create: (boardId: string, name: string) =>
    api.post<BoardList>("/lists", { board_id: boardId, name }).then((r) => r.data),
  rename: (listId: string, name: string) => api.patch<BoardList>(`/lists/${listId}`, { name }).then((r) => r.data),
  archive: (listId: string, is_archived: boolean) =>
    api.patch<BoardList>(`/lists/${listId}`, { is_archived }).then((r) => r.data),
  reorder: (listId: string, position: number) =>
    api.patch<BoardList>(`/lists/${listId}/reorder`, { position }).then((r) => r.data),
  remove: (listId: string) => api.delete(`/lists/${listId}`),
};
