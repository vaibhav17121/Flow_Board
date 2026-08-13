import { useQuery } from "@tanstack/react-query";
import { cardService } from "@/services/cardService";

export function useCardDetail(cardId: string | null) {
  return useQuery({
    queryKey: ["card", cardId],
    queryFn: () => cardService.get(cardId!),
    enabled: !!cardId,
  });
}

export function useCardActivity(cardId: string | null) {
  return useQuery({
    queryKey: ["card-activity", cardId],
    queryFn: () => cardService.activity(cardId!),
    enabled: !!cardId,
  });
}
