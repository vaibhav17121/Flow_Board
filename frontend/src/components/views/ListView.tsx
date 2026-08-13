import { format, isPast, parseISO } from "date-fns";
import { useNavigate } from "react-router-dom";
import type { ViewCard } from "@/types";
import { AvatarStack } from "@/components/ui/Avatar";
import { labelColorClasses, PRIORITY_META } from "@/lib/labelColor";
import { cn } from "@/lib/utils";

export function ListView({
  cards,
  showBoard = false,
  onCardClick,
}: {
  cards: ViewCard[];
  showBoard?: boolean;
  onCardClick?: (card: ViewCard) => void;
}) {
  const navigate = useNavigate();

  const handleClick = (card: ViewCard) => {
    if (onCardClick) onCardClick(card);
    else navigate(`/boards/${card.board_id}?card=${card.id}`);
  };

  if (cards.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center text-center">
        <p className="text-[14px] font-medium text-foreground">No cards to show</p>
        <p className="mt-1 text-[13px] text-muted-foreground">Cards matching your filters will appear here.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-border text-[11.5px] font-semibold uppercase tracking-wide text-muted-foreground">
            <th className="px-3 py-2.5">Task</th>
            <th className="px-3 py-2.5">Status</th>
            {showBoard && <th className="px-3 py-2.5">Board</th>}
            <th className="px-3 py-2.5">Assignee</th>
            <th className="px-3 py-2.5">Priority</th>
            <th className="px-3 py-2.5">Due date</th>
            <th className="px-3 py-2.5">Labels</th>
          </tr>
        </thead>
        <tbody>
          {cards.map((card) => {
            const priority = PRIORITY_META[card.priority];
            const overdue = card.due_date && !card.completed_at && isPast(parseISO(card.due_date));
            return (
              <tr
                key={card.id}
                onClick={() => handleClick(card)}
                className="cursor-pointer border-b border-border last:border-0 hover:bg-surface-hover"
              >
                <td className="max-w-[280px] truncate px-3 py-2.5 font-medium text-foreground">{card.title}</td>
                <td className="px-3 py-2.5">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11.5px] font-medium",
                      card.completed_at ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-surface-secondary text-muted-foreground",
                    )}
                  >
                    {card.list_name}
                  </span>
                </td>
                {showBoard && <td className="px-3 py-2.5 text-muted-foreground">{card.board_name}</td>}
                <td className="px-3 py-2.5">
                  {card.assignees.length > 0 ? <AvatarStack people={card.assignees} size="xs" max={3} /> : <span className="text-muted-foreground">—</span>}
                </td>
                <td className="px-3 py-2.5">
                  <span className={cn("flex items-center gap-1.5 font-medium", priority.color)}>
                    <span className={cn("size-1.5 rounded-full", priority.dot)} />
                    {priority.label}
                  </span>
                </td>
                <td className={cn("px-3 py-2.5", overdue ? "font-medium text-danger-500" : "text-muted-foreground")}>
                  {card.due_date ? format(parseISO(card.due_date), "MMM d, yyyy") : "—"}
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex flex-wrap gap-1">
                    {card.labels.map((label) => {
                      const c = labelColorClasses(label.color);
                      return (
                        <span key={label.id} className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", c.bg, c.text)}>
                          {label.name}
                        </span>
                      );
                    })}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}