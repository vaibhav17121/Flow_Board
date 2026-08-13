import { useQuery } from "@tanstack/react-query";
import { workspaceService } from "@/services/workspaceService";

export function useWorkspaceCards(workspaceId: string | null) {
  return useQuery({
    queryKey: ["workspace-cards", workspaceId],
    queryFn: () => workspaceService.cards(workspaceId!),
    enabled: !!workspaceId,
  });
}