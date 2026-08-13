import { useNotifications } from "@/hooks/useNotifications";
import { NotificationList } from "@/components/notifications/NotificationList";

export function InboxPage() {
  const notifications = useNotifications(50);

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Inbox</h1>
        <p className="mt-1 text-[14px] text-muted-foreground">Assignments, mentions, comments, and moves — all in one place.</p>
      </div>
      <NotificationList notifications={notifications.data} loading={notifications.isLoading} />
    </div>
  );
}
