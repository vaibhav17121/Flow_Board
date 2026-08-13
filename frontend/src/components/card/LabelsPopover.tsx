import { useState } from "react";
import { Check, Plus, Tag } from "lucide-react";
import type { Label as LabelType } from "@/types";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import { Input } from "@/components/ui/Input";
import { labelColorClasses, LABEL_COLORS } from "@/lib/labelColor";
import { cn } from "@/lib/utils";

export function LabelsPopover({
  cardLabels,
  boardLabels,
  onToggle,
  onCreateLabel,
}: {
  cardLabels: LabelType[];
  boardLabels: LabelType[];
  onToggle: (labelId: string, active: boolean) => void;
  onCreateLabel: (name: string, color: string) => void;
}) {
  const activeIds = new Set(cardLabels.map((l) => l.id));
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(Object.keys(LABEL_COLORS)[0]!);

  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
        <Tag className="size-3.5" /> Labels
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        {cardLabels.map((label) => {
          const c = labelColorClasses(label.color);
          return (
            <button
              key={label.id}
              onClick={() => onToggle(label.id, true)}
              className={cn("rounded-full px-2.5 py-1 text-[11.5px] font-medium", c.bg, c.text)}
            >
              {label.name}
            </button>
          );
        })}
        <Popover>
          <PopoverTrigger asChild>
            <button className="flex size-7 items-center justify-center rounded-full border border-dashed border-border-strong text-muted-foreground hover:border-primary hover:text-primary">
              <Plus className="size-3.5" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-64">
            <p className="mb-2 px-1 text-[11.5px] font-semibold uppercase tracking-wide text-muted-foreground">Board labels</p>
            <div className="max-h-56 space-y-0.5 overflow-y-auto">
              {boardLabels.map((label) => {
                const isActive = activeIds.has(label.id);
                const c = labelColorClasses(label.color);
                return (
                  <button
                    key={label.id}
                    onClick={() => onToggle(label.id, isActive)}
                    className="flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-[13px] hover:bg-surface-hover"
                  >
                    <span className={cn("flex-1 truncate rounded-full px-2.5 py-1 text-[11.5px] font-medium", c.bg, c.text)}>
                      {label.name}
                    </span>
                    {isActive && <Check className="size-4 shrink-0 text-primary" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 border-t border-border pt-2">
              <p className="mb-1.5 px-1 text-[11.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                Create a label
              </p>
              <div className="flex items-center gap-1.5 px-1">
                {Object.entries(LABEL_COLORS).map(([key, c]) => (
                  <button
                    key={key}
                    onClick={() => setNewColor(key)}
                    className={cn("size-5 rounded-full", c.dot, newColor === key && "ring-2 ring-primary ring-offset-1")}
                  />
                ))}
              </div>
              <div className="mt-1.5 flex gap-1.5 px-1">
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Label name"
                  className="h-8 text-[12.5px]"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && newName.trim()) {
                      onCreateLabel(newName.trim(), newColor);
                      setNewName("");
                    }
                  }}
                />
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
