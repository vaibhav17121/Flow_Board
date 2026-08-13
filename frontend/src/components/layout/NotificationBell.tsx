import { useState } from "react";
import { Bell } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import { NotificationList } from "@/components/notifications/NotificationList";
import { useNotifications, useUnreadCount } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

export function NotificationBell({ collapsed }: { collapsed?: boolean }) {
  const [open, setOpen] = useState(false);
  const unread = useUnreadCount();
  const notifications = useNotifications(20);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "relative flex size-8 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground",
          )}
          aria-label="Notifications"
        >
          <Bell className="size-[17px]" />
          {(unread.data?.count ?? 0) > 0 && (
            <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-danger-500 text-[10px] font-semibold text-white">
              {unread.data!.count > 9 ? "9+" : unread.data!.count}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align={collapsed ? "center" : "start"} side="right" className="w-80">
        <NotificationList notifications={notifications.data} loading={notifications.isLoading} onNavigate={() => setOpen(false)} compact />
      </PopoverContent>
    </Popover>
  );
}
