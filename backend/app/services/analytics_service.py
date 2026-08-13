from datetime import datetime, timedelta, timezone

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import Board, BoardList, Card, CardMember, WorkspaceMember
from app.models.enums import Priority


def _accessible_workspace_ids(db: Session, user_id: str, workspace_id: str | None) -> list[str]:
    query = db.query(WorkspaceMember.workspace_id).filter(WorkspaceMember.user_id == user_id)
    if workspace_id:
        query = query.filter(WorkspaceMember.workspace_id == workspace_id)
    return [row[0] for row in query.all()]


def _base_card_query(db: Session, workspace_ids: list[str]):
    return (
        db.query(Card)
        .join(BoardList, BoardList.id == Card.list_id)
        .join(Board, Board.id == BoardList.board_id)
        .filter(Board.workspace_id.in_(workspace_ids), Card.deleted_at.is_(None), Card.is_archived.is_(False))
    )


def get_overview(db: Session, user_id: str, workspace_id: str | None) -> dict:
    workspace_ids = _accessible_workspace_ids(db, user_id, workspace_id)
    if not workspace_ids:
        return {
            "total_projects": 0,
            "active_boards": 0,
            "tasks_assigned_to_me": 0,
            "completed_tasks": 0,
            "overdue_tasks": 0,
            "due_today": 0,
        }

    total_projects = (
        db.query(func.count(Board.id))
        .filter(Board.workspace_id.in_(workspace_ids), Board.deleted_at.is_(None), Board.is_archived.is_(False))
        .scalar()
        or 0
    )
    fortnight_ago = datetime.now(timezone.utc) - timedelta(days=14)
    active_boards = (
        db.query(func.count(func.distinct(Board.id)))
        .join(BoardList, BoardList.board_id == Board.id)
        .join(Card, Card.list_id == BoardList.id)
        .filter(
            Board.workspace_id.in_(workspace_ids),
            Board.deleted_at.is_(None),
            Card.updated_at >= fortnight_ago,
        )
        .scalar()
        or 0
    )

    my_cards = _base_card_query(db, workspace_ids).join(CardMember, CardMember.card_id == Card.id).filter(
        CardMember.user_id == user_id
    )

    tasks_assigned_to_me = my_cards.count()
    completed_tasks = my_cards.filter(Card.completed_at.isnot(None)).count()

    now = datetime.now(timezone.utc)
    overdue_tasks = my_cards.filter(
        Card.due_date.isnot(None), Card.due_date < now, Card.completed_at.is_(None)
    ).count()

    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = today_start + timedelta(days=1)
    due_today = my_cards.filter(
        Card.due_date.isnot(None),
        Card.due_date >= today_start,
        Card.due_date < today_end,
        Card.completed_at.is_(None),
    ).count()

    return {
        "total_projects": total_projects,
        "active_boards": active_boards,
        "tasks_assigned_to_me": tasks_assigned_to_me,
        "completed_tasks": completed_tasks,
        "overdue_tasks": overdue_tasks,
        "due_today": due_today,
    }


def get_productivity(db: Session, user_id: str, workspace_id: str | None, days: int = 14) -> list[dict]:
    workspace_ids = _accessible_workspace_ids(db, user_id, workspace_id)
    end = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(days=1)
    start = end - timedelta(days=days)

    buckets = {(start + timedelta(days=i)).date().isoformat(): {"created": 0, "completed": 0} for i in range(days)}

    if workspace_ids:
        created_rows = (
            _base_card_query(db, workspace_ids)
            .filter(Card.created_at >= start, Card.created_at < end)
            .with_entities(Card.created_at)
            .all()
        )
        for (created_at,) in created_rows:
            key = created_at.date().isoformat()
            if key in buckets:
                buckets[key]["created"] += 1

        completed_rows = (
            _base_card_query(db, workspace_ids)
            .filter(Card.completed_at.isnot(None), Card.completed_at >= start, Card.completed_at < end)
            .with_entities(Card.completed_at)
            .all()
        )
        for (completed_at,) in completed_rows:
            key = completed_at.date().isoformat()
            if key in buckets:
                buckets[key]["completed"] += 1

    return [{"date": date, **counts} for date, counts in sorted(buckets.items())]


def get_priority_breakdown(db: Session, user_id: str, workspace_id: str | None) -> list[dict]:
    workspace_ids = _accessible_workspace_ids(db, user_id, workspace_id)
    if not workspace_ids:
        return [{"priority": p.value, "count": 0} for p in Priority]

    rows = (
        _base_card_query(db, workspace_ids)
        .filter(Card.completed_at.is_(None))
        .with_entities(Card.priority, func.count(Card.id))
        .group_by(Card.priority)
        .all()
    )
    counts = {priority.value: 0 for priority in Priority}
    for priority, count in rows:
        counts[priority.value if hasattr(priority, "value") else priority] = count
    return [{"priority": p, "count": c} for p, c in counts.items()]


def get_workload(db: Session, user_id: str, workspace_id: str) -> list[dict]:
    workspace_ids = _accessible_workspace_ids(db, user_id, workspace_id)
    if not workspace_ids:
        return []

    members = (
        db.query(WorkspaceMember)
        .filter(WorkspaceMember.workspace_id.in_(workspace_ids))
        .all()
    )
    now = datetime.now(timezone.utc)
    rows: list[dict] = []
    for member in members:
        base = _base_card_query(db, workspace_ids).join(CardMember, CardMember.card_id == Card.id).filter(
            CardMember.user_id == member.user_id
        )
        assigned = base.count()
        completed = base.filter(Card.completed_at.isnot(None)).count()
        in_progress = base.filter(Card.completed_at.is_(None)).count()
        overdue = base.filter(
            Card.due_date.isnot(None), Card.due_date < now, Card.completed_at.is_(None)
        ).count()
        rows.append(
            {
                "user_id": member.user_id,
                "user_name": member.user.name,
                "assigned": assigned,
                "in_progress": in_progress,
                "completed": completed,
                "overdue": overdue,
            }
        )
    return rows


def get_completion_rate(db: Session, user_id: str, workspace_id: str | None) -> dict:
    """Workspace-wide (not just the caller's) completed-vs-total ratio for all non-archived cards."""
    workspace_ids = _accessible_workspace_ids(db, user_id, workspace_id)
    if not workspace_ids:
        return {"completed": 0, "total": 0, "rate": 0.0}
    base = _base_card_query(db, workspace_ids)
    total = base.count()
    completed = base.filter(Card.completed_at.isnot(None)).count()
    rate = round((completed / total) * 100, 1) if total else 0.0
    return {"completed": completed, "total": total, "rate": rate}
