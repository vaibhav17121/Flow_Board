import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cardService, type CardUpdatePayload } from "@/services/cardService";
import { checklistService } from "@/services/checklistService";
import { commentService } from "@/services/commentService";
import { attachmentService } from "@/services/attachmentService";
import { apiErrorMessage } from "@/services/api";

function useInvalidateCard(cardId: string, boardId?: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["card", cardId] });
    queryClient.invalidateQueries({ queryKey: ["card-activity", cardId] });
    if (boardId) queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    queryClient.invalidateQueries({ queryKey: ["analytics"] });
  };
}

export function useUpdateCardDetail(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (payload: CardUpdatePayload) => cardService.update(cardId, payload),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't update card")),
  });
}

export function useAssignMember(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (userId: string) => cardService.assignMember(cardId, userId),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't assign member")),
  });
}

export function useUnassignMember(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (userId: string) => cardService.unassignMember(cardId, userId),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't unassign member")),
  });
}

export function useToggleCardLabel(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (vars: { labelId: string; active: boolean }) =>
      vars.active ? cardService.removeLabel(cardId, vars.labelId) : cardService.addLabel(cardId, vars.labelId),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't update labels")),
  });
}

export function useCreateChecklist(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (title?: string) => checklistService.create(cardId, title),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't add checklist")),
  });
}

export function useDeleteChecklist(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (checklistId: string) => checklistService.remove(checklistId),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't delete checklist")),
  });
}

export function useAddChecklistItem(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (vars: { checklistId: string; text: string }) => checklistService.addItem(vars.checklistId, vars.text),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't add item")),
  });
}

export function useUpdateChecklistItem(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (vars: { itemId: string; payload: Partial<{ text: string; is_complete: boolean }> }) =>
      checklistService.updateItem(vars.itemId, vars.payload),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't update item")),
  });
}

export function useDeleteChecklistItem(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (itemId: string) => checklistService.removeItem(itemId),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't delete item")),
  });
}

export function useCreateComment(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (vars: { body: string; mentionedUserIds?: string[] }) =>
      commentService.create(cardId, vars.body, vars.mentionedUserIds ?? []),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't post comment")),
  });
}

export function useUpdateComment(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (vars: { commentId: string; body: string }) => commentService.update(vars.commentId, vars.body),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't update comment")),
  });
}

export function useDeleteComment(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (commentId: string) => commentService.remove(commentId),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't delete comment")),
  });
}

export function useUploadAttachment(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (file: File) => attachmentService.upload(cardId, file),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't upload file")),
  });
}

export function useDeleteAttachment(cardId: string, boardId?: string) {
  const invalidate = useInvalidateCard(cardId, boardId);
  return useMutation({
    mutationFn: (attachmentId: string) => attachmentService.remove(attachmentId),
    onSuccess: invalidate,
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't delete attachment")),
  });
}
