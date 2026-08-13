import { api } from "@/services/api";
import type { Attachment } from "@/types";

export const attachmentService = {
  upload: (cardId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api
      .post<Attachment>(`/cards/${cardId}/attachments`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
  remove: (attachmentId: string) => api.delete(`/attachments/${attachmentId}`),
};
