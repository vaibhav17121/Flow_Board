import { api } from "@/services/api";
import type { CardWithContext, Workspace, WorkspaceMember, WorkspaceRole } from "@/types";

export const workspaceService = {
  list: () => api.get<Workspace[]>("/workspaces").then((r) => r.data),
  get: (id: string) => api.get<Workspace>(`/workspaces/${id}`).then((r) => r.data),
  create: (name: string, description?: string, icon_color?: string) =>
    api.post<Workspace>("/workspaces", { name, description, icon_color }).then((r) => r.data),
  update: (id: string, payload: Partial<{ name: string; description: string; icon_color: string }>) =>
    api.patch<Workspace>(`/workspaces/${id}`, payload).then((r) => r.data),
  remove: (id: string) => api.delete(`/workspaces/${id}`),
  members: (id: string) => api.get<WorkspaceMember[]>(`/workspaces/${id}/members`).then((r) => r.data),
  invite: (id: string, email: string, role: WorkspaceRole = "member") =>
    api.post<WorkspaceMember>(`/workspaces/${id}/members`, { email, role }).then((r) => r.data),
  changeRole: (workspaceId: string, memberId: string, role: WorkspaceRole) =>
    api.patch<WorkspaceMember>(`/workspaces/${workspaceId}/members/${memberId}`, { role }).then((r) => r.data),
  removeMember: (workspaceId: string, memberId: string) =>
    api.delete(`/workspaces/${workspaceId}/members/${memberId}`),
  cards: (workspaceId: string) => api.get<CardWithContext[]>(`/workspaces/${workspaceId}/cards`).then((r) => r.data),
};
