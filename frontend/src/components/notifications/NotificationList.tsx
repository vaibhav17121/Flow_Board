import { useNavigate } from "react-router-dom";
import { formatDistanceToNow, parseISO } from "date-fns";
import { Bell, CheckCheck } from "lucide-react";
import type { Notification } from "@/types";
import { Skeleton } from "@/components/ui/Skeleton";
import { NOTIFICATION_ICON, NOTIFICATION_COLOR } from "@/lib/notifications";
import { useMarkAllNotificationsRead, useMarkNotificationRead } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

export function NotificationList({
  notifications,
  loading,
  onNavigate,
  compact = false,
}: {
  notifications?: Notification[];
  loading?: boolean;
  onNavigate?: () => void;
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const unreadExists = notifications?.some((n) => !n.is_read);

  const handleClick = (n: Notification) => {
    if (!n.is_read) markRead.mutate(n.id);
    if (n.link) navigate(n.link);
    onNavigate?.();
  };

  return (
    <div>
      <div className="flex items-center justify-between px-1 pb-2">
        <p className="text-[13px] font-semibold text-foreground">Notifications</p>
        {unreadExists && (
          <button
            onClick={() => markAllRead.mutate()}
            className="flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
          >
            <CheckCheck className="size-3.5" /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : !notifications || notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <Bell className="size-7 text-muted-foreground/50" />
          <p className="mt-2 text-[13px] font-medium text-foreground">You're all caught up</p>
          <p className="mt-0.5 text-[12px] text-muted-foreground">New notifications will show up here.</p>
        </div>
      ) : (
        <ul className={cn("space-y-1", compact && "max-h-[400px] overflow-y-auto no-scrollbar")}>
          {notifications.map((n) => {
            const Icon = NOTIFICATION_ICON[n.type];
            return (
              <li key={n.id}>
                <button
                  onClick={() => handleClick(n)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-[var(--radius-md)] px-2.5 py-2.5 text-left transition-colors hover:bg-surface-hover",
                    !n.is_read && "bg-primary-50 dark:bg-primary-950/40",
                  )}
                >
                  <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", NOTIFICATION_COLOR[n.type])}>
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-[13px] leading-snug text-foreground", !n.is_read && "font-medium")}>{n.message}</p>
                    <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                      {formatDistanceToNow(parseISO(n.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  {!n.is_read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
