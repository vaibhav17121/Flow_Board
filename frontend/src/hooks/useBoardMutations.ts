import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { boardService } from "@/services/boardService";
import { apiErrorMessage } from "@/services/api";

export function useCreateBoard(workspaceId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { name: string; description?: string; background?: string }) =>
      boardService.create(workspaceId!, vars.name, vars.description, vars.background),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["boards", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't create board")),
  });
}

export function useUpdateBoard(boardId: string, workspaceId?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<{ name: string; description: string; background: string; is_archived: boolean }>) =>
      boardService.update(boardId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      queryClient.invalidateQueries({ queryKey: ["boards", workspaceId] });
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't update board")),
  });
}

export function useDeleteBoard(workspaceId?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (boardId: string) => boardService.remove(boardId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["boards", workspaceId] });
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't delete board")),
  });
}

export function useToggleStar(workspaceId?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (boardId: string) => boardService.toggleStar(boardId),
    onSuccess: (_data, boardId) => {
      queryClient.invalidateQueries({ queryKey: ["boards", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't update star")),
  });
}

export function useDuplicateBoard(workspaceId?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (boardId: string) => boardService.duplicate(boardId),
    onSuccess: (board) => {
      queryClient.invalidateQueries({ queryKey: ["boards", workspaceId] });
      toast.success(`Duplicated as "${board.name}"`);
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't duplicate board")),
  });
}
