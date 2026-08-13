import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useBoard } from "@/hooks/useBoards";
import { BoardHeader, type BoardFilters } from "@/components/board/BoardHeader";
import { KanbanBoard } from "@/components/board/KanbanBoard";
import type { BoardViewMode } from "@/components/board/ViewSwitcher";
import { ListView } from "@/components/views/ListView";
import { CalendarView } from "@/components/views/CalendarView";
import { TimelineView } from "@/components/views/TimelineView";
import { CardDetailModal } from "@/components/card/CardDetailModal";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { cardService } from "@/services/cardService";
import { apiErrorMessage } from "@/services/api";
import { boardToViewCards } from "@/lib/viewCards";
import type { Card as CardType, ViewCard } from "@/types";

export function BoardDetailPage() {
  const { boardId } = useParams<{ boardId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const board = useBoard(boardId);
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState<BoardFilters>({ search: "", priorities: [], labelIds: [] });
  const [viewMode, setViewMode] = useState<BoardViewMode>("board");
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  useEffect(() => {
    const cardParam = searchParams.get("card");
    if (cardParam) setSelectedCardId(cardParam);
  }, [searchParams]);

  const closeCard = () => {
    setSelectedCardId(null);
    if (searchParams.get("card")) {
      const next = new URLSearchParams(searchParams);
      next.delete("card");
      setSearchParams(next, { replace: true });
    }
  };

  const lists = useMemo(() => {
    if (!board.data) return [];
    const search = filters.search.trim().toLowerCase();
    const hasFilter = search || filters.priorities.length || filters.labelIds.length;
    if (!hasFilter) return board.data.lists;
    return board.data.lists.map((list) => ({
      ...list,
      cards: list.cards.filter((card) => {
        if (search && !card.title.toLowerCase().includes(search)) return false;
        if (filters.priorities.length && !filters.priorities.includes(card.priority)) return false;
        if (filters.labelIds.length && !card.labels.some((l) => filters.labelIds.includes(l.id))) return false;
        return true;
      }),
    }));
  }, [board.data, filters]);

  const viewCards: ViewCard[] = useMemo(() => {
    if (!board.data) return [];
    return boardToViewCards({ ...board.data, lists });
  }, [board.data, lists]);

  const handleReschedule = async (cardId: string, newDateIso: string) => {
    try {
      await cardService.update(cardId, { due_date: newDateIso });
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    } catch (error) {
      toast.error(apiErrorMessage(error, "Couldn't reschedule card"));
    }
  };

  if (board.isError) {
    return (
      <ErrorState
        title="Couldn't load this board"
        description="It may have been deleted, or you may not have access anymore."
        onRetry={() => board.refetch()}
      />
    );
  }

  if (board.isLoading || !board.data || !boardId) {
    return (
      <div className="flex h-full flex-col">
        <div className="h-14 border-b border-border bg-surface" />
        <div className="flex flex-1 gap-4 overflow-x-auto p-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-full w-[280px] shrink-0" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <BoardHeader
        board={board.data}
        filters={filters}
        onFiltersChange={setFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {viewMode === "board" && (
        <KanbanBoard boardId={boardId} lists={lists} onCardClick={(card: CardType) => setSelectedCardId(card.id)} />
      )}
      {viewMode === "list" && (
        <div className="flex-1 overflow-y-auto p-5">
          <ListView cards={viewCards} onCardClick={(card) => setSelectedCardId(card.id)} />
        </div>
      )}
      {viewMode === "calendar" && (
        <div className="flex-1 overflow-hidden">
          <CalendarView cards={viewCards} onReschedule={handleReschedule} onCardClick={(card) => setSelectedCardId(card.id)} />
        </div>
      )}
      {viewMode === "timeline" && (
        <div className="flex-1 overflow-hidden">
          <TimelineView cards={viewCards} onCardClick={(card) => setSelectedCardId(card.id)} />
        </div>
      )}

      {selectedCardId && <CardDetailModal cardId={selectedCardId} board={board.data} onClose={closeCard} />}
    </div>
  );
}