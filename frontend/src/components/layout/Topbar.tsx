import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";
import { LogoMark } from "@/components/common/Logo";
import { useUIStore } from "@/stores/uiStore";

const TITLES: { prefix: string; label: string }[] = [
  { prefix: "/dashboard", label: "Home" },
  { prefix: "/my-tasks", label: "My Tasks" },
  { prefix: "/inbox", label: "Inbox" },
  { prefix: "/boards", label: "Boards" },
  { prefix: "/calendar", label: "Calendar" },
  { prefix: "/timeline", label: "Timeline" },
  { prefix: "/analytics", label: "Analytics" },
  { prefix: "/members", label: "Members" },
  { prefix: "/settings", label: "Settings" },
];

export function usePageTitle(): string {
  const { pathname } = useLocation();
  return TITLES.find((t) => pathname.startsWith(t.prefix))?.label ?? "Flowboard";
}

export function Topbar() {
  const { setMobileNavOpen } = useUIStore();
  const title = usePageTitle();

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 md:hidden">
      <button
        onClick={() => setMobileNavOpen(true)}
        className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-foreground hover:bg-surface-hover"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </button>
      <LogoMark className="size-6" />
      <span className="text-[15px] font-semibold text-foreground">{title}</span>
    </header>
  );
}
