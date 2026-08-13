import { useMemo } from "react";
import { addDays, differenceInCalendarDays, eachDayOfInterval, format, isToday, parseISO } from "date-fns";
import { useNavigate } from "react-router-dom";
import type { ViewCard } from "@/types";
import { cn } from "@/lib/utils";

const DAY_WIDTH = 36;

export function TimelineView({
  cards,
  groupBy = "list_name",
  onCardClick,
}: {
  cards: ViewCard[];
  groupBy?: "list_name" | "board_name";
  onCardClick?: (card: ViewCard) => void;
}) {
  const navigate = useNavigate();
  const dated = useMemo(() => cards.filter((c) => c.due_date), [cards]);

  const { days, rangeStart } = useMemo(() => {
    if (dated.length === 0) {
      const start = addDays(new Date(), -3);
      return { days: eachDayOfInterval({ start, end: addDays(start, 21) }), rangeStart: start };
    }
    const dates = dated.flatMap((c) => [c.start_date ? parseISO(c.start_date) : parseISO(c.due_date!), parseISO(c.due_date!)]);
    const min = new Date(Math.min(...dates.map((d) => d.getTime())));
    const max = new Date(Math.max(...dates.map((d) => d.getTime())));
    const start = addDays(min, -2);
    const end = addDays(max, 3);
    return { days: eachDayOfInterval({ start, end }), rangeStart: start };
  }, [dated]);

  const groups = useMemo(() => {
    const map = new Map<string, ViewCard[]>();
    for (const card of dated) {
      const key = groupBy === "board_name" ? card.board_name ?? "Board" : card.list_name;
      const list = map.get(key) ?? [];
      list.push(card);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [dated, groupBy]);

  const handleClick = (card: ViewCard) => {
    if (onCardClick) onCardClick(card);
    else navigate(`/boards/${card.board_id}?card=${card.id}`);
  };

  if (dated.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center text-center">
        <p className="text-[14px] font-medium text-foreground">Nothing scheduled yet</p>
        <p className="mt-1 text-[13px] text-muted-foreground">Cards with a due date will appear on the timeline.</p>
      </div>
    );
  }

  const totalWidth = days.length * DAY_WIDTH;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex-1 overflow-auto">
        <div style={{ width: totalWidth + 180 }}>
          {/* Date header */}
          <div className="sticky top-0 z-10 flex border-b border-border bg-surface">
            <div className="w-[180px] shrink-0 border-r border-border" />
            <div className="flex">
              {days.map((day) => (
                <div
                  key={day.toISOString()}
                  style={{ width: DAY_WIDTH }}
                  className={cn(
                    "shrink-0 border-r border-border py-1.5 text-center text-[10.5px] font-medium text-muted-foreground",
                    isToday(day) && "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200",
                  )}
                >
                  <div>{format(day, "d")}</div>
                  {(day.getDate() === 1 || days[0] === day) && (
                    <div className="text-[9.5px] uppercase tracking-wide">{format(day, "MMM")}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Rows grouped by list/board */}
          {groups.map(([groupName, groupCards]) => (
            <div key={groupName}>
              <div className="flex bg-surface-secondary/50">
                <div className="w-[180px] shrink-0 truncate border-b border-r border-border px-3 py-1.5 text-[11.5px] font-semibold text-foreground">
                  {groupName}
                </div>
                <div style={{ width: totalWidth }} className="border-b border-border" />
              </div>
              {groupCards.map((card) => {
                const due = parseISO(card.due_date!);
                const start = card.start_date ? parseISO(card.start_date) : due;
                const offsetDays = Math.max(0, differenceInCalendarDays(start, rangeStart));
                const span = Math.max(1, differenceInCalendarDays(due, start) + 1);
                return (
                  <div key={card.id} className="flex items-center">
                    <div className="w-[180px] shrink-0 truncate border-r border-b border-border px-3 py-2 text-[12px] text-foreground">
                      {card.title}
                    </div>
                    <div style={{ width: totalWidth }} className="relative h-9 border-b border-border">
                      <button
                        onClick={() => handleClick(card)}
                        style={{ left: offsetDays * DAY_WIDTH + 2, width: span * DAY_WIDTH - 4 }}
                        className={cn(
                          "absolute top-1.5 flex h-6 items-center gap-1.5 rounded-[6px] px-2 text-[11px] font-medium text-white shadow-sm hover:opacity-90",
                          card.completed_at ? "bg-emerald-500" : "bg-primary",
                        )}
                        title={card.title}
                      >
                        <span className="size-1.5 shrink-0 rounded-full bg-white/70" />
                        <span className="truncate">{card.title}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}