import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Calendar } from "lucide-react";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { useWorkspaceCards } from "@/hooks/useWorkspaceCards";
import { CalendarView } from "@/components/views/CalendarView";
import { CardDetailModal } from "@/components/card/CardDetailModal";
import { useBoard } from "@/hooks/useBoards";
import { ComingSoon } from "@/components/common/ComingSoon";
import { Skeleton } from "@/components/ui/Skeleton";
import { cardService } from "@/services/cardService";
import { apiErrorMessage } from "@/services/api";
import { contextCardsToViewCards } from "@/lib/viewCards";
import type { ViewCard } from "@/types";

export function CalendarPage() {
  const { currentWorkspace } = useWorkspaces();
  const cards = useWorkspaceCards(currentWorkspace?.id ?? null);
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<ViewCard | null>(null);
  const board = useBoard(selected?.board_id);

  if (!currentWorkspace) {
    return <ComingSoon icon={Calendar} title="Create a workspace first" description="Calendar shows due dates across all of a workspace's boards." />;
  }

  if (cards.isLoading) {
    return (
      <div className="space-y-3 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  const handleReschedule = async (cardId: string, newDateIso: string) => {
    try {
      await cardService.update(cardId, { due_date: newDateIso });
      queryClient.invalidateQueries({ queryKey: ["workspace-cards", currentWorkspace.id] });
    } catch (error) {
      toast.error(apiErrorMessage(error, "Couldn't reschedule card"));
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pt-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Calendar</h1>
        <p className="mt-1 text-[14px] text-muted-foreground">Every due date across {currentWorkspace.name}.</p>
      </div>
      <div className="flex-1 overflow-hidden">
        <CalendarView cards={contextCardsToViewCards(cards.data ?? [])} onReschedule={handleReschedule} onCardClick={setSelected} />
      </div>

      {selected && board.data && <CardDetailModal cardId={selected.id} board={board.data} onClose={() => setSelected(null)} />}
    </div>
  );
}