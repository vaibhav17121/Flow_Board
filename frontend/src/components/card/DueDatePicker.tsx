import { CalendarClock, X } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Input } from "@/components/ui/Input";

function toLocalInputValue(iso: string | null): string {
  if (!iso) return "";
  const date = parseISO(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function DueDatePicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (iso: string | null) => void;
}) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
        <CalendarClock className="size-3.5" /> Due date
      </p>
      <div className="flex items-center gap-1.5">
        <Input
          type="datetime-local"
          value={toLocalInputValue(value)}
          onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : null)}
          className="w-52 text-[13px]"
        />
        {value && (
          <button
            onClick={() => onChange(null)}
            className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground hover:bg-surface-hover hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      {value && <p className="mt-1 text-[12px] text-muted-foreground">{format(parseISO(value), "EEEE, MMM d 'at' h:mm a")}</p>}
    </div>
  );
}
