import { useState } from "react";
import { ChevronsUpDown, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { CreateWorkspaceDialog } from "@/components/layout/CreateWorkspaceDialog";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { cn } from "@/lib/utils";

const ICON_BG: Record<string, string> = {
  indigo: "bg-[#6D59F5]",
  violet: "bg-[#8B78FD]",
  sky: "bg-[#3FA9F5]",
  emerald: "bg-[#22C58B]",
  amber: "bg-[#F0AB26]",
  rose: "bg-[#F2496B]",
};

export function WorkspaceSwitcher({ collapsed }: { collapsed?: boolean }) {
  const { workspaces, currentWorkspace } = useWorkspaces();
  const setCurrentWorkspaceId = useWorkspaceStore((s) => s.setCurrentWorkspaceId);
  const [createOpen, setCreateOpen] = useState(false);

  if (!currentWorkspace) {
    return <div className="h-10 animate-pulse rounded-[var(--radius-md)] bg-surface-secondary" />;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              "flex w-full items-center gap-2.5 rounded-[var(--radius-md)] px-2 py-2 text-left transition-colors hover:bg-surface-hover",
              collapsed && "justify-center",
            )}
          >
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[12px] font-semibold text-white",
                ICON_BG[currentWorkspace.icon_color] ?? ICON_BG.indigo,
              )}
            >
              {currentWorkspace.name.slice(0, 1).toUpperCase()}
            </span>
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-foreground">
                  {currentWorkspace.name}
                </span>
                <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
              </>
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[260px]">
          <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
          {workspaces.map((ws) => (
            <DropdownMenuItem key={ws.id} onSelect={() => setCurrentWorkspaceId(ws.id)}>
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[11px] font-semibold text-white",
                  ICON_BG[ws.icon_color] ?? ICON_BG.indigo,
                )}
              >
                {ws.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1 truncate">{ws.name}</span>
              {ws.id === currentWorkspace.id && <span className="size-1.5 rounded-full bg-primary" />}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            Create workspace
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <CreateWorkspaceDialog open={createOpen} onOpenChange={setCreateOpen} />
    </>
  );
}
