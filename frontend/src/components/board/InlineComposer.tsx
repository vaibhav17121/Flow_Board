import { useEffect, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";

export function InlineComposer({
  placeholder,
  triggerLabel,
  onSubmit,
  submitting,
  shortcutHint,
}: {
  placeholder: string;
  triggerLabel: string;
  onSubmit: (value: string) => Promise<void> | void;
  submitting?: boolean;
  /** When set, this composer's trigger opens when window dispatches `flowboard:shortcut-${shortcutHint}`. */
  shortcutHint?: string;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  const close = () => {
    setOpen(false);
    setValue("");
  };

  const submit = async () => {
    if (!value.trim()) return close();
    await onSubmit(value.trim());
    setValue("");
    ref.current?.focus();
  };

  useEffect(() => {
    if (!shortcutHint) return;
    const handler = () => setOpen(true);
    window.addEventListener(`flowboard:shortcut-${shortcutHint}`, handler);
    return () => window.removeEventListener(`flowboard:shortcut-${shortcutHint}`, handler);
  }, [shortcutHint]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-1.5 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-[13px] font-medium text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
      >
        <Plus className="size-4" />
        {triggerLabel}
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <Textarea
        ref={ref}
        autoFocus
        rows={2}
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
          if (e.key === "Escape") close();
        }}
        className="text-[13.5px]"
      />
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={submit} loading={submitting}>
          Add
        </Button>
        <button onClick={close} className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground hover:bg-surface-hover">
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
