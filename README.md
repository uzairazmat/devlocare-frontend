# DevloCare — Frontend

> AI-powered smart health assistant. React 18 + Vite SPA. Fully independent
> from the FastAPI backend; talks to it only through the URL configured in
> `VITE_API_BASE_URL`.

For the full architecture and conventions read **[`../DESIGN.md`](../DESIGN.md)**.
For the project memory (what we're building, what's done, what's left)
read **[`../CLAUDE.md`](../CLAUDE.md)**.

---

## Quick start

```bash
# 1. Install
npm install

# 2. Configure env (the backend URL is the only required value)
cp .env.example .env.development
# edit .env.development → VITE_API_BASE_URL=http://localhost:8000/api/v1

# 3. Run
npm run dev          # → http://localhost:5173
```

The frontend will refuse to boot if the env schema in `src/config/env.ts`
is not satisfied. That's intentional — production-grade builds don't ship
with missing config.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev`        | Vite dev server with HMR |
| `npm run build`      | Type-check + production bundle to `dist/` |
| `npm run preview`    | Serve the production bundle locally |
| `npm run lint`       | ESLint, max-warnings 0 |
| `npm run typecheck`  | `tsc -b` only |
| `npm run test`       | Vitest run |
| `npm run test:e2e`   | Playwright (requires `npm run preview` running) |
| `npm run analyze`    | Build + open bundle visualizer |

## Production checklist

Before shipping a build, confirm:

- [ ] `.env.production` has the real API base URL
- [ ] Lighthouse scores: Perf ≥ 90, A11y ≥ 95, Best Practices ≥ 95
- [ ] Both light and dark themes verified
- [ ] Both English and Urdu (RTL) verified
- [ ] All routes load behind `RequireAuth` / `RequireAdmin` correctly
- [ ] Source maps uploaded to Sentry (if `VITE_SENTRY_DSN` is set)
- [ ] CSP / security headers set on the hosting platform

## Architecture (one screen)

```
React 18 SPA
  └─ Providers (Query, Theme, i18n, Auth bootstrap)
      └─ Router (lazy routes, role guards)
          ├─ AppShell (sidebar + topbar + outlet)
          │   ├─ Patient: /chat /history /settings
          │   └─ Admin:   /admin/* (dashboard, consultations, feedback, KB, users)
          └─ Pages → feature hooks → axios → FastAPI /api/v1/*
                                              ↑
                                              VITE_API_BASE_URL
```
