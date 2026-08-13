"""Populates the database with a realistic demo workspace.

Run once after migrating:  python -m app.seed
Safe to re-run: it's a no-op if the demo workspace already exists.
"""
import random
from datetime import datetime, timedelta, timezone

from app.auth.security import hash_password
from app.database import SessionLocal
from app.models import (
    Board,
    BoardList,
    BoardMember,
    Card,
    CardLabel,
    CardMember,
    Checklist,
    ChecklistItem,
    Comment,
    Label,
    User,
    Workspace,
    WorkspaceMember,
)
from app.models.enums import ActivityAction, Priority, WorkspaceRole
from app.services.activity_service import log_activity

now = datetime.now(timezone.utc)

DEMO_USERS = [
    {"name": "Vaibhav Chaudhari", "email": "demo@flowboard.app", "color": "violet"},
    {"name": "Priya Nair", "email": "priya@flowboard.app", "color": "emerald"},
    {"name": "Marcus Chen", "email": "marcus@flowboard.app", "color": "sky"},
    {"name": "Elena Torres", "email": "elena@flowboard.app", "color": "rose"},
    {"name": "Sam Okafor", "email": "sam@flowboard.app", "color": "amber"},
]
DEMO_PASSWORD = "demo1234"

LIST_NAMES = ["Backlog", "To Do", "In Progress", "Review", "Done"]

LABELS = [
    ("Bug", "rose"),
    ("Feature", "violet"),
    ("Improvement", "sky"),
    ("Urgent", "amber"),
    ("Documentation", "teal"),
]

BOARD_SEEDS = [
    {
        "name": "Website Redesign",
        "description": "Marketing site refresh with the new brand system.",
        "background": "gradient-violet",
        "cards": {
            "Backlog": [
                ("Audit current site analytics", Priority.LOW, -1, ["Feature"]),
                ("Competitor visual research", Priority.LOW, -1, ["Documentation"]),
                ("Define new grid system", Priority.MEDIUM, 6, ["Feature"]),
            ],
            "To Do": [
                ("Design new homepage hero", Priority.HIGH, 3, ["Feature"]),
                ("Write copy for pricing page", Priority.MEDIUM, 5, ["Documentation"]),
                ("Set up design tokens in Figma", Priority.MEDIUM, 4, ["Improvement"]),
            ],
            "In Progress": [
                ("Build responsive nav component", Priority.HIGH, 2, ["Feature"]),
                ("Fix layout shift on blog page", Priority.CRITICAL, 1, ["Bug"]),
                ("Migrate images to CDN", Priority.MEDIUM, 7, ["Improvement"]),
            ],
            "Review": [
                ("Accessibility pass on forms", Priority.HIGH, 0, ["Bug", "Urgent"]),
                ("QA cross-browser testing", Priority.MEDIUM, 2, ["Bug"]),
            ],
            "Done": [
                ("Set up staging environment", Priority.MEDIUM, -3, ["Improvement"]),
                ("Finalize brand color palette", Priority.LOW, -5, ["Documentation"]),
                ("Kickoff meeting with stakeholders", Priority.LOW, -10, ["Documentation"]),
            ],
        },
    },
    {
        "name": "Mobile App",
        "description": "Native iOS + Android companion app, v2.0.",
        "background": "gradient-sky",
        "cards": {
            "Backlog": [
                ("Offline mode research spike", Priority.MEDIUM, 10, ["Feature"]),
                ("Push notification strategy", Priority.LOW, 12, ["Feature"]),
            ],
            "To Do": [
                ("Implement biometric login", Priority.HIGH, 4, ["Feature"]),
                ("Redesign onboarding flow", Priority.MEDIUM, 6, ["Improvement"]),
                ("Add dark mode support", Priority.MEDIUM, 8, ["Feature"]),
            ],
            "In Progress": [
                ("Fix crash on iPad rotation", Priority.CRITICAL, 0, ["Bug", "Urgent"]),
                ("Build settings screen", Priority.MEDIUM, 3, ["Feature"]),
            ],
            "Review": [
                ("Performance profiling on Android", Priority.HIGH, 1, ["Bug"]),
            ],
            "Done": [
                ("App Store listing assets", Priority.LOW, -2, ["Documentation"]),
                ("Set up CI for mobile builds", Priority.MEDIUM, -6, ["Improvement"]),
            ],
        },
    },
    {
        "name": "Marketing Campaign",
        "description": "Q3 product launch campaign across channels.",
        "background": "gradient-emerald",
        "cards": {
            "Backlog": [
                ("Influencer outreach list", Priority.LOW, 14, ["Feature"]),
            ],
            "To Do": [
                ("Draft launch email sequence", Priority.MEDIUM, 5, ["Documentation"]),
                ("Design social media assets", Priority.MEDIUM, 4, ["Feature"]),
            ],
            "In Progress": [
                ("Record product demo video", Priority.HIGH, 2, ["Feature"]),
                ("Write press release", Priority.HIGH, 1, ["Urgent", "Documentation"]),
            ],
            "Review": [
                ("Landing page A/B test copy", Priority.MEDIUM, 0, ["Improvement"]),
            ],
            "Done": [
                ("Finalize campaign budget", Priority.LOW, -4, ["Documentation"]),
                ("Book ad placements", Priority.MEDIUM, -1, ["Feature"]),
            ],
        },
    },
]

COMMENTS_POOL = [
    "Looks good so far — left a couple of notes inline.",
    "Can we get a design review on this before merging?",
    "Blocked on the API contract, following up with backend.",
    "Nice work! Shipping this today.",
    "Let's revisit the copy once legal signs off.",
]


def run() -> None:
    db = SessionLocal()
    try:
        existing = db.query(Workspace).filter(Workspace.name == "Product Development").first()
        if existing:
            print("Seed data already present — skipping.")
            return

        users: dict[str, User] = {}
        for spec in DEMO_USERS:
            user = db.query(User).filter(User.email == spec["email"]).first()
            if not user:
                user = User(
                    name=spec["name"],
                    email=spec["email"],
                    password_hash=hash_password(DEMO_PASSWORD),
                    avatar_color=spec["color"],
                )
                db.add(user)
                db.flush()
            users[spec["email"]] = user
        owner = users["demo@flowboard.app"]
        teammates = [u for email, u in users.items() if email != "demo@flowboard.app"]

        workspace = Workspace(
            name="Product Development",
            description="Everything the product & growth team is shipping this quarter.",
            icon_color="indigo",
            created_by=owner.id,
        )
        db.add(workspace)
        db.flush()

        db.add(WorkspaceMember(workspace_id=workspace.id, user_id=owner.id, role=WorkspaceRole.OWNER))
        roles = [WorkspaceRole.ADMIN, WorkspaceRole.MEMBER, WorkspaceRole.MEMBER, WorkspaceRole.VIEWER]
        for teammate, role in zip(teammates, roles):
            db.add(WorkspaceMember(workspace_id=workspace.id, user_id=teammate.id, role=role))
        db.flush()

        log_activity(
            db, owner.id, ActivityAction.BOARD_CREATED, workspace_id=workspace.id, meta={"workspace": workspace.name}
        )

        all_members = [owner, *teammates]

        for board_seed in BOARD_SEEDS:
            board = Board(
                workspace_id=workspace.id,
                name=board_seed["name"],
                description=board_seed["description"],
                background=board_seed["background"],
                created_by=owner.id,
            )
            db.add(board)
            db.flush()
            for member in all_members:
                db.add(BoardMember(board_id=board.id, user_id=member.id))

            log_activity(
                db,
                owner.id,
                ActivityAction.BOARD_CREATED,
                board_id=board.id,
                workspace_id=workspace.id,
                meta={"board": board.name},
            )

            label_by_name: dict[str, Label] = {}
            for name, color in LABELS:
                label = Label(board_id=board.id, name=name, color=color)
                db.add(label)
                db.flush()
                label_by_name[name] = label

            lists_by_name: dict[str, BoardList] = {}
            for i, list_name in enumerate(LIST_NAMES):
                board_list = BoardList(
                    board_id=board.id,
                    name=list_name,
                    position=float(i),
                    is_done_list=(list_name == "Done"),
                )
                db.add(board_list)
                db.flush()
                lists_by_name[list_name] = board_list
                log_activity(
                    db,
                    owner.id,
                    ActivityAction.LIST_CREATED,
                    board_id=board.id,
                    workspace_id=workspace.id,
                    meta={"list": list_name},
                )

            for list_name, card_specs in board_seed["cards"].items():
                board_list = lists_by_name[list_name]
                for position, (title, priority, due_offset_days, label_names) in enumerate(card_specs):
                    due_date = now + timedelta(days=due_offset_days)
                    is_done = list_name == "Done"
                    card = Card(
                        list_id=board_list.id,
                        title=title,
                        description=f"<p>{title}. Let's make sure this ships with the rest of the {board.name} milestone.</p>",
                        position=float(position),
                        priority=priority,
                        due_date=due_date,
                        completed_at=(due_date if is_done else None),
                        created_by=owner.id,
                    )
                    db.add(card)
                    db.flush()

                    for label_name in label_names:
                        db.add(CardLabel(card_id=card.id, label_id=label_by_name[label_name].id))

                    assignee_count = random.randint(1, 2)
                    for assignee in random.sample(all_members, k=min(assignee_count, len(all_members))):
                        db.add(CardMember(card_id=card.id, user_id=assignee.id))

                    checklist = Checklist(card_id=card.id, title="Checklist", position=0)
                    db.add(checklist)
                    db.flush()
                    steps = ["Design UI", "Implement API", "Write tests", "Deploy"]
                    for i, step in enumerate(steps):
                        done = is_done or (list_name in ("Review", "In Progress") and i < 2)
                        db.add(
                            ChecklistItem(checklist_id=checklist.id, text=step, is_complete=done, position=float(i))
                        )

                    if list_name in ("In Progress", "Review", "Done"):
                        commenter = random.choice(all_members)
                        db.add(
                            Comment(card_id=card.id, user_id=commenter.id, body=random.choice(COMMENTS_POOL))
                        )

                    log_activity(
                        db,
                        owner.id,
                        ActivityAction.CARD_CREATED,
                        card_id=card.id,
                        board_id=board.id,
                        workspace_id=workspace.id,
                        meta={"card": title, "list": list_name},
                    )

        db.commit()
        print("Seed complete.")
        print(f"Demo login: {owner.email} / {DEMO_PASSWORD}")
        print("Teammates: " + ", ".join(f"{u.email} / {DEMO_PASSWORD}" for u in teammates))
    finally:
        db.close()


if __name__ == "__main__":
    run()
