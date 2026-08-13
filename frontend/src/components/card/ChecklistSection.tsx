import { useState } from "react";
import { CheckSquare, Plus, Trash2, X } from "lucide-react";
import type { Checklist } from "@/types";
import { Checkbox } from "@/components/ui/Checkbox";
import { Progress } from "@/components/ui/Progress";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

function AddItemRow({ onAdd }: { onAdd: (text: string) => void }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="ml-[26px] mt-1 flex items-center gap-1.5 text-[12.5px] font-medium text-muted-foreground hover:text-foreground"
      >
        <Plus className="size-3.5" /> Add an item
      </button>
    );
  }

  const submit = () => {
    if (value.trim()) onAdd(value.trim());
    setValue("");
  };

  return (
    <div className="ml-[26px] mt-1.5 flex items-center gap-1.5">
      <Input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Add an item…"
        className="h-8 text-[12.5px]"
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
          if (e.key === "Escape") setOpen(false);
        }}
      />
      <Button size="sm" onClick={submit}>
        Add
      </Button>
      <button onClick={() => setOpen(false)} className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground hover:bg-surface-hover">
        <X className="size-4" />
      </button>
    </div>
  );
}

export function ChecklistSection({
  checklists,
  onAddChecklist,
  onDeleteChecklist,
  onAddItem,
  onToggleItem,
  onDeleteItem,
}: {
  checklists: Checklist[];
  onAddChecklist: () => void;
  onDeleteChecklist: (checklistId: string) => void;
  onAddItem: (checklistId: string, text: string) => void;
  onToggleItem: (itemId: string, isComplete: boolean) => void;
  onDeleteItem: (itemId: string) => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
          <CheckSquare className="size-4 text-muted-foreground" /> Checklists
        </p>
        <button onClick={onAddChecklist} className="flex items-center gap-1 text-[12.5px] font-medium text-primary hover:underline">
          <Plus className="size-3.5" /> Add checklist
        </button>
      </div>

      <div className="space-y-5">
        {checklists.map((checklist) => {
          const total = checklist.items.length;
          const done = checklist.items.filter((i) => i.is_complete).length;
          const pct = total === 0 ? 0 : Math.round((done / total) * 100);

          return (
            <div key={checklist.id}>
              <div className="mb-1.5 flex items-center justify-between">
                <p className="text-[13px] font-medium text-foreground">{checklist.title}</p>
                <button onClick={() => onDeleteChecklist(checklist.id)} className="text-muted-foreground hover:text-danger-500">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              {total > 0 && (
                <div className="mb-2 flex items-center gap-2">
                  <span className="w-9 text-[11.5px] font-medium text-muted-foreground">{pct}%</span>
                  <Progress value={pct} />
                </div>
              )}
              <div className="space-y-1.5">
                {checklist.items.map((item) => (
                  <div key={item.id} className="group flex items-start gap-2">
                    <Checkbox checked={item.is_complete} onCheckedChange={(v) => onToggleItem(item.id, v === true)} className="mt-0.5" />
                    <span className={cn("flex-1 text-[13px] text-foreground", item.is_complete && "text-muted-foreground line-through")}>
                      {item.text}
                    </span>
                    <button
                      onClick={() => onDeleteItem(item.id)}
                      className="opacity-0 text-muted-foreground hover:text-danger-500 group-hover:opacity-100"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <AddItemRow onAdd={(text) => onAddItem(checklist.id, text)} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
