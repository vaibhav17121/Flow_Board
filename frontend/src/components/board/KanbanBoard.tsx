import { useEffect, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { useQueryClient } from "@tanstack/react-query";
import type { BoardList, Card as CardType } from "@/types";
import { SortableColumn } from "@/components/board/SortableColumn";
import { KanbanCardItem } from "@/components/board/KanbanCardItem";
import { InlineComposer } from "@/components/board/InlineComposer";
import { useCreateCard } from "@/hooks/useCardMutations";
import { useCreateList, useRenameList, useArchiveList, useDeleteList } from "@/hooks/useListMutations";
import { cardService } from "@/services/cardService";
import { listService } from "@/services/listService";
import { positionForIndex } from "@/lib/position";
import { apiErrorMessage } from "@/services/api";
import { toast } from "sonner";

export function KanbanBoard({
  boardId,
  lists,
  onCardClick,
}: {
  boardId: string;
  lists: BoardList[];
  onCardClick?: (card: CardType) => void;
}) {
  const queryClient = useQueryClient();
  const [columns, setColumns] = useState<BoardList[]>(lists);
  const [activeCard, setActiveCard] = useState<CardType | null>(null);
  const [activeList, setActiveList] = useState<BoardList | null>(null);

  const createCard = useCreateCard(boardId);
  const createList = useCreateList(boardId);
  const renameList = useRenameList(boardId);
  const archiveList = useArchiveList(boardId);
  const deleteList = useDeleteList(boardId);

  useEffect(() => {
    setColumns(lists);
  }, [lists]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
  );

  const findColumnOfCard = (cardId: string, cols: BoardList[]) => cols.find((c) => c.cards.some((card) => card.id === cardId));

  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    if (active.data.current?.type === "list") {
      setActiveList(columns.find((c) => c.id === active.id) ?? null);
    } else {
      const col = findColumnOfCard(String(active.id), columns);
      const card = col?.cards.find((c) => c.id === active.id) ?? null;
      setActiveCard(card);
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over || active.data.current?.type === "list") return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    setColumns((cols) => {
      const sourceCol = findColumnOfCard(activeId, cols);
      if (!sourceCol) return cols;

      const overIsColumn = cols.some((c) => c.id === overId);
      const destCol = overIsColumn ? cols.find((c) => c.id === overId)! : findColumnOfCard(overId, cols);
      if (!destCol) return cols;

      const card = sourceCol.cards.find((c) => c.id === activeId);
      if (!card) return cols;

      if (sourceCol.id === destCol.id) {
        const oldIndex = sourceCol.cards.findIndex((c) => c.id === activeId);
        const newIndex = overIsColumn ? sourceCol.cards.length - 1 : destCol.cards.findIndex((c) => c.id === overId);
        if (oldIndex === newIndex || newIndex < 0) return cols;
        return cols.map((c) => (c.id === sourceCol.id ? { ...c, cards: arrayMove(c.cards, oldIndex, newIndex) } : c));
      }

      const newIndex = overIsColumn ? destCol.cards.length : destCol.cards.findIndex((c) => c.id === overId);
      return cols.map((c) => {
        if (c.id === sourceCol.id) return { ...c, cards: c.cards.filter((x) => x.id !== activeId) };
        if (c.id === destCol.id) {
          const newCards = [...c.cards];
          newCards.splice(newIndex < 0 ? newCards.length : newIndex, 0, { ...card, list_id: destCol.id });
          return { ...c, cards: newCards };
        }
        return c;
      });
    });
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCard(null);
    setActiveList(null);
    if (!over) return;

    if (active.data.current?.type === "list") {
      const oldIndex = columns.findIndex((c) => c.id === active.id);
      const newIndex = columns.findIndex((c) => c.id === over.id);
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;
      const reordered = arrayMove(columns, oldIndex, newIndex);
      setColumns(reordered);
      const positions = reordered.map((c) => c.position).sort((a, b) => a - b);
      const newPosition = positionForIndex(positions, newIndex);
      try {
        await listService.reorder(String(active.id), newPosition);
        queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      } catch (error) {
        toast.error(apiErrorMessage(error, "Couldn't reorder list"));
        queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      }
      return;
    }

    const cardId = String(active.id);
    const destCol = findColumnOfCard(cardId, columns);
    if (!destCol) return;
    const index = destCol.cards.findIndex((c) => c.id === cardId);
    const siblingPositions = destCol.cards.filter((c) => c.id !== cardId).map((c) => c.position);
    const newPosition = positionForIndex(siblingPositions, index);

    try {
      await cardService.move(cardId, destCol.id, newPosition);
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    } catch (error) {
      toast.error(apiErrorMessage(error, "Couldn't move card"));
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    }
  }

  async function handleMoveCard(cardId: string, targetListId: string) {
    const targetCol = columns.find((c) => c.id === targetListId);
    if (!targetCol) return;
    const maxPosition = targetCol.cards.reduce((max, c) => Math.max(max, c.position), 0);
    setColumns((cols) => {
      const source = findColumnOfCard(cardId, cols);
      const card = source?.cards.find((c) => c.id === cardId);
      if (!source || !card) return cols;
      return cols.map((c) => {
        if (c.id === source.id) return { ...c, cards: c.cards.filter((x) => x.id !== cardId) };
        if (c.id === targetListId) return { ...c, cards: [...c.cards, { ...card, list_id: targetListId }] };
        return c;
      });
    });
    try {
      await cardService.move(cardId, targetListId, maxPosition + 1);
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      toast.success(`Moved to ${targetCol.name}`);
    } catch (error) {
      toast.error(apiErrorMessage(error, "Couldn't move card"));
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
    }
  }

  async function handleDuplicateCard(cardId: string) {
    try {
      await cardService.duplicate(cardId);
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      toast.success("Card duplicated");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Couldn't duplicate card"));
    }
  }

  async function handleArchiveCard(cardId: string) {
    try {
      await cardService.archive(cardId);
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      toast.success("Card archived");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Couldn't archive card"));
    }
  }

  async function handleDeleteCard(cardId: string) {
    try {
      await cardService.remove(cardId);
      queryClient.invalidateQueries({ queryKey: ["board", boardId] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      toast("Card deleted", {
        action: {
          label: "Undo",
          onClick: async () => {
            try {
              await cardService.restore(cardId);
              queryClient.invalidateQueries({ queryKey: ["board", boardId] });
              toast.success("Card restored");
            } catch {
              toast.error("Couldn't restore that card");
            }
          },
        },
      });
    } catch (error) {
      toast.error(apiErrorMessage(error, "Couldn't delete card"));
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-1 items-start gap-4 overflow-x-auto p-5">
        <SortableContext items={columns.map((c) => c.id)} strategy={horizontalListSortingStrategy}>
          {columns.map((list, index) => (
            <SortableColumn
              key={list.id}
              list={list}
              isFirst={index === 0}
              onCardClick={onCardClick}
              addingCard={createCard.isPending}
              onAddCard={async (title) => {
                await createCard.mutateAsync({ list_id: list.id, title });
              }}
              onRename={async (name) => {
                await renameList.mutateAsync({ listId: list.id, name });
              }}
              onArchive={() => archiveList.mutate({ listId: list.id, archived: true })}
              onDelete={() => deleteList.mutate(list.id)}
              allLists={columns.map((c) => ({ id: c.id, name: c.name }))}
              onMoveCard={handleMoveCard}
              onDuplicateCard={handleDuplicateCard}
              onArchiveCard={handleArchiveCard}
              onDeleteCard={handleDeleteCard}
            />
          ))}
        </SortableContext>

        <div className="w-[280px] shrink-0 rounded-[var(--radius-lg)] bg-surface-secondary/60 p-2">
          <InlineComposer
            placeholder="Enter list name…"
            triggerLabel="Add another list"
            submitting={createList.isPending}
            onSubmit={async (name) => {
              await createList.mutateAsync(name);
            }}
          />
        </div>
      </div>

      <DragOverlay>
        {activeCard ? (
          <div className="w-[264px] rotate-1 shadow-[var(--shadow-floating)]">
            <KanbanCardItem card={activeCard} />
          </div>
        ) : activeList ? (
          <div className="h-24 w-[280px] rounded-[var(--radius-lg)] bg-surface-secondary opacity-90 shadow-[var(--shadow-floating)]" />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
