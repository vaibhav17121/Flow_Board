import { useSortable } from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, MoreHorizontal, Pencil, Archive, Trash2 } from "lucide-react";
import { useState } from "react";
import type { BoardList, Card as CardType } from "@/types";
import { SortableCard } from "@/components/board/SortableCard";
import type { QuickMenuList } from "@/components/board/CardQuickMenu";
import { InlineComposer } from "@/components/board/InlineComposer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { cn } from "@/lib/utils";

export function SortableColumn({
  list,
  onAddCard,
  onRename,
  onArchive,
  onDelete,
  onCardClick,
  addingCard,
  isFirst,
  allLists,
  onMoveCard,
  onDuplicateCard,
  onArchiveCard,
  onDeleteCard,
}: {
  list: BoardList;
  onAddCard: (title: string) => Promise<void> | void;
  onRename: (name: string) => Promise<void> | void;
  onArchive: () => void;
  onDelete: () => void;
  onCardClick?: (card: CardType) => void;
  addingCard?: boolean;
  isFirst?: boolean;
  allLists?: QuickMenuList[];
  onMoveCard?: (cardId: string, listId: string) => void;
  onDuplicateCard?: (cardId: string) => void;
  onArchiveCard?: (cardId: string) => void;
  onDeleteCard?: (cardId: string) => void;
}) {
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(list.name);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: list.id,
    data: { type: "list" },
  });
  const { setNodeRef: setDropRef, isOver } = useDroppable({ id: list.id, data: { type: "list-drop", listId: list.id } });

  const submitRename = async () => {
    setRenaming(false);
    const trimmed = name.trim();
    if (trimmed && trimmed !== list.name) await onRename(trimmed);
    else setName(list.name);
  };

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("flex h-full w-[280px] shrink-0 flex-col rounded-[var(--radius-lg)] bg-surface-secondary", isDragging && "opacity-50")}
    >
      <div className="flex items-center gap-1 px-2 pb-2 pt-3">
        <button {...attributes} {...listeners} className="flex size-6 shrink-0 cursor-grab touch-none items-center justify-center text-muted-foreground/60 hover:text-muted-foreground active:cursor-grabbing">
          <GripVertical className="size-3.5" />
        </button>
        {renaming ? (
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={submitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") submitRename();
              if (e.key === "Escape") {
                setName(list.name);
                setRenaming(false);
              }
            }}
            className="h-8 text-[13.5px] font-semibold"
          />
        ) : (
          <button onClick={() => setRenaming(true)} className="min-w-0 flex-1 truncate text-left text-[13.5px] font-semibold text-foreground">
            {list.name}
          </button>
        )}
        <span
          className={cn(
            "shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground",
            list.is_done_list && "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
          )}
        >
          {list.cards.length}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground hover:bg-surface-hover hover:text-foreground">
              <MoreHorizontal className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setRenaming(true)}>
              <Pencil className="size-4" /> Rename list
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onArchive}>
              <Archive className="size-4" /> Archive list
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onSelect={() => setDeleteOpen(true)}>
              <Trash2 className="size-4" /> Delete list
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this list?"
        description={`"${list.name}" and its ${list.cards.length} card${list.cards.length === 1 ? "" : "s"} will be removed from the board.`}
        confirmLabel="Delete list"
        onConfirm={() => {
          onDelete();
          setDeleteOpen(false);
        }}
      />

      <SortableContext items={list.cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div
          ref={setDropRef}
          className={cn(
            "flex-1 space-y-2 overflow-y-auto rounded-[var(--radius-md)] px-2 pb-2 no-scrollbar transition-colors",
            isOver && "bg-primary-100/40 dark:bg-primary-900/20",
          )}
        >
          {list.cards.map((card) => (
            <SortableCard
              key={card.id}
              card={card}
              onClick={() => onCardClick?.(card)}
              lists={allLists}
              onMove={onMoveCard ? (listId) => onMoveCard(card.id, listId) : undefined}
              onDuplicate={onDuplicateCard ? () => onDuplicateCard(card.id) : undefined}
              onArchive={onArchiveCard ? () => onArchiveCard(card.id) : undefined}
              onDelete={onDeleteCard ? () => onDeleteCard(card.id) : undefined}
            />
          ))}
        </div>
      </SortableContext>

      <div className="px-2 pb-2">
        <InlineComposer
          placeholder="Enter a title for this card…"
          triggerLabel="Add a card"
          onSubmit={onAddCard}
          submitting={addingCard}
          shortcutHint={isFirst ? "new-card" : undefined}
        />
      </div>
    </div>
  );
}
