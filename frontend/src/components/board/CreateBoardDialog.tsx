import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { useCreateBoard } from "@/hooks/useBoardMutations";
import { BOARD_BACKGROUND_OPTIONS, boardBackgroundStyle } from "@/lib/boardBackground";

export function CreateBoardDialog({
  open,
  onOpenChange,
  workspaceId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
}) {
  const [name, setName] = useState("");
  const [background, setBackground] = useState(BOARD_BACKGROUND_OPTIONS[0]!);
  const mutation = useCreateBoard(workspaceId);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const board = await mutation.mutateAsync({ name: name.trim(), background });
    setName("");
    onOpenChange(false);
    navigate(`/boards/${board.id}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create a board</DialogTitle>
            <DialogDescription>Boards start with Backlog, To Do, In Progress, Review, and Done.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="board-name">Board name</Label>
              <Input
                id="board-name"
                className="mt-1.5"
                autoFocus
                placeholder="e.g. Website Redesign"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <Label>Background</Label>
              <div className="mt-1.5 flex gap-2">
                {BOARD_BACKGROUND_OPTIONS.map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setBackground(bg)}
                    className="relative size-9 rounded-[var(--radius-sm)]"
                    style={{ backgroundImage: boardBackgroundStyle(bg) }}
                  >
                    {background === bg && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <Check className="size-4 text-white drop-shadow" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={mutation.isPending} disabled={!name.trim()}>
              Create board
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
