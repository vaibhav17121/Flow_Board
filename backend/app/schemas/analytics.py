from pydantic import BaseModel


class AnalyticsOverview(BaseModel):
    total_projects: int
    active_boards: int
    tasks_assigned_to_me: int
    completed_tasks: int
    overdue_tasks: int
    due_today: int


class ProductivityPoint(BaseModel):
    date: str
    created: int
    completed: int


class WorkloadRow(BaseModel):
    user_id: str
    user_name: str
    assigned: int
    in_progress: int
    completed: int
    overdue: int


class PriorityBreakdown(BaseModel):
    priority: str
    count: int


class CompletionRate(BaseModel):
    completed: int
    total: int
    rate: float
