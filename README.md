# Flowboard

A modern, premium-feeling Kanban / project-management app — Workspaces → Boards →
Lists → Cards — built as a full-stack demo with a real FastAPI backend and a real
React frontend (no mocked data, no fake buttons).

## Tech stack

**Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4, shadcn-style primitives on
Radix UI, Framer Motion, dnd-kit, Recharts, Tiptap, TanStack Query, Zustand, react-hook-form + zod.

**Backend**: FastAPI + SQLAlchemy 2.0 + Alembic, JWT auth (passlib + python-jose), SQLite for
local dev (swap to Postgres by changing one env var — see below).

## Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- No database server needed — this project runs on SQLite out of the box.

## First-time setup

### 1. Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt

copy .env.example .env        # defaults are fine for local dev

alembic upgrade head           # create the SQLite schema
python -m app.seed             # populate demo data (safe to re-run; no-ops if already seeded)
```

### 2. Frontend

```powershell
cd frontend
npm install
```

## Running it

Two terminals, both left running:

```powershell
# Terminal 1 — backend, from /backend
.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000

# Terminal 2 — frontend, from /frontend
npm run dev
```

Open **http://localhost:5173** and log in with the seeded demo account:

| Email | Password | Role |
|---|---|---|
| `demo@flowboard.app` | `demo1234` | Owner |
| `priya@flowboard.app` | `demo1234` | Admin |
| `marcus@flowboard.app` | `demo1234` | Member |
| `elena@flowboard.app` | `demo1234` | Member |
| `sam@flowboard.app` | `demo1234` | Viewer |

The seed creates a "Product Development" workspace with three boards (Website
Redesign, Mobile App, Marketing Campaign), each with the standard five lists
(Backlog → To Do → In Progress → Review → Done) and realistic cards — priorities,
due dates (a mix of overdue/today/upcoming so the dashboard has something to show),
assignees, labels, checklists, and comments.

## Deploying

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for a full walkthrough of deploying the
frontend to Netlify and the backend + Postgres to Render.

## Switching from SQLite to PostgreSQL

Nothing in the code is SQLite-specific — it's all through the SQLAlchemy ORM.

1. Provision a Postgres database (local, Docker, or hosted — Supabase/Neon/RDS/etc.)
2. `pip install psycopg2-binary`
3. In `backend/.env`, change:
   ```
   DATABASE_URL=postgresql://user:password@host:5432/dbname
   ```
4. `alembic upgrade head` (and `python -m app.seed` if you want the demo data)

## Project structure

```
backend/
  app/
    api/          FastAPI routers (one file per resource)
    models/        SQLAlchemy models
    schemas/        Pydantic request/response schemas
    services/       business logic (routers stay thin, call into here)
    auth/           JWT, password hashing, permission helpers
    database/       engine/session setup
  alembic/          migrations

frontend/
  src/
    pages/          route-level components
    layouts/        app shell (sidebar/topbar) and auth layout
    components/      ui/ (design-system primitives), board/, card/, views/,
                      dashboard/, layout/, command/, notifications/
    hooks/          React Query hooks + mutations
    services/       typed axios API clients
    stores/          Zustand stores (auth, theme, workspace, ui)
    lib/            small pure helpers (colors, activity copy, positions…)
    types/          shared TypeScript types mirroring the backend schemas
  scripts/          dev-only Playwright smoke-test scripts used while building
                    this (not part of the shipped app — safe to delete)
```

## What's real vs. deliberately trimmed

Everything listed in the spec works end-to-end against the real API — auth,
workspaces/roles, boards, drag-and-drop kanban (+ an explicit "Move to list"
menu for non-drag movement), the full card detail panel (description, members,
labels, priority, due date, checklists, attachments, comments with @mentions,
activity history), global search, the Ctrl+K command palette, notifications,
List/Calendar/Timeline views (both per-board and workspace-wide), analytics,
and team management.

A few things were deliberately scoped down rather than faked — see the
"Deliberate scope trims" section that was agreed on at the start of the build:

- **No real email delivery.** Forgot-password generates a real token and shows
  the reset link directly in the UI (labeled "dev mode"), instead of emailing it.
- **No WebSockets.** Live-feeling updates come from optimistic mutations +
  polling (notifications every ~30s), not a real-time push channel.
- **Timeline view** is a custom horizontal Gantt-style layout, not a fully
  interactive resizable-bar engine.
- **Attachments** are stored on local disk under `backend/uploads/`, not S3.
- **Rate limiting** is a lightweight in-process limiter on auth endpoints
  (`slowapi`), not a distributed one — fine for a single instance, not for
  a multi-process production deployment.

## Security notes

- Passwords hashed with bcrypt; JWT access + refresh tokens.
- All workspace/board/card/list/comment/attachment endpoints check the
  caller's workspace role server-side (not just hidden in the UI).
- File uploads are validated by MIME type and size (10MB default, see
  `MAX_UPLOAD_MB` in `.env`).
- CORS is restricted to the configured frontend origin(s) — see `CORS_ORIGINS`.
- Change `JWT_SECRET_KEY` before deploying this anywhere real; the committed
  `.env` is for local development only.