import { Moon, Sun } from "lucide-react";
import { useThemeStore } from "@/stores/themeStore";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useThemeStore();
  return (
    <Tooltip content={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
      <button
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className={cn(
          "relative inline-flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground",
          className,
        )}
      >
        {theme === "dark" ? <Moon className="size-[17px]" /> : <Sun className="size-[17px]" />}
      </button>
    </Tooltip>
  );
}
