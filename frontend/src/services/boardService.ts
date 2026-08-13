import { api } from "@/services/api";
import type { Board, BoardDetail } from "@/types";

export const boardService = {
  list: (workspaceId: string, opts?: { search?: string; starred?: boolean; includeArchived?: boolean }) =>
    api
      .get<Board[]>("/boards", {
        params: {
          workspace_id: workspaceId,
          search: opts?.search || undefined,
          starred: opts?.starred || undefined,
          include_archived: opts?.includeArchived || undefined,
        },
      })
      .then((r) => r.data),
  get: (boardId: string) => api.get<BoardDetail>(`/boards/${boardId}`).then((r) => r.data),
  create: (workspaceId: string, name: string, description?: string, background?: string) =>
    api
      .post<Board>("/boards", { workspace_id: workspaceId, name, description, background })
      .then((r) => r.data),
  update: (boardId: string, payload: Partial<{ name: string; description: string; background: string; is_archived: boolean }>) =>
    api.patch<Board>(`/boards/${boardId}`, payload).then((r) => r.data),
  remove: (boardId: string) => api.delete(`/boards/${boardId}`),
  toggleStar: (boardId: string) => api.post<{ is_starred: boolean }>(`/boards/${boardId}/star`).then((r) => r.data),
  duplicate: (boardId: string) => api.post<Board>(`/boards/${boardId}/duplicate`).then((r) => r.data),
};
