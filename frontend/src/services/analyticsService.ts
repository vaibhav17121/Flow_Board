import { api } from "@/services/api";
import type { Activity, AnalyticsOverview } from "@/types";

export interface ProductivityPoint {
  date: string;
  created: number;
  completed: number;
}

export interface PriorityBreakdown {
  priority: string;
  count: number;
}

export interface WorkloadRow {
  user_id: string;
  user_name: string;
  assigned: number;
  in_progress: number;
  completed: number;
  overdue: number;
}

export interface CompletionRate {
  completed: number;
  total: number;
  rate: number;
}

export const analyticsService = {
  overview: (workspaceId?: string) =>
    api.get<AnalyticsOverview>("/analytics/overview", { params: { workspace_id: workspaceId } }).then((r) => r.data),
  productivity: (workspaceId?: string, days = 14) =>
    api
      .get<ProductivityPoint[]>("/analytics/productivity", { params: { workspace_id: workspaceId, days } })
      .then((r) => r.data),
  priorityBreakdown: (workspaceId?: string) =>
    api
      .get<PriorityBreakdown[]>("/analytics/priority-breakdown", { params: { workspace_id: workspaceId } })
      .then((r) => r.data),
  workload: (workspaceId: string) =>
    api.get<WorkloadRow[]>("/analytics/workload", { params: { workspace_id: workspaceId } }).then((r) => r.data),
  completionRate: (workspaceId?: string) =>
    api.get<CompletionRate>("/analytics/completion-rate", { params: { workspace_id: workspaceId } }).then((r) => r.data),
};

export const activityService = {
  recent: (workspaceId?: string, limit = 20) =>
    api.get<Activity[]>("/activity", { params: { workspace_id: workspaceId, limit } }).then((r) => r.data),
};
