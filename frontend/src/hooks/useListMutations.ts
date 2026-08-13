import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { listService } from "@/services/listService";
import { apiErrorMessage } from "@/services/api";

export function useCreateList(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => listService.create(boardId, name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["board", boardId] }),
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't create list")),
  });
}

export function useRenameList(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { listId: string; name: string }) => listService.rename(vars.listId, vars.name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["board", boardId] }),
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't rename list")),
  });
}

export function useArchiveList(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { listId: string; archived: boolean }) => listService.archive(vars.listId, vars.archived),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["board", boardId] }),
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't update list")),
  });
}

export function useDeleteList(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (listId: string) => listService.remove(listId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      toast.success("List deleted");
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't delete list")),
  });
}
