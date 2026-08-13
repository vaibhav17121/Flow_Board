import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Copy, Filter, Search, Settings, Star, Trash2, X } from "lucide-react";
import type { BoardDetail } from "@/types";
import { AvatarStack } from "@/components/ui/Avatar";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { useToggleStar, useDeleteBoard, useDuplicateBoard, useUpdateBoard } from "@/hooks/useBoardMutations";
import { PRIORITY_META } from "@/lib/labelColor";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ViewSwitcher, type BoardViewMode } from "@/components/board/ViewSwitcher";

export interface BoardFilters {
  search: string;
  priorities: string[];
  labelIds: string[];
}

export function BoardHeader({
  board,
  filters,
  onFiltersChange,
  viewMode,
  onViewModeChange,
}: {
  board: BoardDetail;
  filters: BoardFilters;
  onFiltersChange: (filters: BoardFilters) => void;
  viewMode: BoardViewMode;
  onViewModeChange: (mode: BoardViewMode) => void;
}) {
  const navigate = useNavigate();
  const [titleEditing, setTitleEditing] = useState(false);
  const [title, setTitle] = useState(board.name);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const toggleStar = useToggleStar(board.workspace_id);
  const duplicateBoard = useDuplicateBoard(board.workspace_id);
  const deleteBoard = useDeleteBoard(board.workspace_id);
  const updateBoard = useUpdateBoard(board.id, board.workspace_id);

  const members = board.members.map((m) => m.user);
  const activeFilterCount = filters.priorities.length + filters.labelIds.length;

  const submitTitle = async () => {
    setTitleEditing(false);
    const trimmed = title.trim();
    if (trimmed && trimmed !== board.name) {
      await updateBoard.mutateAsync({ name: trimmed });
    } else {
      setTitle(board.name);
    }
  };

  const togglePriority = (p: string) => {
    onFiltersChange({
      ...filters,
      priorities: filters.priorities.includes(p) ? filters.priorities.filter((x) => x !== p) : [...filters.priorities, p],
    });
  };

  const toggleLabel = (id: string) => {
    onFiltersChange({
      ...filters,
      labelIds: filters.labelIds.includes(id) ? filters.labelIds.filter((x) => x !== id) : [...filters.labelIds, id],
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-border bg-surface px-5 py-3">
      <button
        onClick={() => navigate("/boards")}
        className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground hover:bg-surface-hover hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
      </button>

      {titleEditing ? (
        <Input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={submitTitle}
          onKeyDown={(e) => {
            if (e.key === "Enter") submitTitle();
            if (e.key === "Escape") {
              setTitle(board.name);
              setTitleEditing(false);
            }
          }}
          className="h-8 w-64 text-[16px] font-semibold"
        />
      ) : (
        <button onClick={() => setTitleEditing(true)} className="text-[16px] font-semibold text-foreground hover:underline">
          {board.name}
        </button>
      )}

      <button
        onClick={() => toggleStar.mutate(board.id)}
        className={cn(
          "flex size-8 items-center justify-center rounded-[var(--radius-sm)] transition-colors hover:bg-surface-hover",
          board.is_starred ? "text-amber-500" : "text-muted-foreground",
        )}
      >
        <Star className={cn("size-4", board.is_starred && "fill-amber-500")} />
      </button>

      <AvatarStack people={members} size="sm" max={5} />

      <ViewSwitcher value={viewMode} onChange={onViewModeChange} />

      <div className="ml-auto flex items-center gap-2">
        <div className="relative w-48">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search cards"
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            className="h-8 pl-8 text-[13px]"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="sm" className="relative">
              <Filter className="size-3.5" />
              Filter
              {activeFilterCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Priority</DropdownMenuLabel>
            {Object.entries(PRIORITY_META).map(([key, meta]) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={filters.priorities.includes(key)}
                onSelect={(e) => {
                  e.preventDefault();
                  togglePriority(key);
                }}
              >
                <span className={cn("mr-1.5 inline-block size-2 rounded-full", meta.dot)} />
                {meta.label}
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Labels</DropdownMenuLabel>
            {board.labels.map((label) => (
              <DropdownMenuCheckboxItem
                key={label.id}
                checked={filters.labelIds.includes(label.id)}
                onSelect={(e) => {
                  e.preventDefault();
                  toggleLabel(label.id);
                }}
              >
                {label.name}
              </DropdownMenuCheckboxItem>
            ))}
            {activeFilterCount > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => onFiltersChange({ ...filters, priorities: [], labelIds: [] })}>
                  <X className="size-4" /> Clear filters
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon">
              <Settings className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={async () => {
                const copy = await duplicateBoard.mutateAsync(board.id);
                navigate(`/boards/${copy.id}`);
              }}
            >
              <Copy className="size-4" /> Duplicate board
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() =>
                updateBoard.mutate(
                  { is_archived: !board.is_archived },
                  { onSuccess: () => toast.success(board.is_archived ? "Board unarchived" : "Board archived") },
                )
              }
            >
              {board.is_archived ? "Unarchive board" : "Archive board"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onSelect={() => setDeleteOpen(true)}>
              <Trash2 className="size-4" /> Delete board
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this board?"
        description={`"${board.name}" and everything on it will be permanently deleted.`}
        confirmLabel="Delete board"
        loading={deleteBoard.isPending}
        onConfirm={async () => {
          await deleteBoard.mutateAsync(board.id);
          navigate("/boards");
        }}
      />
    </div>
  );
}
