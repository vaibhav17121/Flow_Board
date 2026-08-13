import { formatDistanceToNow, parseISO } from "date-fns";
import { History } from "lucide-react";
import type { Activity } from "@/types";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { describeActivity } from "@/lib/activity";

export function CardActivityList({ activities, loading }: { activities?: Activity[]; loading?: boolean }) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-foreground">
        <History className="size-4 text-muted-foreground" /> Activity
      </p>
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      ) : (
        <ul className="space-y-3">
          {(activities ?? []).map((activity) => (
            <li key={activity.id} className="flex items-start gap-2.5">
              <Avatar name={activity.user.name} color={activity.user.avatar_color} size="xs" />
              <p className="text-[12.5px] leading-snug text-muted-foreground">
                <span className="font-medium text-foreground">{activity.user.name.split(" ")[0]}</span>{" "}
                {describeActivity(activity)} ·{" "}
                <span className="text-muted-foreground/80">
                  {formatDistanceToNow(parseISO(activity.created_at), { addSuffix: true })}
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
