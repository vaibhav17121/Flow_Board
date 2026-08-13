# Demo Login Credentials

All seeded accounts belong to the **Product Development** workspace and share
the password below.

| Email | Password | Workspace Role | Notes |
|---|---|---|---|
| `demo@flowboard.app` | `demo1234` | Owner | Created the workspace; use this one by default |
| `priya@flowboard.app` | `demo1234` | Admin | Can manage members/boards but not delete the workspace |
| `marcus@flowboard.app` | `demo1234` | Member | Normal contributor |
| `elena@flowboard.app` | `demo1234` | Member | Normal contributor |
| `sam@flowboard.app` | `demo1234` | Viewer | Read-only — good for testing permission limits |

## Where these come from

Created by `backend/app/seed.py` when you run:

```powershell
python -m app.seed
```

It's safe to re-run — it no-ops if the "Product Development" workspace already
exists. If you ever wipe `backend/dev.db` and re-migrate, just re-run the seed
command above to get these accounts back.

## Creating your own account instead

The app has real registration — go to **http://localhost:5173/register** and
sign up with any email/password. A brand-new account starts with zero
workspaces, so create one from the dashboard's empty state (or press `B` /
click "Create workspace" in the sidebar) before boards will show anything.