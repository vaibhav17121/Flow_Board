import {
  BarChart3,
  Calendar,
  HelpCircle,
  Inbox,
  Kanban,
  LayoutGrid,
  ListChecks,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { LogoMark } from "@/components/common/Logo";
import { WorkspaceSwitcher } from "@/components/layout/WorkspaceSwitcher";
import { UserMenu } from "@/components/layout/UserMenu";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { Tooltip } from "@/components/ui/Tooltip";
import { useUIStore } from "@/stores/uiStore";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { to: "/dashboard", label: "Home", icon: LayoutGrid },
  { to: "/my-tasks", label: "My Tasks", icon: ListChecks },
  { to: "/inbox", label: "Inbox", icon: Inbox },
  { to: "/boards", label: "Boards", icon: Kanban },
  { to: "/calendar", label: "Calendar", icon: Calendar },
  { to: "/timeline", label: "Timeline", icon: BarChart3 },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/members", label: "Members", icon: Users },
];

function navLinkClass(isActive: boolean, collapsed?: boolean) {
  return cn(
    "flex items-center gap-3 rounded-[var(--radius-md)] px-2.5 py-2 text-[13.5px] font-medium transition-colors",
    collapsed && "justify-center px-0",
    isActive
      ? "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200"
      : "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
  );
}

export function SidebarNavContent({
  collapsed,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const setShortcutsHelpOpen = useUIStore((s) => s.setShortcutsHelpOpen);
  const setCommandPaletteOpen = useUIStore((s) => s.setCommandPaletteOpen);

  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex items-center gap-2 px-4 pt-5", collapsed && "justify-center px-0")}>
        <LogoMark />
        {!collapsed && <span className="text-[15px] font-semibold tracking-tight text-foreground">Flowboard</span>}
      </div>

      <div className="mt-5 px-3">
        <WorkspaceSwitcher collapsed={collapsed} />
      </div>

      <div className="mt-2 px-3">
        {collapsed ? (
          <Tooltip content="Search (Ctrl+K)" side="right">
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="flex w-full items-center justify-center rounded-[var(--radius-md)] py-2 text-muted-foreground hover:bg-surface-hover"
            >
              <Search className="size-4" />
            </button>
          </Tooltip>
        ) : (
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="flex w-full items-center gap-2.5 rounded-[var(--radius-md)] border border-border bg-surface px-2.5 py-2 text-left text-[13px] text-muted-foreground shadow-[var(--shadow-soft)] hover:bg-surface-hover"
          >
            <Search className="size-3.5" />
            <span className="flex-1">Search</span>
            <kbd className="rounded-[4px] border border-border bg-surface-secondary px-1.5 py-0.5 text-[10.5px]">Ctrl K</kbd>
          </button>
        )}
      </div>

      <nav className="mt-3 flex-1 space-y-0.5 overflow-y-auto px-3 no-scrollbar">
        {NAV_ITEMS.map((item) => {
          const link = (
            <NavLink key={item.to} to={item.to} onClick={onNavigate} className={({ isActive }) => navLinkClass(isActive, collapsed)}>
              <item.icon className="size-[17px] shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
          return collapsed ? (
            <Tooltip key={item.to} content={item.label} side="right">
              {link}
            </Tooltip>
          ) : (
            link
          );
        })}
      </nav>

      <div className="space-y-0.5 border-t border-border px-3 py-3">
        <NavLink to="/settings" onClick={onNavigate} className={({ isActive }) => navLinkClass(isActive, collapsed)}>
          <Settings className="size-[17px] shrink-0" />
          {!collapsed && <span>Settings</span>}
        </NavLink>

        <div className={cn("flex items-center gap-1 px-2.5 pt-1", collapsed && "flex-col px-0")}>
          <button
            onClick={() => setShortcutsHelpOpen(true)}
            aria-label="Keyboard shortcuts"
            className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <HelpCircle className="size-[17px]" />
          </button>
          <NotificationBell collapsed={collapsed} />
          <ThemeToggle />
        </div>

        <div className="pt-1">
          <UserMenu collapsed={collapsed} />
        </div>
      </div>
    </div>
  );
}
