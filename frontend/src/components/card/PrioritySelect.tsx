import { Flag } from "lucide-react";
import type { Priority } from "@/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { PRIORITY_META } from "@/lib/labelColor";
import { cn } from "@/lib/utils";

export function PrioritySelect({ value, onChange }: { value: Priority; onChange: (value: Priority) => void }) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
        <Flag className="size-3.5" /> Priority
      </p>
      <Select value={value} onValueChange={(v) => onChange(v as Priority)}>
        <SelectTrigger className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(PRIORITY_META).map(([key, meta]) => (
            <SelectItem key={key} value={key}>
              <span className="flex items-center gap-2">
                <span className={cn("size-2 rounded-full", meta.dot)} />
                {meta.label}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
