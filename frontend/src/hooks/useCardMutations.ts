import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cardService, type CardCreatePayload, type CardUpdatePayload } from "@/services/cardService";
import { apiErrorMessage } from "@/services/api";

export function useCreateCard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CardCreatePayload) => cardService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't create card")),
  });
}

export function useUpdateCard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { cardId: string; payload: CardUpdatePayload }) => cardService.update(vars.cardId, vars.payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't update card")),
  });
}

export function useDuplicateCard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cardId: string) => cardService.duplicate(cardId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["board", boardId] }),
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't duplicate card")),
  });
}

export function useArchiveCard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cardId: string) => cardService.archive(cardId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      toast.success("Card archived");
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't archive card")),
  });
}

export function useDeleteCard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cardId: string) => cardService.remove(cardId),
    onSuccess: (_data, cardId) => {
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      toast("Card deleted", {
        action: {
          label: "Undo",
          onClick: async () => {
            try {
              await cardService.restore(cardId);
              queryClient.invalidateQueries({ queryKey: ["board", boardId] });
              toast.success("Card restored");
            } catch {
              toast.error("Couldn't restore that card");
            }
          },
        },
      });
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't delete card")),
  });
}

export function useRestoreCard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cardId: string) => cardService.restore(cardId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["board", boardId] }),
  });
}
