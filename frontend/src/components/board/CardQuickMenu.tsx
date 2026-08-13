import { ArrowRightLeft, Archive, Copy, MoreHorizontal, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { cn } from "@/lib/utils";

export interface QuickMenuList {
  id: string;
  name: string;
}

export function CardQuickMenu({
  lists,
  currentListId,
  onMove,
  onDuplicate,
  onArchive,
  onDelete,
  className,
}: {
  lists: QuickMenuList[];
  currentListId: string;
  onMove: (listId: string) => void;
  onDuplicate: () => void;
  onArchive: () => void;
  onDelete: () => void;
  className?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground opacity-0 transition-opacity hover:bg-surface-hover hover:text-foreground group-hover:opacity-100 focus:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100",
            className,
          )}
          aria-label="Card actions"
        >
          <MoreHorizontal className="size-3.5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <ArrowRightLeft className="size-4" />
            Move to
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {lists
              .filter((l) => l.id !== currentListId)
              .map((l) => (
                <DropdownMenuItem key={l.id} onSelect={() => onMove(l.id)}>
                  {l.name}
                </DropdownMenuItem>
              ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem onSelect={onDuplicate}>
          <Copy className="size-4" />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onArchive}>
          <Archive className="size-4" />
          Archive
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={onDelete}>
          <Trash2 className="size-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}