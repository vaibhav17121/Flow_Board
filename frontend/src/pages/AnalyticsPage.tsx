import { BarChart3, CheckCircle2, ListTodo, TrendingUp } from "lucide-react";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { useOverview, useProductivity, usePriorityBreakdown, useCompletionRate, useWorkload } from "@/hooks/useAnalytics";
import { StatCard } from "@/components/dashboard/StatCard";
import { ProductivityChart } from "@/components/dashboard/ProductivityChart";
import { PriorityChart } from "@/components/dashboard/PriorityChart";
import { WorkloadTable } from "@/components/analytics/WorkloadTable";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { ComingSoon } from "@/components/common/ComingSoon";

export function AnalyticsPage() {
  const { currentWorkspace } = useWorkspaces();
  const workspaceId = currentWorkspace?.id ?? null;

  const overview = useOverview(workspaceId);
  const productivity = useProductivity(workspaceId);
  const priorityBreakdown = usePriorityBreakdown(workspaceId);
  const completionRate = useCompletionRate(workspaceId);
  const workload = useWorkload(workspaceId);

  if (!currentWorkspace) {
    return <ComingSoon icon={BarChart3} title="Create a workspace first" description="Analytics summarizes activity across a workspace's boards." />;
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Analytics</h1>
        <p className="mt-1 text-[14px] text-muted-foreground">How {currentWorkspace.name} is trending.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Total projects" value={overview.data?.total_projects ?? 0} icon={BarChart3} accent="primary" loading={overview.isLoading} />
        <StatCard label="Completed (all-time)" value={completionRate.data?.completed ?? 0} icon={CheckCircle2} accent="success" loading={completionRate.isLoading} />
        <StatCard label="Completion rate" value={`${completionRate.data?.rate ?? 0}%`} icon={TrendingUp} accent="primary" loading={completionRate.isLoading} />
        <StatCard label="Open cards" value={(completionRate.data?.total ?? 0) - (completionRate.data?.completed ?? 0)} icon={ListTodo} accent="neutral" loading={completionRate.isLoading} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ProductivityChart data={productivity.data} loading={productivity.isLoading} />
        </div>
        <PriorityChart data={priorityBreakdown.data} loading={priorityBreakdown.isLoading} />
      </div>

      <Card>
        <CardHeader>
          <div>
            <h3 className="text-[15px] font-semibold text-foreground">Team workload</h3>
            <p className="text-[12.5px] text-muted-foreground">Who's carrying what across every board</p>
          </div>
        </CardHeader>
        <CardContent>
          <WorkloadTable rows={workload.data} loading={workload.isLoading} />
        </CardContent>
      </Card>
    </div>
  );
}