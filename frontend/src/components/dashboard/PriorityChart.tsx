import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import type { PriorityBreakdown } from "@/services/analyticsService";

const PRIORITY_META: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "var(--status-good)" },
  medium: { label: "Medium", color: "var(--status-warning)" },
  high: { label: "High", color: "var(--status-serious)" },
  critical: { label: "Critical", color: "var(--status-critical)" },
};

function TooltipContent({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 shadow-[var(--shadow-elevated)]">
      <div className="flex items-center gap-2 text-[12.5px]">
        <span className="size-2 rounded-full" style={{ backgroundColor: item.payload.fill }} />
        <span className="text-foreground">{item.name}</span>
        <span className="ml-auto font-semibold tabular-nums text-foreground">{item.value}</span>
      </div>
    </div>
  );
}

export function PriorityChart({ data, loading }: { data?: PriorityBreakdown[]; loading?: boolean }) {
  const total = data?.reduce((sum, d) => sum + d.count, 0) ?? 0;
  const chartData = (data ?? []).map((d) => ({
    name: PRIORITY_META[d.priority]?.label ?? d.priority,
    value: d.count,
    fill: PRIORITY_META[d.priority]?.color ?? "var(--chart-axis)",
  }));

  return (
    <Card>
      <CardHeader>
        <div>
          <h3 className="text-[15px] font-semibold text-foreground">Open work by priority</h3>
          <p className="text-[12.5px] text-muted-foreground">Across all active boards</p>
        </div>
      </CardHeader>
      <CardContent>
        {loading || !data ? (
          <Skeleton className="h-[240px] w-full" />
        ) : total === 0 ? (
          <div className="flex h-[240px] flex-col items-center justify-center text-center">
            <p className="text-[13.5px] font-medium text-foreground">Nothing open right now</p>
            <p className="mt-1 text-[12.5px] text-muted-foreground">New cards will show up here by priority.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={56}
                outerRadius={84}
                paddingAngle={3}
                cornerRadius={4}
                strokeWidth={0}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<TooltipContent />} />
              <Legend
                iconType="circle"
                iconSize={8}
                layout="vertical"
                verticalAlign="middle"
                align="right"
                formatter={(value) => <span className="text-[12.5px] text-muted-foreground">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
