import { useMemo, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { Kanban, Plus, Search, Star } from "lucide-react";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { useBoards } from "@/hooks/useBoards";
import { BoardCard } from "@/components/board/BoardCard";
import { CreateBoardDialog } from "@/components/board/CreateBoardDialog";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { ComingSoon } from "@/components/common/ComingSoon";
import { ErrorState } from "@/components/common/ErrorState";
import { cn } from "@/lib/utils";

export function BoardsPage() {
  const { currentWorkspace } = useWorkspaces();
  const [search, setSearch] = useState("");
  const [starredOnly, setStarredOnly] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const boards = useBoards(currentWorkspace?.id ?? null, { search: debouncedSearch, starred: starredOnly });

  const list = useMemo(() => boards.data ?? [], [boards.data]);

  if (!currentWorkspace) {
    return (
      <ComingSoon icon={Kanban} title="Create a workspace first" description="Boards live inside a workspace — set one up from the sidebar." />
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Boards</h1>
          <p className="mt-1 text-[14px] text-muted-foreground">{currentWorkspace.name}</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" />
          Create board
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search boards" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <button
          onClick={() => setStarredOnly((v) => !v)}
          className={cn(
            "flex items-center gap-1.5 rounded-[var(--radius-md)] border px-3 py-2 text-[13px] font-medium transition-colors",
            starredOnly
              ? "border-primary bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200"
              : "border-border text-muted-foreground hover:bg-surface-hover",
          )}
        >
          <Star className={cn("size-3.5", starredOnly && "fill-current")} />
          Starred
        </button>
      </div>

      {boards.isError ? (
        <ErrorState title="Couldn't load boards" onRetry={() => boards.refetch()} />
      ) : boards.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border py-16 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-[var(--radius-lg)] bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-300">
            <Kanban className="size-6" />
          </div>
          <h3 className="text-[15px] font-semibold text-foreground">
            {debouncedSearch || starredOnly ? "No boards match" : "No boards yet"}
          </h3>
          <p className="mt-1 max-w-xs text-[13.5px] text-muted-foreground">
            {debouncedSearch || starredOnly
              ? "Try a different search or clear your filters."
              : "Create your first board to start organizing work."}
          </p>
          {!debouncedSearch && !starredOnly && (
            <Button className="mt-4" onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" /> Create board
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((board) => (
            <BoardCard key={board.id} board={board} workspaceId={currentWorkspace.id} />
          ))}
        </div>
      )}

      <CreateBoardDialog open={createOpen} onOpenChange={setCreateOpen} workspaceId={currentWorkspace.id} />
    </div>
  );
}
