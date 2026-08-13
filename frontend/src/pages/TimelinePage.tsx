import { useState } from "react";
import { BarChart3 } from "lucide-react";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { useWorkspaceCards } from "@/hooks/useWorkspaceCards";
import { TimelineView } from "@/components/views/TimelineView";
import { CardDetailModal } from "@/components/card/CardDetailModal";
import { useBoard } from "@/hooks/useBoards";
import { ComingSoon } from "@/components/common/ComingSoon";
import { Skeleton } from "@/components/ui/Skeleton";
import { contextCardsToViewCards } from "@/lib/viewCards";
import type { ViewCard } from "@/types";

export function TimelinePage() {
  const { currentWorkspace } = useWorkspaces();
  const cards = useWorkspaceCards(currentWorkspace?.id ?? null);
  const [selected, setSelected] = useState<ViewCard | null>(null);
  const board = useBoard(selected?.board_id);

  if (!currentWorkspace) {
    return <ComingSoon icon={BarChart3} title="Create a workspace first" description="Timeline lays out every board's schedule side by side." />;
  }

  if (cards.isLoading) {
    return (
      <div className="space-y-3 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pt-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Timeline</h1>
        <p className="mt-1 text-[14px] text-muted-foreground">Every scheduled card in {currentWorkspace.name}, grouped by board.</p>
      </div>
      <div className="flex-1 overflow-hidden">
        <TimelineView cards={contextCardsToViewCards(cards.data ?? [])} groupBy="board_name" onCardClick={setSelected} />
      </div>

      {selected && board.data && <CardDetailModal cardId={selected.id} board={board.data} onClose={() => setSelected(null)} />}
    </div>
  );
}