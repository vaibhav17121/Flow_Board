import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Topbar } from "@/components/layout/Topbar";
import { CommandPalette } from "@/components/command/CommandPalette";
import { ShortcutsHelpDialog } from "@/components/command/ShortcutsHelpDialog";
import { CreateBoardDialog } from "@/components/board/CreateBoardDialog";
import { useGlobalShortcuts } from "@/hooks/useGlobalShortcuts";
import { useUIStore } from "@/stores/uiStore";
import { useWorkspaces } from "@/hooks/useWorkspaces";

export function AppLayout() {
  useGlobalShortcuts();
  const { createBoardOpen, setCreateBoardOpen } = useUIStore();
  const { currentWorkspace } = useWorkspaces();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <MobileNav />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <CommandPalette />
      <ShortcutsHelpDialog />
      {currentWorkspace && (
        <CreateBoardDialog open={createBoardOpen} onOpenChange={setCreateBoardOpen} workspaceId={currentWorkspace.id} />
      )}
    </div>
  );
}
