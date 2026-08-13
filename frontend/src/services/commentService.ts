import { api } from "@/services/api";
import type { Comment } from "@/types";

export const commentService = {
  create: (cardId: string, body: string, mentionedUserIds: string[] = []) =>
    api.post<Comment>(`/cards/${cardId}/comments`, { body, mentioned_user_ids: mentionedUserIds }).then((r) => r.data),
  update: (commentId: string, body: string) =>
    api.patch<Comment>(`/comments/${commentId}`, { body }).then((r) => r.data),
  remove: (commentId: string) => api.delete(`/comments/${commentId}`),
};
