import { useMemo, useState } from "react";
import { formatDistanceToNow, parseISO } from "date-fns";
import { MessageSquare, Send, Pencil, Trash2, X } from "lucide-react";
import type { Comment, User, WorkspaceMember } from "@/types";
import { Avatar } from "@/components/ui/Avatar";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";

export function CommentsSection({
  comments,
  currentUser,
  boardMembers,
  onSubmit,
  onEdit,
  onDelete,
  submitting,
}: {
  comments: Comment[];
  currentUser: User;
  boardMembers: WorkspaceMember[];
  onSubmit: (body: string, mentionedUserIds: string[]) => void;
  onEdit: (commentId: string, body: string) => void;
  onDelete: (commentId: string) => void;
  submitting?: boolean;
}) {
  const [value, setValue] = useState("");
  const [mentioned, setMentioned] = useState<Set<string>>(new Set());
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const mentionCandidates = useMemo(() => {
    if (mentionQuery === null) return [];
    const q = mentionQuery.toLowerCase();
    return boardMembers.filter((m) => m.user.name.toLowerCase().includes(q)).slice(0, 5);
  }, [mentionQuery, boardMembers]);

  const handleChange = (text: string) => {
    setValue(text);
    const match = text.match(/@([\w ]{0,20})$/);
    setMentionQuery(match ? match[1]! : null);
  };

  const insertMention = (member: WorkspaceMember) => {
    const newValue = value.replace(/@([\w ]{0,20})$/, `@${member.user.name} `);
    setValue(newValue);
    setMentioned((prev) => new Set(prev).add(member.user.id));
    setMentionQuery(null);
  };

  const submit = () => {
    if (!value.trim()) return;
    onSubmit(value.trim(), Array.from(mentioned));
    setValue("");
    setMentioned(new Set());
  };

  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-foreground">
        <MessageSquare className="size-4 text-muted-foreground" /> Comments
      </p>

      <div className="mb-4 flex items-start gap-2.5">
        <Avatar name={currentUser.name} color={currentUser.avatar_color} imageUrl={currentUser.avatar_url} size="sm" />
        <div className="relative flex-1">
          <Textarea
            rows={2}
            placeholder="Write a comment… use @ to mention someone"
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.ctrlKey) submit();
            }}
            className="text-[13px]"
          />
          {mentionCandidates.length > 0 && (
            <div className="absolute left-0 top-full z-10 mt-1 w-56 rounded-[var(--radius-md)] border border-border bg-surface p-1 shadow-[var(--shadow-elevated)]">
              {mentionCandidates.map((m) => (
                <button
                  key={m.id}
                  onClick={() => insertMention(m)}
                  className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-[12.5px] hover:bg-surface-hover"
                >
                  <Avatar name={m.user.name} color={m.user.avatar_color} size="xs" />
                  {m.user.name}
                </button>
              ))}
            </div>
          )}
          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-[11.5px] text-muted-foreground">Ctrl+Enter to submit</span>
            <Button size="sm" onClick={submit} loading={submitting} disabled={!value.trim()}>
              <Send className="size-3.5" /> Comment
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-3.5">
        {comments
          .slice()
          .reverse()
          .map((comment) => (
            <div key={comment.id} className="group flex items-start gap-2.5">
              <Avatar name={comment.user.name} color={comment.user.avatar_color} imageUrl={comment.user.avatar_url} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-foreground">{comment.user.name}</span>
                  <span className="text-[11.5px] text-muted-foreground">
                    {formatDistanceToNow(parseISO(comment.created_at), { addSuffix: true })}
                  </span>
                </div>
                {editingId === comment.id ? (
                  <div className="mt-1">
                    <Textarea rows={2} value={editValue} onChange={(e) => setEditValue(e.target.value)} className="text-[13px]" />
                    <div className="mt-1 flex gap-1.5">
                      <Button
                        size="sm"
                        onClick={() => {
                          onEdit(comment.id, editValue);
                          setEditingId(null);
                        }}
                      >
                        Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        <X className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-0.5 whitespace-pre-wrap text-[13px] text-foreground">{comment.body}</p>
                )}
                {comment.user.id === currentUser.id && editingId !== comment.id && (
                  <div className="mt-1 flex items-center gap-3 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => {
                        setEditingId(comment.id);
                        setEditValue(comment.body);
                      }}
                      className="flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="size-3" /> Edit
                    </button>
                    <button
                      onClick={() => onDelete(comment.id)}
                      className="flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground hover:text-danger-500"
                    >
                      <Trash2 className="size-3" /> Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
