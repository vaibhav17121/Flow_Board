from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload

from app.auth.deps import get_current_user
from app.database import get_db
from app.models import Activity, WorkspaceMember
from app.models import User as UserModel
from app.schemas.activity import ActivityOut
from app.schemas.analytics import AnalyticsOverview, CompletionRate, PriorityBreakdown, ProductivityPoint, WorkloadRow
from app.services import analytics_service

router = APIRouter(tags=["analytics"])


@router.get("/analytics/overview", response_model=AnalyticsOverview)
def overview(
    workspace_id: str | None = None,
    db: Session = Depends(get_db),
    user: UserModel = Depends(get_current_user),
):
    return analytics_service.get_overview(db, user.id, workspace_id)


@router.get("/analytics/productivity", response_model=list[ProductivityPoint])
def productivity(
    workspace_id: str | None = None,
    days: int = Query(default=14, ge=7, le=90),
    db: Session = Depends(get_db),
    user: UserModel = Depends(get_current_user),
):
    return analytics_service.get_productivity(db, user.id, workspace_id, days)


@router.get("/analytics/priority-breakdown", response_model=list[PriorityBreakdown])
def priority_breakdown(
    workspace_id: str | None = None,
    db: Session = Depends(get_db),
    user: UserModel = Depends(get_current_user),
):
    return analytics_service.get_priority_breakdown(db, user.id, workspace_id)


@router.get("/analytics/completion-rate", response_model=CompletionRate)
def completion_rate(
    workspace_id: str | None = None,
    db: Session = Depends(get_db),
    user: UserModel = Depends(get_current_user),
):
    return analytics_service.get_completion_rate(db, user.id, workspace_id)


@router.get("/analytics/workload", response_model=list[WorkloadRow])
def workload(
    workspace_id: str,
    db: Session = Depends(get_db),
    user: UserModel = Depends(get_current_user),
):
    return analytics_service.get_workload(db, user.id, workspace_id)


@router.get("/activity", response_model=list[ActivityOut])
def recent_activity(
    workspace_id: str | None = None,
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    user: UserModel = Depends(get_current_user),
):
    workspace_ids = [
        row[0]
        for row in db.query(WorkspaceMember.workspace_id).filter(WorkspaceMember.user_id == user.id).all()
    ]
    if workspace_id:
        workspace_ids = [w for w in workspace_ids if w == workspace_id]
    if not workspace_ids:
        return []

    activities = (
        db.query(Activity)
        .options(joinedload(Activity.user))
        .filter(Activity.workspace_id.in_(workspace_ids))
        .order_by(Activity.created_at.desc())
        .limit(limit)
        .all()
    )
    return [ActivityOut.from_model(a) for a in activities]
