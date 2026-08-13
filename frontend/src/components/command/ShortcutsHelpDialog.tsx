import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { useUIStore } from "@/stores/uiStore";

const SHORTCUTS: { keys: string; label: string }[] = [
  { keys: "Ctrl / ⌘ + K", label: "Open search & commands" },
  { keys: "/", label: "Open search & commands" },
  { keys: "B", label: "Create a new board" },
  { keys: "N", label: "Create a new card (on a board)" },
  { keys: "Esc", label: "Close the open modal" },
  { keys: "Enter", label: "Save the current field" },
  { keys: "Ctrl / ⌘ + Enter", label: "Submit a comment" },
  { keys: "?", label: "Show this help" },
];

export function ShortcutsHelpDialog() {
  const { shortcutsHelpOpen, setShortcutsHelpOpen } = useUIStore();

  return (
    <Dialog open={shortcutsHelpOpen} onOpenChange={setShortcutsHelpOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Move around Flowboard without touching the mouse.</DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          {SHORTCUTS.map((s) => (
            <div key={s.label + s.keys} className="flex items-center justify-between py-1">
              <span className="text-[13.5px] text-foreground">{s.label}</span>
              <kbd className="rounded-[var(--radius-sm)] border border-border bg-surface-secondary px-2 py-1 text-[12px] font-medium text-muted-foreground">
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
