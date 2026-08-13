import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MoreHorizontal, Trash2, UserPlus, Users } from "lucide-react";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { useWorkload } from "@/hooks/useAnalytics";
import { workspaceService } from "@/services/workspaceService";
import { useInviteMember, useChangeMemberRole, useRemoveMember } from "@/hooks/useWorkspaceMutations";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { WorkloadTable } from "@/components/analytics/WorkloadTable";
import { ComingSoon } from "@/components/common/ComingSoon";
import type { WorkspaceRole } from "@/types";

const ROLE_LABELS: Record<WorkspaceRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  viewer: "Viewer",
};

const ROLE_BADGE: Record<WorkspaceRole, "primary" | "neutral"> = {
  owner: "primary",
  admin: "primary",
  member: "neutral",
  viewer: "neutral",
};

function InviteMemberDialog({ workspaceId, open, onOpenChange }: { workspaceId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<WorkspaceRole>("member");
  const invite = useInviteMember(workspaceId);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    await invite.mutateAsync({ email: email.trim(), role });
    setEmail("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Invite a member</DialogTitle>
            <DialogDescription>They'll need a Flowboard account already — invite by the email they registered with.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="invite-email">Email</Label>
              <Input
                id="invite-email"
                type="email"
                autoFocus
                className="mt-1.5"
                placeholder="teammate@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={role} onValueChange={(v) => setRole(v as WorkspaceRole)}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="member">Member</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={invite.isPending} disabled={!email.trim()}>
              Send invite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function MembersPage() {
  const { currentWorkspace } = useWorkspaces();
  const workspaceId = currentWorkspace?.id ?? "";
  const canManage = currentWorkspace?.my_role === "owner" || currentWorkspace?.my_role === "admin";

  const members = useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: () => workspaceService.members(workspaceId),
    enabled: !!workspaceId,
  });
  const workload = useWorkload(workspaceId || null);

  const changeRole = useChangeMemberRole(workspaceId);
  const removeMember = useRemoveMember(workspaceId);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<{ id: string; name: string } | null>(null);

  if (!currentWorkspace) {
    return <ComingSoon icon={Users} title="Create a workspace first" description="Invite teammates once you have a workspace." />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Members</h1>
          <p className="mt-1 text-[14px] text-muted-foreground">Who's in {currentWorkspace.name}, and what they can do.</p>
        </div>
        {canManage && (
          <Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="size-4" /> Invite member
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <ul className="divide-y divide-[var(--color-border)]">
            {(members.data ?? []).map((member) => (
              <li key={member.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar name={member.user.name} color={member.user.avatar_color} imageUrl={member.user.avatar_url} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-foreground">{member.user.name}</p>
                  <p className="truncate text-[12px] text-muted-foreground">{member.user.email}</p>
                </div>
                <Badge variant={ROLE_BADGE[member.role]}>{ROLE_LABELS[member.role]}</Badge>
                {canManage && member.role !== "owner" && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground hover:bg-surface-hover hover:text-foreground">
                        <MoreHorizontal className="size-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {(["admin", "member", "viewer"] as const)
                        .filter((r) => r !== member.role)
                        .map((r) => (
                          <DropdownMenuItem key={r} onSelect={() => changeRole.mutate({ memberId: member.id, role: r })}>
                            Make {ROLE_LABELS[r]}
                          </DropdownMenuItem>
                        ))}
                      <DropdownMenuItem destructive onSelect={() => setRemoveTarget({ id: member.id, name: member.user.name })}>
                        <Trash2 className="size-4" /> Remove from workspace
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <h3 className="text-[15px] font-semibold text-foreground">Team workload</h3>
            <p className="text-[12.5px] text-muted-foreground">Assigned, in-progress, completed, and overdue per person</p>
          </div>
        </CardHeader>
        <CardContent>
          <WorkloadTable rows={workload.data} loading={workload.isLoading} />
        </CardContent>
      </Card>

      <InviteMemberDialog workspaceId={workspaceId} open={inviteOpen} onOpenChange={setInviteOpen} />
      <ConfirmDialog
        open={!!removeTarget}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title="Remove this member?"
        description={`${removeTarget?.name ?? "This person"} will lose access to every board in ${currentWorkspace.name}.`}
        confirmLabel="Remove"
        loading={removeMember.isPending}
        onConfirm={async () => {
          if (removeTarget) await removeMember.mutateAsync(removeTarget.id);
          setRemoveTarget(null);
        }}
      />
    </div>
  );
}