import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Card as CardType } from "@/types";
import { KanbanCardItem } from "@/components/board/KanbanCardItem";
import type { QuickMenuList } from "@/components/board/CardQuickMenu";
import { cn } from "@/lib/utils";

export function SortableCard({
  card,
  onClick,
  lists,
  onMove,
  onDuplicate,
  onArchive,
  onDelete,
}: {
  card: CardType;
  onClick?: () => void;
  lists?: QuickMenuList[];
  onMove?: (listId: string) => void;
  onDuplicate?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: "card", listId: card.list_id },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      className={cn("touch-none", isDragging && "opacity-40")}
    >
      <KanbanCardItem
        card={card}
        onClick={onClick}
        lists={lists}
        onMove={onMove}
        onDuplicate={onDuplicate}
        onArchive={onArchive}
        onDelete={onDelete}
      />
    </div>
  );
}