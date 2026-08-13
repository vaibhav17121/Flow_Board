import { formatDistanceToNow, parseISO } from "date-fns";
import { Inbox } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { describeActivity } from "@/lib/activity";
import type { Activity } from "@/types";

export function ActivityFeed({ activities, loading }: { activities?: Activity[]; loading?: boolean }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <h3 className="text-[15px] font-semibold text-foreground">Recent activity</h3>
          <p className="text-[12.5px] text-muted-foreground">What's happening across your workspace</p>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        {loading || !activities ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="size-8 rounded-full" />
                <div className="flex-1 space-y-1.5 pt-0.5">
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Inbox className="size-8 text-muted-foreground/50" />
            <p className="mt-3 text-[13.5px] font-medium text-foreground">No activity yet</p>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Create a board or card to see updates appear here.
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {activities.map((activity) => (
              <li key={activity.id} className="flex items-start gap-3">
                <Avatar name={activity.user.name} color={activity.user.avatar_color} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] leading-snug text-foreground">
                    <span className="font-medium">{activity.user.name.split(" ")[0]}</span>{" "}
                    <span className="text-muted-foreground">{describeActivity(activity)}</span>
                  </p>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    {formatDistanceToNow(parseISO(activity.created_at), { addSuffix: true })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
