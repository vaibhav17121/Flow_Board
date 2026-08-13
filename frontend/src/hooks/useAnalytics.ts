import { useQuery } from "@tanstack/react-query";
import { activityService, analyticsService } from "@/services/analyticsService";

export function useOverview(workspaceId?: string | null) {
  return useQuery({
    queryKey: ["analytics", "overview", workspaceId],
    queryFn: () => analyticsService.overview(workspaceId ?? undefined),
    enabled: !!workspaceId,
  });
}

export function useProductivity(workspaceId?: string | null, days = 14) {
  return useQuery({
    queryKey: ["analytics", "productivity", workspaceId, days],
    queryFn: () => analyticsService.productivity(workspaceId ?? undefined, days),
    enabled: !!workspaceId,
  });
}

export function usePriorityBreakdown(workspaceId?: string | null) {
  return useQuery({
    queryKey: ["analytics", "priority-breakdown", workspaceId],
    queryFn: () => analyticsService.priorityBreakdown(workspaceId ?? undefined),
    enabled: !!workspaceId,
  });
}

export function useCompletionRate(workspaceId?: string | null) {
  return useQuery({
    queryKey: ["analytics", "completion-rate", workspaceId],
    queryFn: () => analyticsService.completionRate(workspaceId ?? undefined),
    enabled: !!workspaceId,
  });
}

export function useWorkload(workspaceId?: string | null) {
  return useQuery({
    queryKey: ["analytics", "workload", workspaceId],
    queryFn: () => analyticsService.workload(workspaceId!),
    enabled: !!workspaceId,
  });
}

export function useRecentActivity(workspaceId?: string | null, limit = 20) {
  return useQuery({
    queryKey: ["activity", workspaceId, limit],
    queryFn: () => activityService.recent(workspaceId ?? undefined, limit),
    enabled: !!workspaceId,
    refetchInterval: 30_000,
  });
}
