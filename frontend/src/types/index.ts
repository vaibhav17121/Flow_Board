export type WorkspaceRole = "owner" | "admin" | "member" | "viewer";
export type Priority = "low" | "medium" | "high" | "critical";
export type NotificationType =
  | "assigned"
  | "due_soon"
  | "mention"
  | "comment"
  | "card_moved"
  | "board_invite"
  | "workspace_invite";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar_color: string;
  avatar_url: string | null;
  created_at: string;
  initials: string;
}

export interface Workspace {
  id: string;
  name: string;
  description: string | null;
  icon_color: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  my_role: WorkspaceRole;
  member_count: number;
  board_count: number;
}

export interface WorkspaceMember {
  id: string;
  user: User;
  role: WorkspaceRole;
  created_at: string;
}

export interface Board {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  background: string;
  is_archived: boolean;
  is_starred: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  member_count: number;
  card_count: number;
}

export interface BoardDetail extends Board {
  lists: BoardList[];
  labels: Label[];
  members: WorkspaceMember[];
}

export interface BoardList {
  id: string;
  board_id: string;
  name: string;
  position: number;
  is_archived: boolean;
  is_done_list: boolean;
  cards: Card[];
}

export interface Label {
  id: string;
  board_id: string;
  name: string;
  color: string;
}

export interface Card {
  id: string;
  list_id: string;
  title: string;
  description: string | null;
  position: number;
  priority: Priority;
  start_date: string | null;
  due_date: string | null;
  completed_at: string | null;
  is_archived: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  assignees: User[];
  labels: Label[];
  checklist_total: number;
  checklist_done: number;
  comment_count: number;
  attachment_count: number;
}

export interface CardDetail extends Card {
  checklists: Checklist[];
  comments: Comment[];
  attachments: Attachment[];
}

export interface Checklist {
  id: string;
  card_id: string;
  title: string;
  position: number;
  items: ChecklistItem[];
}

export interface ChecklistItem {
  id: string;
  checklist_id: string;
  text: string;
  is_complete: boolean;
  position: number;
}

export interface Comment {
  id: string;
  card_id: string;
  user: User;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface Attachment {
  id: string;
  card_id: string;
  user: User;
  filename: string;
  url: string;
  filesize: number;
  mimetype: string;
  created_at: string;
}

export interface Activity {
  id: string;
  card_id: string | null;
  board_id: string | null;
  workspace_id: string | null;
  user: User;
  action: string;
  meta: Record<string, unknown> | null;
  created_at: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  link: string | null;
  is_read: boolean;
  actor: User | null;
  created_at: string;
}

export interface CardWithContext {
  id: string;
  title: string;
  board_id: string;
  board_name: string;
  list_id: string;
  list_name: string;
  priority: Priority;
  start_date: string | null;
  due_date: string | null;
  completed_at: string | null;
  assignees: User[];
  labels: Label[];
}

/** Common shape ListView/CalendarView/TimelineView render, regardless of whether the
 * cards came from a single board (Kanban) or a workspace-wide query. */
export interface ViewCard {
  id: string;
  title: string;
  board_id: string;
  board_name?: string;
  list_id: string;
  list_name: string;
  priority: Priority;
  start_date: string | null;
  due_date: string | null;
  completed_at: string | null;
  assignees: User[];
  labels: Label[];
}

export interface AnalyticsOverview {
  total_projects: number;
  active_boards: number;
  tasks_assigned_to_me: number;
  completed_tasks: number;
  overdue_tasks: number;
  due_today: number;
}
