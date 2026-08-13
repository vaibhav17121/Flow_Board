import { useQuery } from "@tanstack/react-query";
import { boardService } from "@/services/boardService";

export function useBoards(workspaceId: string | null, opts?: { search?: string; starred?: boolean }) {
  return useQuery({
    queryKey: ["boards", workspaceId, opts?.search, opts?.starred],
    queryFn: () => boardService.list(workspaceId!, opts),
    enabled: !!workspaceId,
  });
}

export function useBoard(boardId: string | undefined) {
  return useQuery({
    queryKey: ["board", boardId],
    queryFn: () => boardService.get(boardId!),
    enabled: !!boardId,
  });
}
