import { AtSign, CalendarClock, MessageSquare, MoveRight, UserPlus, Users } from "lucide-react";
import type { NotificationType } from "@/types";

export const NOTIFICATION_ICON: Record<NotificationType, typeof MessageSquare> = {
  assigned: UserPlus,
  due_soon: CalendarClock,
  mention: AtSign,
  comment: MessageSquare,
  card_moved: MoveRight,
  board_invite: Users,
  workspace_invite: Users,
};

export const NOTIFICATION_COLOR: Record<NotificationType, string> = {
  assigned: "text-primary bg-primary-100 dark:bg-primary-900",
  due_soon: "text-amber-600 bg-amber-100 dark:bg-amber-950",
  mention: "text-fuchsia-600 bg-fuchsia-100 dark:bg-fuchsia-950",
  comment: "text-sky-600 bg-sky-100 dark:bg-sky-950",
  card_moved: "text-emerald-600 bg-emerald-100 dark:bg-emerald-950",
  board_invite: "text-violet-600 bg-violet-100 dark:bg-violet-950",
  workspace_invite: "text-violet-600 bg-violet-100 dark:bg-violet-950",
};
