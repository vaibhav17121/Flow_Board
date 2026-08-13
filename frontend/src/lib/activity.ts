import type { Activity } from "@/types";

export function describeActivity(activity: Activity): string {
  const meta = activity.meta ?? {};
  const card = typeof meta.card === "string" ? meta.card : "a card";
  const list = typeof meta.list === "string" ? meta.list : undefined;
  const from = typeof meta.from === "string" ? meta.from : undefined;
  const to = typeof meta.to === "string" ? meta.to : undefined;
  const board = typeof meta.board === "string" ? meta.board : undefined;
  const workspace = typeof meta.workspace === "string" ? meta.workspace : undefined;

  switch (activity.action) {
    case "card_created":
      return `created “${card}”${list ? ` in ${list}` : ""}`;
    case "card_updated":
      return `updated “${card}”`;
    case "card_moved":
      return from && to ? `moved “${card}” from ${from} to ${to}` : `moved “${card}”`;
    case "card_archived":
      return `archived “${card}”`;
    case "card_deleted":
      return `deleted “${card}”`;
    case "comment_added":
      return `commented on “${card}”`;
    case "member_assigned":
      return `assigned someone to “${card}”`;
    case "member_unassigned":
      return `unassigned someone from “${card}”`;
    case "due_date_changed":
      return `changed the due date on “${card}”`;
    case "label_added":
      return `added a label to “${card}”`;
    case "label_removed":
      return `removed a label from “${card}”`;
    case "checklist_item_toggled":
      return `checked off an item on “${card}”`;
    case "board_created":
      return board ? `created the board “${board}”` : `created a board`;
    case "list_created":
      return list ? `added the “${list}” list${board ? ` to ${board}` : ""}` : `added a list`;
    default:
      return workspace ? `updated ${workspace}` : "made an update";
  }
}
