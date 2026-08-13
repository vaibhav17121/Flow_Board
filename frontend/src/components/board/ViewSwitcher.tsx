import { BarChart3, Calendar, Kanban, List } from "lucide-react";
import { cn } from "@/lib/utils";

export type BoardViewMode = "board" | "list" | "calendar" | "timeline";

const VIEWS: { key: BoardViewMode; label: string; icon: typeof Kanban }[] = [
  { key: "board", label: "Board", icon: Kanban },
  { key: "list", label: "List", icon: List },
  { key: "calendar", label: "Calendar", icon: Calendar },
  { key: "timeline", label: "Timeline", icon: BarChart3 },
];

export function ViewSwitcher({ value, onChange }: { value: BoardViewMode; onChange: (mode: BoardViewMode) => void }) {
  return (
    <div className="flex items-center gap-0.5 rounded-[var(--radius-md)] border border-border p-0.5">
      {VIEWS.map((v) => (
        <button
          key={v.key}
          onClick={() => onChange(v.key)}
          className={cn(
            "flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-[12.5px] font-medium transition-colors",
            value === v.key
              ? "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200"
              : "text-muted-foreground hover:bg-surface-hover",
          )}
        >
          <v.icon className="size-3.5" />
          <span className="hidden sm:inline">{v.label}</span>
        </button>
      ))}
    </div>
  );
}