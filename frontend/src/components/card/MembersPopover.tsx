import { Check, Plus, Users } from "lucide-react";
import type { User, WorkspaceMember } from "@/types";
import { Avatar } from "@/components/ui/Avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import { cn } from "@/lib/utils";

export function MembersPopover({
  assignees,
  boardMembers,
  onToggle,
}: {
  assignees: User[];
  boardMembers: WorkspaceMember[];
  onToggle: (userId: string, isAssigned: boolean) => void;
}) {
  const assignedIds = new Set(assignees.map((a) => a.id));

  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
        <Users className="size-3.5" /> Members
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        {assignees.map((user) => (
          <button key={user.id} onClick={() => onToggle(user.id, true)} title={`Remove ${user.name}`}>
            <Avatar name={user.name} color={user.avatar_color} imageUrl={user.avatar_url} size="sm" />
          </button>
        ))}
        <Popover>
          <PopoverTrigger asChild>
            <button className="flex size-7 items-center justify-center rounded-full border border-dashed border-border-strong text-muted-foreground hover:border-primary hover:text-primary">
              <Plus className="size-3.5" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-64">
            <p className="mb-2 px-1 text-[11.5px] font-semibold uppercase tracking-wide text-muted-foreground">Board members</p>
            <div className="max-h-64 space-y-0.5 overflow-y-auto">
              {boardMembers.map((member) => {
                const isAssigned = assignedIds.has(member.user.id);
                return (
                  <button
                    key={member.id}
                    onClick={() => onToggle(member.user.id, isAssigned)}
                    className="flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-[13px] hover:bg-surface-hover"
                  >
                    <Avatar name={member.user.name} color={member.user.avatar_color} imageUrl={member.user.avatar_url} size="sm" />
                    <span className="min-w-0 flex-1 truncate text-foreground">{member.user.name}</span>
                    {isAssigned && <Check className={cn("size-4 text-primary")} />}
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
