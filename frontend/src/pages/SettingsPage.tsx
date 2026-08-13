import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { useUpdateWorkspace } from "@/hooks/useWorkspaceMutations";
import { workspaceService } from "@/services/workspaceService";
import { apiErrorMessage } from "@/services/api";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const ROLE_VARIANT: Record<string, "primary" | "neutral"> = {
  owner: "primary",
  admin: "primary",
  member: "neutral",
  viewer: "neutral",
};

export function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const { currentWorkspace } = useWorkspaces();
  const canManage = currentWorkspace?.my_role === "owner" || currentWorkspace?.my_role === "admin";
  const isOwner = currentWorkspace?.my_role === "owner";

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const updateWorkspace = useUpdateWorkspace(currentWorkspace?.id ?? "");

  useEffect(() => {
    if (currentWorkspace) {
      setName(currentWorkspace.name);
      setDescription(currentWorkspace.description ?? "");
    }
  }, [currentWorkspace?.id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspace) return;
    await updateWorkspace.mutateAsync({ name: name.trim(), description: description.trim() });
  };

  const handleDelete = async () => {
    if (!currentWorkspace) return;
    setDeleting(true);
    try {
      await workspaceService.remove(currentWorkspace.id);
      toast.success(`${currentWorkspace.name} was deleted`);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      toast.error(apiErrorMessage(error, "Couldn't delete this workspace"));
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Settings</h1>
        <p className="mt-1 text-[14px] text-muted-foreground">Manage your account and workspace preferences.</p>
      </div>

      <Card>
        <CardHeader>
          <h3 className="text-[15px] font-semibold text-foreground">Account</h3>
        </CardHeader>
        <CardContent>
          {user && (
            <div className="flex items-center gap-4">
              <Avatar name={user.name} color={user.avatar_color} imageUrl={user.avatar_url} size="lg" />
              <div>
                <p className="text-[14.5px] font-semibold text-foreground">{user.name}</p>
                <p className="text-[13px] text-muted-foreground">{user.email}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {currentWorkspace && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-semibold text-foreground">Workspace</h3>
              <Badge variant={ROLE_VARIANT[currentWorkspace.my_role]}>{currentWorkspace.my_role}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <Label htmlFor="ws-name">Name</Label>
                <Input
                  id="ws-name"
                  className="mt-1.5"
                  value={name}
                  disabled={!canManage}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="ws-description">Description</Label>
                <Textarea
                  id="ws-description"
                  className="mt-1.5"
                  rows={3}
                  disabled={!canManage}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              {canManage && (
                <div className="flex justify-end">
                  <Button type="submit" loading={updateWorkspace.isPending} disabled={!name.trim()}>
                    Save changes
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>
      )}

      {currentWorkspace && isOwner && (
        <Card className="border-danger-500/30">
          <CardHeader>
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-danger-500">
              <AlertTriangle className="size-4" /> Danger zone
            </h3>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[13.5px] font-medium text-foreground">Delete this workspace</p>
                <p className="text-[12.5px] text-muted-foreground">
                  Permanently removes {currentWorkspace.name} and all of its boards.
                </p>
              </div>
              <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete workspace?"
        description={`This will permanently delete ${currentWorkspace?.name ?? "this workspace"} and everything inside it. This can't be undone.`}
        confirmLabel="Delete workspace"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
