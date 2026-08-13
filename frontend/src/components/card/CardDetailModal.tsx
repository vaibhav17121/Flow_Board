import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Copy, MoreHorizontal, Trash2, X, Archive } from "lucide-react";
import { toast } from "sonner";
import type { BoardDetail } from "@/types";
import { useAuthStore } from "@/stores/authStore";
import { useCardDetail, useCardActivity } from "@/hooks/useCardDetail";
import {
  useUpdateCardDetail,
  useAssignMember,
  useUnassignMember,
  useToggleCardLabel,
  useCreateChecklist,
  useDeleteChecklist,
  useAddChecklistItem,
  useUpdateChecklistItem,
  useDeleteChecklistItem,
  useCreateComment,
  useUpdateComment,
  useDeleteComment,
  useUploadAttachment,
  useDeleteAttachment,
} from "@/hooks/useCardDetailMutations";
import { useDuplicateCard, useArchiveCard, useDeleteCard } from "@/hooks/useCardMutations";
import { labelService } from "@/services/labelService";
import { useQueryClient } from "@tanstack/react-query";
import { CardDescriptionSection } from "@/components/card/CardDescriptionSection";
import { MembersPopover } from "@/components/card/MembersPopover";
import { LabelsPopover } from "@/components/card/LabelsPopover";
import { PrioritySelect } from "@/components/card/PrioritySelect";
import { DueDatePicker } from "@/components/card/DueDatePicker";
import { ChecklistSection } from "@/components/card/ChecklistSection";
import { AttachmentsSection } from "@/components/card/AttachmentsSection";
import { CommentsSection } from "@/components/card/CommentsSection";
import { CardActivityList } from "@/components/card/CardActivityList";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { Input } from "@/components/ui/Input";

export function CardDetailModal({
  cardId,
  board,
  onClose,
}: {
  cardId: string;
  board: BoardDetail;
  onClose: () => void;
}) {
  const currentUser = useAuthStore((s) => s.user)!;
  const queryClient = useQueryClient();
  const card = useCardDetail(cardId);
  const activity = useCardActivity(cardId);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [titleEditing, setTitleEditing] = useState(false);
  const [title, setTitle] = useState("");

  const updateCard = useUpdateCardDetail(cardId, board.id);
  const assignMember = useAssignMember(cardId, board.id);
  const unassignMember = useUnassignMember(cardId, board.id);
  const toggleLabel = useToggleCardLabel(cardId, board.id);
  const createChecklist = useCreateChecklist(cardId, board.id);
  const deleteChecklist = useDeleteChecklist(cardId, board.id);
  const addChecklistItem = useAddChecklistItem(cardId, board.id);
  const updateChecklistItem = useUpdateChecklistItem(cardId, board.id);
  const deleteChecklistItem = useDeleteChecklistItem(cardId, board.id);
  const createComment = useCreateComment(cardId, board.id);
  const updateComment = useUpdateComment(cardId, board.id);
  const deleteComment = useDeleteComment(cardId, board.id);
  const uploadAttachment = useUploadAttachment(cardId, board.id);
  const deleteAttachment = useDeleteAttachment(cardId, board.id);

  const duplicateCard = useDuplicateCard(board.id);
  const archiveCard = useArchiveCard(board.id);
  const deleteCard = useDeleteCard(board.id);

  const data = card.data;

  return (
    <DialogPrimitive.Root open onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] animate-in-fade" />
        <DialogPrimitive.Content
          className="fixed inset-0 z-50 flex h-full w-full flex-col overflow-hidden bg-surface outline-none animate-in-slide-up
            sm:inset-auto sm:left-1/2 sm:top-1/2 sm:h-auto sm:max-h-[88vh] sm:w-[92vw] sm:max-w-3xl sm:-translate-x-1/2 sm:-translate-y-1/2
            sm:rounded-[var(--radius-lg)] sm:shadow-[var(--shadow-floating)] sm:animate-in-scale"
        >
          {!data ? (
            <div className="space-y-4 p-6">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <>
              <div className="flex items-start gap-2 border-b border-border px-6 py-4">
                {titleEditing ? (
                  <Input
                    autoFocus
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onBlur={() => {
                      setTitleEditing(false);
                      if (title.trim() && title.trim() !== data.title) {
                        updateCard.mutate({ title: title.trim() });
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                      if (e.key === "Escape") setTitleEditing(false);
                    }}
                    className="text-[17px] font-semibold"
                  />
                ) : (
                  <button
                    onClick={() => {
                      setTitle(data.title);
                      setTitleEditing(true);
                    }}
                    className="min-w-0 flex-1 text-left text-[17px] font-semibold leading-snug text-foreground hover:underline"
                  >
                    {data.title}
                  </button>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground hover:bg-surface-hover hover:text-foreground">
                      <MoreHorizontal className="size-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onSelect={async () => {
                        const copy = await duplicateCard.mutateAsync(cardId);
                        toast.success("Card duplicated");
                        onClose();
                        queryClient.invalidateQueries({ queryKey: ["board", board.id] });
                        void copy;
                      }}
                    >
                      <Copy className="size-4" /> Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => {
                        archiveCard.mutate(cardId);
                        onClose();
                      }}
                    >
                      <Archive className="size-4" /> Archive
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem destructive onSelect={() => setDeleteOpen(true)}>
                      <Trash2 className="size-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <button onClick={onClose} className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground hover:bg-surface-hover hover:text-foreground">
                  <X className="size-4" />
                </button>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 md:grid-cols-[1fr_240px]">
                <div className="space-y-6">
                  <CardDescriptionSection
                    description={data.description}
                    onSave={(html) => updateCard.mutate({ description: html })}
                  />
                  <ChecklistSection
                    checklists={data.checklists}
                    onAddChecklist={() => createChecklist.mutate(undefined)}
                    onDeleteChecklist={(id) => deleteChecklist.mutate(id)}
                    onAddItem={(checklistId, text) => addChecklistItem.mutate({ checklistId, text })}
                    onToggleItem={(itemId, isComplete) => updateChecklistItem.mutate({ itemId, payload: { is_complete: isComplete } })}
                    onDeleteItem={(itemId) => deleteChecklistItem.mutate(itemId)}
                  />
                  <AttachmentsSection
                    attachments={data.attachments}
                    onUpload={(file) => uploadAttachment.mutate(file)}
                    onDelete={(id) => deleteAttachment.mutate(id)}
                    uploading={uploadAttachment.isPending}
                  />
                  <CommentsSection
                    comments={data.comments}
                    currentUser={currentUser}
                    boardMembers={board.members}
                    submitting={createComment.isPending}
                    onSubmit={(body, mentionedUserIds) => createComment.mutate({ body, mentionedUserIds })}
                    onEdit={(commentId, body) => updateComment.mutate({ commentId, body })}
                    onDelete={(commentId) => deleteComment.mutate(commentId)}
                  />
                  <CardActivityList activities={activity.data} loading={activity.isLoading} />
                </div>

                <div className="space-y-5">
                  <MembersPopover
                    assignees={data.assignees}
                    boardMembers={board.members}
                    onToggle={(userId, isAssigned) =>
                      isAssigned ? unassignMember.mutate(userId) : assignMember.mutate(userId)
                    }
                  />
                  <LabelsPopover
                    cardLabels={data.labels}
                    boardLabels={board.labels}
                    onToggle={(labelId, active) => toggleLabel.mutate({ labelId, active })}
                    onCreateLabel={async (name, color) => {
                      const label = await labelService.create(board.id, name, color);
                      toggleLabel.mutate({ labelId: label.id, active: false });
                      queryClient.invalidateQueries({ queryKey: ["board", board.id] });
                    }}
                  />
                  <PrioritySelect value={data.priority} onChange={(priority) => updateCard.mutate({ priority })} />
                  <DueDatePicker value={data.due_date} onChange={(due_date) => updateCard.mutate({ due_date })} />
                </div>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this card?"
        description="This card and everything on it will be permanently deleted."
        confirmLabel="Delete card"
        loading={deleteCard.isPending}
        onConfirm={async () => {
          await deleteCard.mutateAsync(cardId);
          setDeleteOpen(false);
          onClose();
        }}
      />
    </DialogPrimitive.Root>
  );
}
