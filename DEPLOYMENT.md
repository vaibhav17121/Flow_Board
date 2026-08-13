# Deploying Flowboard (Netlify + Render)

Two hosts, because Netlify only serves static frontends: the **frontend**
goes to Netlify, the **FastAPI backend + Postgres** goes to Render. Netlify
proxies `/api/*` and `/uploads/*` to Render at the edge, so the frontend keeps
calling the same relative paths it already uses in dev — no CORS setup, no
frontend code changes.

Files already prepared in this repo for you:
- `render.yaml` — Render "Blueprint" (backend web service + free Postgres, defined as code)
- `netlify.toml` — Netlify build settings + the proxy/SPA redirects described above
- `backend/requirements.txt` — now includes `psycopg2-binary` (Postgres driver) and `gunicorn`
- `backend/app/config.py` — normalizes Render's `postgres://` URL to `postgresql://` automatically

## Step 1 — Push this repo to GitHub

Both Render and Netlify deploy from a Git repo, not a folder upload. This project
was just turned into a git repo locally but has no remote yet.

```powershell
# In the project root
git add -A
git commit -m "Initial commit"
```

Then create a new **empty** repository on https://github.com/new (don't
initialize it with a README), and push:

```powershell
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

## Step 2 — Deploy the backend to Render

1. Sign in at https://render.com and connect your GitHub account.
2. **New → Blueprint**, pick the repo you just pushed. Render will detect
   `render.yaml` at the root and propose: a `flowboard-db` Postgres instance
   and a `flowboard-api` web service.
3. Click **Apply**. First build takes a few minutes (installs deps, runs
   `alembic upgrade head` automatically against the new Postgres database).
4. Once live, copy the service URL — something like
   `https://flowboard-api-xxxx.onrender.com`.
5. Seed demo data (one-time): in the Render dashboard, open the
   `flowboard-api` service → **Shell**, and run:
   ```
   python -m app.seed
   ```

> **Free-tier note:** Render's free web services spin down after ~15 minutes
> idle and take ~30–60s to wake back up on the next request. That's normal —
> not a bug. Uploaded file attachments also won't persist across redeploys on
> the free plan (no persistent disk) — fine for a demo, upgrade the plan or
> move attachments to S3 for anything real.

## Step 3 — Point Netlify's proxy at your Render URL

Edit `netlify.toml` at the repo root, replacing both `CHANGE-ME.onrender.com`
placeholders with the real URL from Step 2, then commit and push:

```powershell
git add netlify.toml
git commit -m "Point Netlify proxy at the deployed backend"
git push
```

## Step 4 — Deploy the frontend to Netlify

1. Sign in at https://app.netlify.com, **Add new site → Import an existing project**, pick the same GitHub repo.
2. Netlify reads `netlify.toml` automatically (base dir `frontend`, build
   command `npm run build`, publish dir `dist`). Just click **Deploy**.
3. Once live, note your site URL — something like `https://your-site.netlify.app`.

## Step 5 — Close the loop: tell the backend about the frontend's real URL

Go back to the Render dashboard → `flowboard-api` → **Environment**, and update:

- `CORS_ORIGINS` → your real Netlify URL
- `FRONTEND_URL` → your real Netlify URL (used to build the forgot-password reset link)

Save — Render redeploys automatically with the new values.

## Verifying it worked

Open your Netlify URL and log in with the demo account (`demo@flowboard.app` /
`demo1234` — see `CREDENTIALS.md`). If login fails with a network error, the
most common cause is the `netlify.toml` proxy still pointing at the placeholder
URL, or Render's free instance still waking up (wait ~30s and retry).

## Updating the deploy later

Both sides auto-deploy on every `git push` to `main` — Netlify rebuilds the
frontend, Render rebuilds the backend (running migrations again via the build
command, so new Alembic migrations apply automatically). The seed script is
**not** re-run automatically (it's a one-time `Shell` command), so it's safe
to keep pushing without duplicating demo data.