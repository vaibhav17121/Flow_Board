import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { workspaceService } from "@/services/workspaceService";
import { apiErrorMessage } from "@/services/api";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import type { WorkspaceRole } from "@/types";

export function useCreateWorkspace() {
  const queryClient = useQueryClient();
  const setCurrentWorkspaceId = useWorkspaceStore((s) => s.setCurrentWorkspaceId);

  return useMutation({
    mutationFn: (vars: { name: string; description?: string; icon_color?: string }) =>
      workspaceService.create(vars.name, vars.description, vars.icon_color),
    onSuccess: (workspace) => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      setCurrentWorkspaceId(workspace.id);
      toast.success(`${workspace.name} is ready`);
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't create workspace")),
  });
}

export function useUpdateWorkspace(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: Partial<{ name: string; description: string; icon_color: string }>) =>
      workspaceService.update(workspaceId, vars),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      toast.success("Workspace updated");
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't update workspace")),
  });
}

export function useInviteMember(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { email: string; role: WorkspaceRole }) =>
      workspaceService.invite(workspaceId, vars.email, vars.role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace-members", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      toast.success("Member added");
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't add that member")),
  });
}

export function useChangeMemberRole(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { memberId: string; role: WorkspaceRole }) =>
      workspaceService.changeRole(workspaceId, vars.memberId, vars.role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace-members", workspaceId] });
      toast.success("Role updated");
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't update role")),
  });
}

export function useRemoveMember(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => workspaceService.removeMember(workspaceId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace-members", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      toast.success("Member removed");
    },
    onError: (error) => toast.error(apiErrorMessage(error, "Couldn't remove that member")),
  });
}
