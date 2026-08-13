import type { WorkloadRow } from "@/services/analyticsService";
import { Avatar } from "@/components/ui/Avatar";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";

export function WorkloadTable({ rows, loading }: { rows?: WorkloadRow[]; loading?: boolean }) {
  if (loading || !rows) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return <p className="py-8 text-center text-[13px] text-muted-foreground">No team members yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-border text-[11.5px] font-semibold uppercase tracking-wide text-muted-foreground">
            <th className="px-3 py-2.5">User</th>
            <th className="px-3 py-2.5">Assigned</th>
            <th className="px-3 py-2.5">In progress</th>
            <th className="px-3 py-2.5">Completed</th>
            <th className="px-3 py-2.5">Overdue</th>
            <th className="px-3 py-2.5">Completion</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const rate = row.assigned > 0 ? Math.round((row.completed / row.assigned) * 100) : 0;
            return (
              <tr key={row.user_id} className="border-b border-border last:border-0">
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={row.user_name} size="xs" />
                    <span className="font-medium text-foreground">{row.user_name}</span>
                  </div>
                </td>
                <td className="px-3 py-2.5 text-foreground">{row.assigned}</td>
                <td className="px-3 py-2.5 text-foreground">{row.in_progress}</td>
                <td className="px-3 py-2.5 text-foreground">{row.completed}</td>
                <td className="px-3 py-2.5">
                  <span className={row.overdue > 0 ? "font-medium text-danger-500" : "text-muted-foreground"}>{row.overdue}</span>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Progress value={rate} className="w-20" />
                    <span className="w-8 text-[11.5px] text-muted-foreground">{rate}%</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}