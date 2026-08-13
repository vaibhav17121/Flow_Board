import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format, parseISO } from "date-fns";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import type { ProductivityPoint } from "@/services/analyticsService";

function TooltipContent({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 shadow-[var(--shadow-elevated)]">
      <p className="mb-1 text-[12px] font-medium text-muted-foreground">{format(parseISO(label), "EEE, MMM d")}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-[12.5px]">
          <span className="size-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-foreground">{p.name}</span>
          <span className="ml-auto font-semibold tabular-nums text-foreground">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

export function ProductivityChart({ data, loading }: { data?: ProductivityPoint[]; loading?: boolean }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <h3 className="text-[15px] font-semibold text-foreground">Weekly productivity</h3>
          <p className="text-[12.5px] text-muted-foreground">Tasks created vs. completed across your boards</p>
        </div>
      </CardHeader>
      <CardContent>
        {loading || !data ? (
          <Skeleton className="h-[240px] w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="fillCreated" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-created)" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="var(--chart-created)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="fillCompleted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-completed)" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="var(--chart-completed)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis
                dataKey="date"
                tickFormatter={(d) => format(parseISO(d), "MMM d")}
                tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                axisLine={{ stroke: "var(--chart-grid)" }}
                tickLine={false}
                minTickGap={24}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={28}
              />
              <Tooltip content={<TooltipContent />} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value) => <span className="text-[12.5px] text-muted-foreground">{value}</span>}
              />
              <Area
                type="monotone"
                dataKey="created"
                name="Created"
                stroke="var(--chart-created)"
                strokeWidth={2}
                fill="url(#fillCreated)"
                activeDot={{ r: 4 }}
              />
              <Area
                type="monotone"
                dataKey="completed"
                name="Completed"
                stroke="var(--chart-completed)"
                strokeWidth={2}
                fill="url(#fillCompleted)"
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
