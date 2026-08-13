import { useMemo, useState } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { ViewCard } from "@/types";
import { Button } from "@/components/ui/Button";
import { PRIORITY_META } from "@/lib/labelColor";
import { cn } from "@/lib/utils";

type CalendarMode = "month" | "week" | "day";

function CardChip({ card, onClick }: { card: ViewCard; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: card.id });
  const priority = PRIORITY_META[card.priority];
  return (
    <button
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      style={transform ? { transform: `translate(${transform.x}px, ${transform.y}px)`, zIndex: 20 } : undefined}
      className={cn(
        "flex w-full items-center gap-1.5 truncate rounded-[4px] px-1.5 py-1 text-left text-[11.5px] font-medium",
        "bg-surface-secondary text-foreground hover:bg-surface-hover",
        card.completed_at && "text-muted-foreground line-through",
        isDragging && "opacity-50",
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", priority.dot)} />
      <span className="truncate">{card.title}</span>
    </button>
  );
}

function DayCell({
  date,
  cards,
  muted,
  onCardClick,
}: {
  date: Date;
  cards: ViewCard[];
  muted?: boolean;
  onCardClick: (card: ViewCard) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: date.toISOString() });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex min-h-[100px] flex-col gap-1 border-b border-r border-border p-1.5",
        muted && "bg-surface-secondary/40",
        isOver && "bg-primary-100/50 dark:bg-primary-900/20",
      )}
    >
      <span
        className={cn(
          "flex size-6 items-center justify-center rounded-full text-[12px] font-medium",
          isToday(date) ? "bg-primary text-primary-foreground" : muted ? "text-muted-foreground/50" : "text-foreground",
        )}
      >
        {format(date, "d")}
      </span>
      <div className="space-y-1 overflow-y-auto">
        {cards.slice(0, 4).map((card) => (
          <CardChip key={card.id} card={card} onClick={() => onCardClick(card)} />
        ))}
        {cards.length > 4 && <p className="px-1.5 text-[11px] text-muted-foreground">+{cards.length - 4} more</p>}
      </div>
    </div>
  );
}

export function CalendarView({
  cards,
  onReschedule,
  onCardClick,
}: {
  cards: ViewCard[];
  onReschedule: (cardId: string, newDateIso: string) => void;
  onCardClick?: (card: ViewCard) => void;
}) {
  const [anchor, setAnchor] = useState(() => new Date());
  const [mode, setMode] = useState<CalendarMode>("month");
  const navigate = useNavigate();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
  );

  const handleCardClick = (card: ViewCard) => {
    if (onCardClick) onCardClick(card);
    else navigate(`/boards/${card.board_id}?card=${card.id}`);
  };

  const cardsByDay = useMemo(() => {
    const map = new Map<string, ViewCard[]>();
    for (const card of cards) {
      if (!card.due_date) continue;
      const key = format(parseISO(card.due_date), "yyyy-MM-dd");
      const list = map.get(key) ?? [];
      list.push(card);
      map.set(key, list);
    }
    return map;
  }, [cards]);

  const days = useMemo(() => {
    if (mode === "month") {
      return eachDayOfInterval({
        start: startOfWeek(startOfMonth(anchor)),
        end: endOfWeek(endOfMonth(anchor)),
      });
    }
    if (mode === "week") {
      return eachDayOfInterval({ start: startOfWeek(anchor), end: endOfWeek(anchor) });
    }
    return [anchor];
  }, [anchor, mode]);

  const goPrev = () => setAnchor((d) => (mode === "month" ? addMonths(d, -1) : mode === "week" ? addWeeks(d, -1) : addDays(d, -1)));
  const goNext = () => setAnchor((d) => (mode === "month" ? addMonths(d, 1) : mode === "week" ? addWeeks(d, 1) : addDays(d, 1)));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const card = cards.find((c) => c.id === active.id);
    if (!card || !card.due_date) return;
    const targetDate = new Date(String(over.id));
    const original = parseISO(card.due_date);
    targetDate.setHours(original.getHours(), original.getMinutes());
    onReschedule(card.id, targetDate.toISOString());
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="icon" onClick={goPrev}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button variant="secondary" size="icon" onClick={goNext}>
            <ChevronRight className="size-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setAnchor(new Date())}>
            Today
          </Button>
          <p className="ml-1 text-[14.5px] font-semibold text-foreground">
            {mode === "day" ? format(anchor, "EEEE, MMM d yyyy") : format(anchor, "MMMM yyyy")}
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-[var(--radius-md)] border border-border p-0.5">
          {(["month", "week", "day"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "rounded-[var(--radius-sm)] px-2.5 py-1 text-[12.5px] font-medium capitalize transition-colors",
                mode === m ? "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200" : "text-muted-foreground hover:bg-surface-hover",
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        {mode === "day" ? (
          <div className="flex-1 overflow-y-auto p-4">
            <DayCell
              date={anchor}
              cards={cardsByDay.get(format(anchor, "yyyy-MM-dd")) ?? []}
              onCardClick={handleCardClick}
            />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-7 border-t border-l border-border">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="border-b border-r border-border bg-surface-secondary/60 px-2 py-1.5 text-center text-[11.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {d}
                </div>
              ))}
              {days.map((day) => (
                <DayCell
                  key={day.toISOString()}
                  date={day}
                  muted={mode === "month" && !isSameMonth(day, anchor)}
                  cards={(cardsByDay.get(format(day, "yyyy-MM-dd")) ?? []).filter((c) => isSameDay(parseISO(c.due_date!), day))}
                  onCardClick={handleCardClick}
                />
              ))}
            </div>
          </div>
        )}
      </DndContext>
    </div>
  );
}