import { CheckSquare, MessageSquare, Paperclip } from "lucide-react";
import { format, isPast, parseISO } from "date-fns";
import type { Card as CardType } from "@/types";
import { AvatarStack } from "@/components/ui/Avatar";
import { labelColorClasses, PRIORITY_META } from "@/lib/labelColor";
import { CardQuickMenu, type QuickMenuList } from "@/components/board/CardQuickMenu";
import { cn } from "@/lib/utils";

export function KanbanCardItem({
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
  const isOverdue = card.due_date && !card.completed_at && isPast(parseISO(card.due_date));
  const priority = PRIORITY_META[card.priority];
  const showMenu = lists && onMove && onDuplicate && onArchive && onDelete;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter") onClick?.();
      }}
      className="group flex w-full cursor-pointer flex-col gap-2 rounded-[var(--radius-md)] border border-border bg-surface p-3 text-left shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-elevated)]"
    >
      <div className="flex items-start justify-between gap-2">
        {card.labels.length > 0 ? (
          <div className="flex flex-1 flex-wrap gap-1.5">
            {card.labels.map((label) => {
              const c = labelColorClasses(label.color);
              return (
                <span key={label.id} className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", c.bg, c.text)}>
                  {label.name}
                </span>
              );
            })}
          </div>
        ) : (
          <div className="flex-1" />
        )}
        {showMenu && (
          <CardQuickMenu
            lists={lists}
            currentListId={card.list_id}
            onMove={onMove}
            onDuplicate={onDuplicate}
            onArchive={onArchive}
            onDelete={onDelete}
            className="-mr-1 -mt-1"
          />
        )}
      </div>

      <p className="text-[13.5px] font-medium leading-snug text-foreground">{card.title}</p>

      <div className="flex flex-wrap items-center gap-2.5 text-[11.5px] text-muted-foreground">
        {priority && card.priority !== "medium" && (
          <span className={cn("flex items-center gap-1 font-medium", priority.color)}>
            <span className={cn("size-1.5 rounded-full", priority.dot)} />
            {priority.label}
          </span>
        )}
        {card.due_date && (
          <span className={cn("flex items-center gap-1", isOverdue && "font-medium text-danger-500")}>
            {format(parseISO(card.due_date), "MMM d")}
          </span>
        )}
        {card.checklist_total > 0 && (
          <span className="flex items-center gap-1">
            <CheckSquare className="size-3" />
            {card.checklist_done}/{card.checklist_total}
          </span>
        )}
        {card.comment_count > 0 && (
          <span className="flex items-center gap-1">
            <MessageSquare className="size-3" />
            {card.comment_count}
          </span>
        )}
        {card.attachment_count > 0 && (
          <span className="flex items-center gap-1">
            <Paperclip className="size-3" />
            {card.attachment_count}
          </span>
        )}
      </div>

      {card.assignees.length > 0 && (
        <div className="flex items-center justify-end">
          <AvatarStack people={card.assignees} size="xs" max={3} />
        </div>
      )}
    </div>
  );
}