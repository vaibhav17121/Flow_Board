import { useState } from "react";
import { AlertTriangle, CalendarClock, CheckCircle2, FolderKanban, LayoutGrid, ListTodo, Plus } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { useOverview, useProductivity, usePriorityBreakdown, useRecentActivity } from "@/hooks/useAnalytics";
import { StatCard } from "@/components/dashboard/StatCard";
import { ProductivityChart } from "@/components/dashboard/ProductivityChart";
import { PriorityChart } from "@/components/dashboard/PriorityChart";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { Button } from "@/components/ui/Button";
import { CreateWorkspaceDialog } from "@/components/layout/CreateWorkspaceDialog";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { currentWorkspace, isLoading: workspacesLoading, isError: workspacesError, refetch: refetchWorkspaces } = useWorkspaces();
  const [createOpen, setCreateOpen] = useState(false);

  const workspaceId = currentWorkspace?.id ?? null;
  const overview = useOverview(workspaceId);
  const productivity = useProductivity(workspaceId);
  const priorityBreakdown = usePriorityBreakdown(workspaceId);
  const activity = useRecentActivity(workspaceId, 8);

  if (workspacesError) {
    return <ErrorState title="Couldn't load your workspaces" onRetry={() => refetchWorkspaces()} />;
  }

  if (workspacesLoading) {
    return (
      <div className="space-y-6 p-6 lg:p-8">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[76px]" />
          ))}
        </div>
      </div>
    );
  }

  if (!currentWorkspace) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="max-w-sm text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-[var(--radius-lg)] bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-300">
            <FolderKanban className="size-6" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">Create your first workspace</h2>
          <p className="mt-1.5 text-[14px] text-muted-foreground">
            Workspaces group related boards for a team or project. Let's set one up.
          </p>
          <Button className="mt-5" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            Create workspace
          </Button>
        </div>
        <CreateWorkspaceDialog open={createOpen} onOpenChange={setCreateOpen} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {greeting()}, {user?.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-[14px] text-muted-foreground">Here's what's happening in {currentWorkspace.name}.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total projects"
          value={overview.data?.total_projects ?? 0}
          icon={FolderKanban}
          accent="primary"
          loading={overview.isLoading}
          delay={0}
        />
        <StatCard
          label="Active boards"
          value={overview.data?.active_boards ?? 0}
          icon={LayoutGrid}
          accent="neutral"
          loading={overview.isLoading}
          delay={0.03}
        />
        <StatCard
          label="Assigned to me"
          value={overview.data?.tasks_assigned_to_me ?? 0}
          icon={ListTodo}
          accent="primary"
          loading={overview.isLoading}
          delay={0.06}
        />
        <StatCard
          label="Completed"
          value={overview.data?.completed_tasks ?? 0}
          icon={CheckCircle2}
          accent="success"
          loading={overview.isLoading}
          delay={0.09}
        />
        <StatCard
          label="Overdue"
          value={overview.data?.overdue_tasks ?? 0}
          icon={AlertTriangle}
          accent="danger"
          loading={overview.isLoading}
          delay={0.12}
        />
        <StatCard
          label="Due today"
          value={overview.data?.due_today ?? 0}
          icon={CalendarClock}
          accent="warning"
          loading={overview.isLoading}
          delay={0.15}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ProductivityChart data={productivity.data} loading={productivity.isLoading} />
        </div>
        <PriorityChart data={priorityBreakdown.data} loading={priorityBreakdown.isLoading} />
      </div>

      <ActivityFeed activities={activity.data} loading={activity.isLoading} />
    </div>
  );
}
