import enum


class WorkspaceRole(str, enum.Enum):
    OWNER = "owner"
    ADMIN = "admin"
    MEMBER = "member"
    VIEWER = "viewer"


class Priority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class NotificationType(str, enum.Enum):
    ASSIGNED = "assigned"
    DUE_SOON = "due_soon"
    MENTION = "mention"
    COMMENT = "comment"
    CARD_MOVED = "card_moved"
    BOARD_INVITE = "board_invite"
    WORKSPACE_INVITE = "workspace_invite"


class ActivityAction(str, enum.Enum):
    CARD_CREATED = "card_created"
    CARD_UPDATED = "card_updated"
    CARD_MOVED = "card_moved"
    CARD_ARCHIVED = "card_archived"
    CARD_DELETED = "card_deleted"
    COMMENT_ADDED = "comment_added"
    MEMBER_ASSIGNED = "member_assigned"
    MEMBER_UNASSIGNED = "member_unassigned"
    DUE_DATE_CHANGED = "due_date_changed"
    LABEL_ADDED = "label_added"
    LABEL_REMOVED = "label_removed"
    CHECKLIST_ITEM_TOGGLED = "checklist_item_toggled"
    BOARD_CREATED = "board_created"
    LIST_CREATED = "list_created"
