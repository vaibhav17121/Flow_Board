import { ChevronLeft, ChevronRight } from "lucide-react";
import { SidebarNavContent } from "@/components/layout/SidebarNavContent";
import { useUIStore } from "@/stores/uiStore";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  return (
    <aside
      className={cn(
        "relative hidden h-screen shrink-0 border-r border-border bg-surface transition-[width] duration-200 md:block",
        sidebarCollapsed ? "w-[68px]" : "w-[248px]",
      )}
    >
      <SidebarNavContent collapsed={sidebarCollapsed} />

      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-16 flex size-6 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground shadow-[var(--shadow-soft)] transition-colors hover:text-foreground"
        aria-label="Toggle sidebar"
      >
        {sidebarCollapsed ? <ChevronRight className="size-3.5" /> : <ChevronLeft className="size-3.5" />}
      </button>
    </aside>
  );
}
