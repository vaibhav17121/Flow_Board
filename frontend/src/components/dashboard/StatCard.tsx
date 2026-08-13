import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = "primary",
  loading,
  delay = 0,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accent?: "primary" | "success" | "warning" | "danger" | "neutral";
  loading?: boolean;
  delay?: number;
}) {
  const accentClasses: Record<string, string> = {
    primary: "bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-300",
    success: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300",
    warning: "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300",
    danger: "bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300",
    neutral: "bg-surface-secondary text-muted-foreground",
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay }}>
      <Card className="p-4 transition-shadow hover:shadow-[var(--shadow-elevated)]">
        <div className="flex items-center gap-3">
          <div className={cn("flex size-9 items-center justify-center rounded-[var(--radius-md)]", accentClasses[accent])}>
            <Icon className="size-[18px]" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium text-muted-foreground">{label}</p>
            {loading ? (
              <Skeleton className="mt-1 h-6 w-12" />
            ) : (
              <p className="text-[22px] font-semibold tabular-nums leading-tight text-foreground">{value}</p>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
