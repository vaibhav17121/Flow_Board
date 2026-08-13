import { useMemo, useState } from "react";
import { ListChecks } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { useWorkspaceCards } from "@/hooks/useWorkspaceCards";
import { useBoard } from "@/hooks/useBoards";
import { ListView } from "@/components/views/ListView";
import { CardDetailModal } from "@/components/card/CardDetailModal";
import { ComingSoon } from "@/components/common/ComingSoon";
import { Skeleton } from "@/components/ui/Skeleton";
import { contextCardsToViewCards } from "@/lib/viewCards";
import type { ViewCard } from "@/types";

export function MyTasksPage() {
  const user = useAuthStore((s) => s.user);
  const { currentWorkspace } = useWorkspaces();
  const cards = useWorkspaceCards(currentWorkspace?.id ?? null);
  const [selected, setSelected] = useState<ViewCard | null>(null);
  const board = useBoard(selected?.board_id);
  const [hideDone, setHideDone] = useState(true);

  const myCards = useMemo(() => {
    const all = contextCardsToViewCards(cards.data ?? []).filter((c) => c.assignees.some((a) => a.id === user?.id));
    return hideDone ? all.filter((c) => !c.completed_at) : all;
  }, [cards.data, user?.id, hideDone]);

  if (!currentWorkspace) {
    return <ComingSoon icon={ListChecks} title="Create a workspace first" description="My Tasks shows everything assigned to you." />;
  }

  if (cards.isLoading) {
    return (
      <div className="space-y-3 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">My Tasks</h1>
          <p className="mt-1 text-[14px] text-muted-foreground">Everything assigned to you in {currentWorkspace.name}.</p>
        </div>
        <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} className="size-3.5 accent-[var(--color-primary)]" />
          Hide completed
        </label>
      </div>
      <ListView cards={myCards} showBoard onCardClick={setSelected} />

      {selected && board.data && <CardDetailModal cardId={selected.id} board={board.data} onClose={() => setSelected(null)} />}
    </div>
  );
}