import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { workspaceService } from "@/services/workspaceService";
import { useWorkspaceStore } from "@/stores/workspaceStore";

export function useWorkspaces() {
  const query = useQuery({ queryKey: ["workspaces"], queryFn: workspaceService.list });
  const { currentWorkspaceId, setCurrentWorkspaceId } = useWorkspaceStore();

  useEffect(() => {
    if (!query.data || query.data.length === 0) return;
    const stillExists = query.data.some((w) => w.id === currentWorkspaceId);
    if (!currentWorkspaceId || !stillExists) {
      setCurrentWorkspaceId(query.data[0]!.id);
    }
  }, [query.data, currentWorkspaceId, setCurrentWorkspaceId]);

  const currentWorkspace = query.data?.find((w) => w.id === currentWorkspaceId) ?? query.data?.[0] ?? null;

  return { ...query, workspaces: query.data ?? [], currentWorkspace };
}
