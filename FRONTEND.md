# DevloCare — Frontend Reference

> Comprehensive reference for the React 18 + Vite SPA that consumes the
> DevloCare FastAPI backend. Read this once and you can navigate, extend,
> and debug every screen and module without spelunking the code.
>
> Companion docs: **`../BACKEND.md`** (FastAPI) · **`../DESIGN.md`**
> (architecture spec, kept frozen) · **`../CLAUDE.md`** (project memory) ·
> **`CHANGELOG.md`** (release history).

---

## 1. What this is

Single-page application that talks to the backend exclusively via the URL
configured in `VITE_API_BASE_URL`. Two distinct experiences share the same
shell:

- **Patient app** — landing + sign-in/up + chat (predict) + history +
  settings.
- **Admin panel** — dashboard, consultations, feedback, knowledge-base
  CRUD, super-admin user management.

The frontend is fully decoupled from the backend's location. Move the
backend, change one env var.

---

## 2. Stack & rationale

| Concern | Choice | Why |
|---|---|---|
| Framework | **React 18 + TypeScript (strict) + Vite 5** | Fast HMR, small SPA bundle |
| Routing | **React Router v6** (`createBrowserRouter`, `lazy`) | Code-split per route |
| Server state | **TanStack Query v5** | SWR cache, retry, infinite queries, dedupe |
| Client state | **Zustand** (sliced) | Minimal, no provider hell |
| Styling | **Tailwind CSS** + CSS-variable tokens | Token-driven theming, no raw hex in components |
| Headless UI | **Radix UI** primitives wrapped in our own components | a11y for free, full visual control |
| HTTP | **Axios** instance + interceptors | Single chokepoint for auth + errors |
| Forms | **React Hook Form** + **Zod** resolver | Strict types, low re-renders, shared with API contracts |
| i18n | **i18next** + **react-i18next** | EN/UR catalogs, RTL via `dir` attr |
| Charts | **Recharts** (admin) + **Chart.js** (explainability) | Both required by FRD |
| Virtualization | **@tanstack/react-virtual** | History sidebar, large tables |
| Icons | **lucide-react** | Tree-shakeable |
| Dates | **date-fns** | Tiny, locale-aware |
| Animation | **framer-motion** (rare) | Reserved for chat reveal + drawer slides |
| Testing | Vitest + RTL + Playwright (set up but not yet authored) |
| Quality | ESLint + Prettier + TypeScript strict + Husky + lint-staged | CI-gated |

---

## 3. Repository layout

```
devlocare-frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx                    ← bootstraps providers + RouterProvider
│   ├── App.tsx                     ← test-only convenience wrapper
│   │
│   ├── app/                        ← composition root
│   │   ├── router.tsx              ← createBrowserRouter, lazy routes
│   │   ├── providers/
│   │   │   ├── AppProviders.tsx    ← chains Query → Theme → I18n → Auth
│   │   │   ├── QueryProvider.tsx
│   │   │   ├── ThemeProvider.tsx
│   │   │   ├── I18nProvider.tsx
│   │   │   └── AuthBootstrap.tsx   ← /auth/me on boot + idle timeout
│   │   └── guards/
│   │       ├── RequireAuth.tsx
│   │       ├── RequireAdmin.tsx
│   │       └── RequireSuperAdmin.tsx
│   │
│   ├── config/
│   │   ├── env.ts                  ← Zod-validated import.meta.env
│   │   ├── routes.ts               ← typed route paths
│   │   └── constants.ts            ← page sizes, max chars, storage keys
│   │
│   ├── lib/
│   │   ├── api/
│   │   │   ├── axios.ts            ← single instance + interceptors
│   │   │   ├── endpoints.ts        ← typed wrapper per backend route
│   │   │   ├── queryKeys.ts        ← centralised cache keys
│   │   │   └── errors.ts           ← ApiError + toFieldErrors
│   │   ├── auth/
│   │   │   ├── tokenStore.ts       ← memory + sessionStorage fallback
│   │   │   └── jwt.ts              ← decode-only helpers
│   │   ├── safety/
│   │   │   └── crisisKeywords.ts   ← FRD §4 self-harm guard regex set
│   │   ├── validation/
│   │   │   ├── pii.ts              ← regex parity with backend
│   │   │   └── schemas.ts          ← Zod schemas (login, register, …)
│   │   ├── pdf/
│   │   │   └── download.ts         ← blob → <a download>
│   │   ├── i18n/
│   │   │   ├── i18n.ts
│   │   │   └── locales/{en,ur}/{common,errors}.json
│   │   └── utils/
│   │       ├── cn.ts               ← clsx + tailwind-merge
│   │       └── format.ts           ← date / percent / hash helpers
│   │
│   ├── stores/                     ← Zustand slices
│   │   ├── useAuthStore.ts         ← user + role helpers + logout
│   │   ├── useThemeStore.ts        ← 'light' | 'dark' (persisted)
│   │   ├── useLanguageStore.ts     ← 'English' | 'Urdu' (persisted)
│   │   ├── useSidebarStore.ts      ← collapsed (persisted) + mobileOpen
│   │   ├── useChatDraftStore.ts    ← composer text + meta
│   │   └── useToastStore.ts        ← toast queue
│   │
│   ├── hooks/
│   │   ├── useDebouncedValue.ts
│   │   ├── useAutoResizeTextarea.ts (uses useRef)
│   │   ├── useIntersectionObserver.ts (infinite scroll sentinel)
│   │   ├── useMediaQuery.ts
│   │   ├── useShortcut.ts          ← Cmd/Ctrl+Enter etc.
│   │   └── useIdleTimeout.ts       ← user-inactivity timer
│   │
│   ├── types/
│   │   ├── api.ts                  ← TS mirrors of Pydantic schemas
│   │   └── env.d.ts                ← ImportMetaEnv augmentation
│   │
│   ├── components/
│   │   ├── ui/                     ← design-system primitives
│   │   │   ├── button.tsx + button-variants.ts
│   │   │   ├── input.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── confirm-dialog.tsx + confirm-dialog-portal.tsx
│   │   │   ├── pill.tsx            ← TriagePill, Badge
│   │   │   ├── confidence-bar.tsx
│   │   │   ├── rating-stars.tsx
│   │   │   ├── empty-state.tsx
│   │   │   ├── error-state.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── toaster.tsx
│   │   │   └── brand-logo.tsx      ← env-driven logo with fallback
│   │   ├── effects/
│   │   │   └── PixelCanvas.tsx     ← mouse-reactive halo grid
│   │   ├── layout/
│   │   │   ├── AppShell.tsx        ← Topbar + Sidebar + outlet
│   │   │   ├── AdminShell.tsx      ← admin nav rail + outlet
│   │   │   ├── Topbar.tsx
│   │   │   ├── Sidebar.tsx         ← virtualised history list
│   │   │   ├── MobileSidebar.tsx   ← off-canvas drawer (<md)
│   │   │   ├── Disclaimer.tsx
│   │   │   └── RouteSkeleton.tsx
│   │   ├── auth/
│   │   │   └── IdleWarningModal.tsx
│   │   └── chat/
│   │       ├── Composer.tsx
│   │       ├── PredictionCard.tsx
│   │       ├── ExplanationPanel.tsx (Chart.js)
│   │       ├── FeedbackBar.tsx
│   │       ├── EmergencyResourcesCard.tsx (FRD §4 safety)
│   │       └── ClarifyPrompt.tsx (FRD §4 ambiguity)
│   │
│   ├── features/                   ← screens + their hooks
│   │   ├── landing/pages/LandingPage.tsx
│   │   ├── auth/{pages,hooks}
│   │   ├── chat/{pages,hooks}
│   │   ├── history/{pages,hooks}
│   │   ├── settings/{pages,hooks}
│   │   ├── legal/{pages,components}
│   │   ├── admin/
│   │   │   ├── dashboard/pages/DashboardPage.tsx
│   │   │   ├── consultations/{pages,components}
│   │   │   ├── feedback/pages/FeedbackPage.tsx
│   │   │   ├── knowledge-base/pages/KnowledgeBasePage.tsx
│   │   │   └── users/pages/UsersPage.tsx
│   │   └── misc/pages/NotFoundPage.tsx
│   │
│   └── styles/
│       ├── globals.css             ← Tailwind layers + base
│       └── tokens.css              ← :root / [data-theme="dark"] variables
│
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── postcss.config.js
├── tsconfig.json
├── tsconfig.node.json
├── .eslintrc.cjs
├── .prettierrc
├── .env.example                    ← every supported VITE_* var
├── .env.development                ← local dev (gitignored)
├── package.json
├── README.md
├── FRONTEND.md                     ← THIS FILE
└── CHANGELOG.md
```

### Layer rules

1. **Pages (`features/<area>/pages/*`)** are screens. They use hooks from
   the same feature, primitives from `components/ui`, layouts from
   `components/layout`. No direct axios calls.
2. **Hooks (`features/<area>/hooks/*`)** wrap TanStack Query / Mutation +
   `api.ts`. One hook per resource.
3. **`api.ts`** is the only file that touches axios. Everything types out.
4. **`components/ui/*`** are primitive, presentation-only.
5. **Stores** are Zustand slices, one concern each. **Only theme, language,
   sidebar collapsed are persisted.** Tokens never touch `localStorage`.
6. **No raw hex** in components — go through Tailwind tokens.
7. **No `any`.** TypeScript strict mode is on; the API types are
   hand-mirrored from Pydantic in `src/types/api.ts`.

---

## 4. Configuration — env vars

Defined in `src/config/env.ts`, validated with Zod at boot. The app refuses
to start if anything is malformed.

| Var | Required | Default | Notes |
|---|---|---|---|
| `VITE_API_BASE_URL` | ✅ | — | Backend URL incl. `/api/v1` |
| `VITE_APP_NAME` | | `DevloCare` | Surfaced in topbar, OG, footer |
| `VITE_BRAND_LOGO_URL` | | `/favicon.svg` | Anything `<img src>` accepts; `<BrandLogo>` falls back to a typographic mark on error |
| `VITE_DEFAULT_LANGUAGE` | | `English` | `English` / `Urdu` |
| `VITE_ENABLE_VOICE` | | `false` | Gate UC-02 until STT is wired |
| `VITE_ENABLE_DEVTOOLS` | | `true` (dev) | React Query Devtools toggle |
| `VITE_TOKEN_STORAGE` | | `session` | `session` (sessionStorage fallback) or `memory` (lost on refresh) |
| `VITE_SENTRY_DSN` | optional | — | Currently parsed; init not wired |
| `VITE_BUILD_VERSION` | optional | `dev` | Surfaced in footer / build dialog |

Anything tunable lives here. Components import `env` from
`@/config/env` — they never read `import.meta.env` directly.

To swap the brand logo: drop a file into `public/` and set
`VITE_BRAND_LOGO_URL=/your-logo.svg`.

---

## 5. Routing

Tree of `createBrowserRouter` routes; every page is `lazy()` so each
chunk loads on demand. Layouts wrap their children.

```
/                    → LandingPage (split-screen, embedded sign-in)
/login               → LoginPage
/register            → RegisterPage
/privacy             → PrivacyPage
/terms               → TermsPage
└── AppShell                        (topbar + sidebar + main)
    /chat            → ChatPage     (auth optional — guests work)
    /history         → HistoryPage           (RequireAuth)
    /history/:logId  → HistoryDetailPage     (RequireAuth)
    /settings        → SettingsPage          (RequireAuth)
└── AdminShell                      (admin nav rail)
    /admin                          → DashboardPage             (RequireAdmin)
    /admin/consultations            → ConsultationsPage         (RequireAdmin)
    /admin/consultations?detail=N   → drawer over the table
    /admin/feedback                 → FeedbackPage              (RequireAdmin)
    /admin/knowledge-base           → KnowledgeBasePage         (RequireAdmin)
    /admin/users                    → UsersPage                 (RequireSuperAdmin)
*                    → NotFoundPage
```

### Guards (`src/app/guards/*`)

- **RequireAuth** — waits for `useAuthStore.hasBootstrapped`. If no user,
  redirects to `/login` preserving `state.from` for post-login bounce.
- **RequireAdmin** — extends RequireAuth + checks `is_admin || is_super_admin`.
  Non-admins go to `/chat`.
- **RequireSuperAdmin** — only `is_super_admin`. Demoted admins go to
  `/admin`.

Server is always the source of truth — guards stop unauthorised UI from
flashing, but the API enforces every check independently.

---

## 6. State management

### Server state — TanStack Query

Single `QueryClient` in `app/providers/QueryProvider.tsx`. Defaults:

```ts
queries: {
  staleTime: 30_000,
  gcTime: 5 * 60_000,
  refetchOnWindowFocus: 'always',
  refetchOnReconnect: 'always',
  retry: (n, err) =>
    err instanceof ApiError && (err.isUnauthorized() || err.isForbidden())
      ? false
      : n < 2,
}
mutations: { retry: 0 }
```

Query keys live in `src/lib/api/queryKeys.ts`:

```ts
qk.me                          ['auth', 'me']
qk.historyList(limit)          ['history', 'list', { limit }]
qk.historyItem(logId)          ['history', 'item', 42]
qk.predict(hash)               ['predict', '<sha-ish>']
qk.admin.dashboard             ['admin', 'dashboard']
qk.admin.consultations(filters)
qk.admin.consultation(id)
qk.admin.feedbackSummary
qk.admin.feedbackList(page)
qk.admin.kb(query)
```

### Client state — Zustand slices

| Store | Persist | Concern |
|---|---|---|
| `useAuthStore` | no | `user`, `hasBootstrapped`, `loginSuccess`, `logout`, role helpers |
| `useThemeStore` | localStorage | `theme: 'light' \| 'dark'`, `toggle` |
| `useLanguageStore` | localStorage | `language: 'English' \| 'Urdu'`, `toggle` |
| `useSidebarStore` | localStorage (collapsed only) | desktop `collapsed` + mobile `mobileOpen` |
| `useChatDraftStore` | no | composer draft (text + meta), survives nav, lost on refresh |
| `useToastStore` | no | toast queue consumed by `<Toaster />` |

**Selectors stay narrow.** `useAuthStore((s) => s.user)` not
`useAuthStore()` — keeps re-renders minimal.

---

## 7. HTTP layer

`src/lib/api/axios.ts` — single Axios instance.

- **Request interceptor** — attach `Authorization: Bearer <jwt>` from
  `tokenStore` if any.
- **Response interceptor** — every error normalises via `toApiError()` →
  `ApiError`. On 401 the token is cleared and a registered handler fires
  (`AuthBootstrap` wires this to `logoutAll` which also clears the
  TanStack Query cache).

`src/lib/api/endpoints.ts` exposes one tiny function per backend route.
Hooks compose these inside TanStack Query — they never call axios
directly.

```ts
api.auth.login(body)
api.auth.me()
api.predict.text(body)
api.history.list({ limit, offset })
api.history.detail(logId)
api.history.delete(logId)
api.history.export(body)
api.feedback.submit(body)
api.admin.dashboard()
api.admin.consultations(filters)
api.admin.consultation(id)
api.admin.feedbackSummary()
api.admin.feedbackList({ limit, offset })
api.admin.kbList(query)
api.admin.kbCreate(body) / .kbUpdate(id, body) / .kbDelete(id)
api.admin.users.createAdmin(body) / .promote(id) / .demote(id)
```

### Errors

`ApiError` (in `src/lib/api/errors.ts`) carries `status`, `code`,
`message`, optional `details`. Helpers:

- `isUnauthorized() / isForbidden() / isNotFound() / isValidation() /
   isServer() / isNetwork() / isRateLimited()`
- `toFieldErrors(knownFields, codeToField?)` — returns
  `Array<{field, message}>` ready to feed RHF's `setError(...)`. Handles
  both FastAPI 422 array shape and business codes (`username_taken` →
  `username` field).

---

## 8. Auth flow

### Bootstrap (once at app load)

`AuthBootstrap.tsx`:

1. Wire the 401 handler: clear `tokenStore`, clear query cache, set
   `user=null`.
2. Read the JWT from `tokenStore`. **Locally decode** (`jwt.ts::isExpired`)
   — if already expired, clear and skip the network round-trip.
3. Otherwise call `/auth/me` once. Hydrate `useAuthStore.user`.
4. Mark `hasBootstrapped = true` so guarded routes render.

### Login / register

`useLogin` / `useRegister` mutations:

1. POST to `/auth/login` (or `/auth/register`).
2. On success: `tokenStore.set(token)`, `useAuthStore.loginSuccess(user)`,
   `qc.setQueryData(qk.me, user)`.
3. Page navigates to `state.from` (post-login bounce) or `/chat`.

### Token storage policy

Default `VITE_TOKEN_STORAGE=session`: in-memory + sessionStorage fallback.
`memory` mode loses the token on refresh — useful when the user is on a
shared device. **localStorage is never used for tokens** (XSS-readable).

### Idle timeout

`useIdleTimeout` listens to `pointerdown / keydown / scroll / touchstart`,
throttled to once per second.

- 30 minutes of inactivity → fires `onIdle` → `logoutAll` + redirect to
  `/login`.
- 28 minutes → `IdleWarningModal` opens with a live mm:ss countdown.
  "Stay signed in" resets, "Sign out now" logs out.
- The modal does NOT count moving the cursor as activity once it's open
  — the user has to actively click "Stay" to dismiss.

### Logout

Always go through `logoutAll` in `AuthBootstrap`:

1. `tokenStore.clear()`
2. `useAuthStore.logout()` → user becomes null
3. `qc.clear()` — wipe TanStack Query cache so the next user signing in
   on the same browser sees no leftover data
4. `window.location.assign('/login')` — hard navigation guarantees a clean
   module state

---

## 9. Theme

`tokens.css` defines two blocks:

- `:root` (light)
- `[data-theme="dark"]`

Tokens are **space-separated RGB triplets** (e.g. `--primary: 40 90 72;`)
so Tailwind opacity modifiers work — `bg-primary/20`, `border-danger/30`,
etc. The Tailwind config wraps each token in
`rgb(var(--token) / <alpha-value>)`.

A few tokens stay as direct CSS color strings (used in arbitrary values
or inline styles): `--primary-foreground` and the `--chart-*` palette.

**FX-only token** `--fx-pixel`: forest in light mode, mint in dark mode.
Used by `<PixelCanvas>` so the halo stays visible against each surface.

`ThemeProvider.tsx`:

- Writes `data-theme="light"|"dark"` on `<html>`.
- Writes `dir="rtl"|"ltr"` and `lang="ur"|"en"` based on the language
  store.
- Doesn't re-render children — only mutates `<html>` attributes.

### Toggle

Sun/Moon binary toggle in Topbar. The "system" option from earlier
versions was dropped — `useThemeStore` only knows `'light' | 'dark'` now.
Settings page also offers the same binary choice.

---

## 10. i18n & RTL

`i18next` initialized in `lib/i18n/i18n.ts`. Supported `lng`s: `en`, `ur`.

Namespaces: `common` (general), `errors`. Future namespaces can split
chat / admin if catalogs grow.

Catalogs at `src/lib/i18n/locales/{en,ur}/{common,errors}.json`.

API responses already include both `en` and `ur` for care tips and
disclaimer — UI selects per `useLanguageStore.language`.

Logical Tailwind utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`)
are used everywhere directional spacing matters, so RTL "just works"
without per-component overrides.

**i18n status today**: plumbing 100%, catalog 30%. Most strings in pages
are still hardcoded English fallbacks. Finishing the catalog is one of
the open tickets.

---

## 11. Caching strategy

| Layer | Tool | Lifetime | Stores |
|---|---|---|---|
| CDN / browser asset cache | Vite hashed filenames | until next build | JS, CSS, fonts |
| Service worker | (planned, not wired) | until next deploy | App shell only — never API |
| Server cache | TanStack Query | 30 s stale, 5 min GC | every API response |
| Auth bootstrap | `qc.setQueryData(qk.me, user)` | until `qc.clear()` | current user |
| In-memory dedupe | `usePredictText` | 60 s | identical predict requests |
| Local prefs | Zustand `persist` → localStorage | forever | theme, language, sidebar collapsed |
| Token | `tokenStore` → memory + sessionStorage | tab lifetime | JWT |

### Predict dedupe

`usePredictText` hashes the body (`stableHash`) and reuses an in-cache
response if you re-submit identical text+meta within 60 seconds. Saves a
backend round-trip while letting you re-trigger a fresh prediction by
typing anything new.

### Cache wipe on logout

`AuthBootstrap.logoutAll` calls `qc.clear()` — defensive against shared
devices.

---

## 12. Performance practices

1. **Code splitting.** Every route is `lazy()`. Vite manual chunks split
   `recharts/chart.js` → `charts`, `framer-motion` → `motion`,
   `@radix-ui/*` → `radix`, `react-router` → `router`,
   `@tanstack/*` → `tanstack`, all `features/admin/*` → `admin`.
2. **Virtualisation.** History sidebar uses `@tanstack/react-virtual`
   over `useInfiniteQuery`. Admin tables paginate via offset for now;
   wrap in virtualiser if rows >100.
3. **`React.memo`** on row components inside virtualised lists
   (e.g. `ConfidenceBar`). `useMemo` for derived data, `useCallback` for
   stable handlers passed to memoized children.
4. **`useRef` for** the auto-resize textarea, scroll containers,
   intersection sentinels, debounce timers, audio recorder handle (UC-02).
5. **`startTransition`** is available where filter changes re-render large
   trees — currently only used implicitly via React Router.
6. **Skeletons match real heights** so layouts don't jump on resolve.

### Bundle target

Patient first-load JS ≤ 180 KB gzipped. `npm run analyze` opens the
visualiser. Admin chunk loads only when the user actually hits `/admin/*`.

---

## 13. Component catalog

### Primitives (`components/ui/*`)

| Component | What it is |
|---|---|
| `Button` | CVA variants: primary / secondary / ghost / danger / link; sizes sm/md/lg/icon. Recipe in `button-variants.ts`. |
| `Input` / `Textarea` | Token-styled form fields |
| `Card` / `CardSoft` / `CardHeader` / `CardTitle` / `CardDescription` / `CardContent` / `CardFooter` |
| `Dialog` (Radix) — base modal |
| `confirmDialog()` (imperative) — backed by `confirm-dialog-portal.tsx`; returns `Promise<boolean>`. Used wherever a destructive action needs an explicit "are you sure?" |
| `TriagePill` / `Badge` |
| `ConfidenceBar` — token-aware progress bar with `aria-valuenow` |
| `RatingStars` — keyboard-friendly 1–5 |
| `EmptyState` / `ErrorState` |
| `Skeleton` — pulse-only, no shimmer |
| `Toaster` — fixed bottom-end queue, reads `useToastStore` |
| `BrandLogo` — env-driven, falls back to typographic mark on error |

### Effects

`PixelCanvas` — pure-canvas mouse-reactive halo grid:

- Reads `--fx-pixel` triplet so it tracks the active theme.
- Donut falloff: dim center, bright ring at `radius/2`, faded edge — keeps
  text readable directly under the cursor.
- `decay 0.96`, `radius 5`, `intensity 0.35` defaults. Tunable per-instance.
- Listens on `window` (not container) so overlays can't eat the events.
- Honours `prefers-reduced-motion`.

### Layout

| Component | Purpose |
|---|---|
| `AppShell` | Topbar + Sidebar + outlet + MobileSidebar |
| `AdminShell` | Topbar + admin nav rail + outlet |
| `Topbar` | Language / theme toggle, profile, admin shortcut, hamburger (<md) |
| `Sidebar` | Virtualised history, "New consultation" button. Accepts `variant: 'desktop' \| 'mobile'` and `onNavigate` so the mobile drawer auto-closes after a tap. |
| `MobileSidebar` | Off-canvas drawer for `<md`. Opens from `useSidebarStore.openMobile`. Auto-closes when the viewport crosses `md`. |
| `Disclaimer` | Persistent strip with Privacy + Terms links |
| `RouteSkeleton` | Suspense fallback for lazy routes |

### Chat

| Component | Purpose |
|---|---|
| `Composer` | Auto-resizing textarea, meta popover, language toggle, Cmd+Enter submit, PII guard inline error |
| `PredictionCard` | Top-3, triage pill, specialist, care tips, red flags, explanation, feedback slot |
| `ExplanationPanel` | Chart.js horizontal bar of `feature_importance` + key-symptom chips + rationale |
| `FeedbackBar` | 1–5 RatingStars + optional comment textarea, optimistic submit |
| `EmergencyResourcesCard` | Self-harm safety surface (FRD §4) — appears alongside the prediction when crisis keywords detected |
| `ClarifyPrompt` | Renders when confidence < 0.4 OR <2 extracted symptoms; chips augment + re-submit |

### Auth

`IdleWarningModal` — countdown modal shown 2 min before idle logout.

---

## 14. Pages walkthrough

### `LandingPage` `/`
Split-screen. **Left** (lg+): `<PixelCanvas />` + `<BrandLogo />` + tagline
+ feature bullets + footer. **Right**: sign-in card with email/username
+ password (eye toggle) + Continue + "Continue as guest" + link to
`/register`. Mobile-only logo header above the form. Floating
language/theme toggle pill in the top-right.

### `LoginPage` `/login`
Standalone form; Login mutation → `loginSuccess` → navigate. Field-level
errors via `ApiError.toFieldErrors`: 422 validations land under the right
input; 401 marks both fields with `errors.invalid_credentials`; 429 toasts.

### `RegisterPage` `/register`
Same treatment with code-to-field map: `username_taken → username`,
`email_taken → email`, `weak_password → password`.

### `ChatPage` `/chat`
`Composer` at the bottom; conversation log above. Each turn:
- **User bubble** (right, primary fill).
- **Crisis card** (above the answer, only if the question matched
  `containsCrisis`).
- **Assistant**: thinking bubble (mint pulse) → swap to `PredictionCard`.
- **ClarifyPrompt** below — only if signal is weak. Tapping a chip calls
  `submitText(question + " " + suggestion)` and a fresh prediction lands.
- `FeedbackBar` if the user is logged in and a `log_id` was returned.

### `HistoryPage` `/history`
Lists saved consultations as cards. Per-row delete uses `confirmDialog()`.
"Last 10 as PDF" button calls `useExportPdf({ last_n: 10 })` and the
browser saves the blob with the server's `Content-Disposition` filename.

### `HistoryDetailPage` `/history/:logId`
Owner-guarded. Pulls `api.history.detail(id)` (the new backend endpoint)
and renders the full `PredictionCard` + `FeedbackBar`. Toolbar: back link,
"Export this PDF" (`log_ids: [id]`), delete (with confirm).

### `SettingsPage` `/settings`
Profile form (age, sex, language). Appearance (light/dark buttons).
Profile updates also push the new language into `useLanguageStore` so the
RTL flip happens immediately.

### `PrivacyPage` `/privacy` and `TermsPage` `/terms`
Static prose. Wrapped in `LegalPageShell` for consistent header + footer.
Linked from `Disclaimer` + landing footer.

### Admin

`/admin` — single combined query against `/admin/dashboard`. KPI cards +
Recharts bar (top diseases) + 2 donuts (triage, language).

`/admin/consultations` — debounced disease search + triage/language
selects + paginated table. **Click any row** → URL gains `?detail=NNN` →
`ConsultationDetailDrawer` slides in with full SHAP/triage detail. ESC
closes.

`/admin/feedback` — summary cards + paginated list. Each row shows rating
stars + comment + parent log ref.

`/admin/knowledge-base` — searchable virtualised KB table; add/edit
dialog (`KbDialog`); delete with `confirmDialog`. Optimistic invalidation
on success.

`/admin/users` — super-admin only. Create-admin form + promote/demote
forms with `confirmDialog`.

---

## 15. Forms & validation

- **Schemas** in `src/lib/validation/schemas.ts` (Zod). Mirror the backend
  Pydantic constraints — when the backend rule changes, change here in
  the same commit.
- **PII regex** in `src/lib/validation/pii.ts` matches the backend set
  exactly so users see inline errors before the network call.
- Forms use `react-hook-form` + `zodResolver(schema)`.
- On server error, call `setError(field, { message })` via
  `ApiError.toFieldErrors`. Only rate limit / network / unknown errors
  fall back to a toast.

---

## 16. Safety features (FRD §4)

### Self-harm content guard

`src/lib/safety/crisisKeywords.ts` exports `containsCrisis(text): boolean`
and `detectCrisis(text): CrisisHit | null`. EN regex set + UR phrase set
(Urdu word-boundaries are unreliable across browsers, so we match
literally).

In `ChatPage`, when a turn is created we compute `crisis = containsCrisis(question)`.
If true, `<EmergencyResourcesCard />` renders **alongside** (never instead
of) the prediction. The card stays attached to that turn for the whole
session. Submit is **not** blocked — withholding information is worse than
showing it together with help resources.

### Clarifying follow-ups

`<ClarifyPrompt prediction={p} onAugment={fn} />` renders when
`p.top_conditions[0].confidence < 0.4 OR p.extracted_symptoms.length < 2`.
Four hardcoded clarifier chips (fever / duration / pain type / nausea).
Clicking appends a sentence to the original question and re-submits via
`handleAugment(originalQuestion, additional)`.

---

## 17. Run / build / test

```powershell
cd C:\Users\MuhammadZaidRehan\devlocare-frontend
copy .env.example .env.development
notepad .env.development        # set VITE_API_BASE_URL to your backend
npm install
npm run dev                     # → http://localhost:5173
```

| Script | Purpose |
|---|---|
| `npm run dev` | Vite dev server, HMR |
| `npm run build` | type-check + production bundle to `dist/` |
| `npm run preview` | serve the production bundle locally |
| `npm run typecheck` | `tsc -b --pretty` |
| `npm run lint` | ESLint, max-warnings 0 |
| `npm run lint:fix` | ESLint with autofix |
| `npm run format` / `format:check` | Prettier |
| `npm run test` | Vitest |
| `npm run test:e2e` | Playwright (after `build && preview`) |
| `npm run analyze` | Build + open bundle visualiser |

---

## 18. House rules

1. **Env via `@/config/env`.** Never read `import.meta.env` from a
   component.
2. **Tokens, not hex.** No raw color values in JSX.
3. **No `any`.** Use `src/types/api.ts` or sharpen the type.
4. **Lazy every route.** And wrap in `<Suspense fallback={<RouteSkeleton/>} />`.
5. **Skeleton, not spinner.** Every async UI has loading + success + empty
   + error.
6. **`useRef` for DOM, scroll, timers, observers.** Don't put them in
   state.
7. **Persist only what the user wants persisted.** Theme, language, sidebar
   collapsed. Nothing else.
8. **All visible strings go through `t(...)`.** Even when the catalog is
   incomplete, the wiring should land first; the translation file gets
   filled in.
9. **Confirm dialogs for destructive actions.** Use `confirmDialog()`,
   never `window.confirm`.
10. **Disclaimer on every result page.** And on every legal page footer.
11. **PII regex stays in sync with the backend.** Same patterns,
    same rejection.

---

## 19. Pending / TODO

- [ ] **i18n catalog completeness** — extract every hardcoded English
      string from pages into `en/common.json` and translate in `ur/common.json`.
- [ ] **Playwright e2e** — at minimum: register → predict → save → export.
- [ ] **OpenAPI codegen** — replace hand-mirrored types in
      `src/types/api.ts` with `openapi-typescript` from
      `${API_BASE_URL}/openapi.json`.
- [ ] **Voice (UC-02)** — `MediaRecorder` UI + `POST /predict/voice`.
- [ ] **Sentry init** — wire `@sentry/react` when DSN is present.
- [ ] **Service worker** — Workbox preset for app shell + asset precache.
      Never cache API responses.
- [ ] **Focus management on modals** — verify trap + restore for every
      Radix Dialog (mostly already correct).
- [ ] **Per-locale date formatting** — pass `locale` from i18n to
      `date-fns` so Urdu shows Urdu month names.
- [ ] **Cross-tab idle sync** — `BroadcastChannel` so logging out in one
      tab logs out in others.
- [ ] **Rate-limit `Retry-After`** — when backend supplies it, parse and
      back off.

---

## 20. Quick reference for new contributors

> **"I want to add a screen."**
> 1. Add a path to `src/config/routes.ts`.
> 2. Create the page at `src/features/<area>/pages/<Name>Page.tsx`.
> 3. Add a `lazy()` import + route entry in `src/app/router.tsx`.
> 4. Wrap with the appropriate guard if needed.

> **"I want to call a new API."**
> 1. Add a typed wrapper in `src/lib/api/endpoints.ts` and a key in
>    `queryKeys.ts`.
> 2. Create a hook in `src/features/<area>/hooks/use<Thing>.ts`.
> 3. Use the hook from a page; let `<Skeleton>`, `<EmptyState>`, and
>    `<ErrorState>` cover the four states.

> **"I want to add a setting / feature flag."**
> 1. Add to `EnvSchema` in `src/config/env.ts` with a default.
> 2. Document in `.env.example` and section 4 above.
> 3. Read it via `env.YOUR_FLAG`.

> **"I want to add a translation."**
> Add the key to `src/lib/i18n/locales/en/common.json` (or a new
> namespace) and the same key to `ur/common.json`. Use `t('your.key')`
> in JSX. The `t` second-arg fallback (`t('your.key', 'Fallback')`) is
> fine until the catalog is fully populated.

> **"I want to add a confirm dialog."**
>
> ```ts
> import { confirmDialog } from '@/components/ui/confirm-dialog';
>
> const ok = await confirmDialog({
>   title: 'Delete X?',
>   description: 'This action is permanent.',
>   confirmLabel: 'Delete',
>   variant: 'danger',
> });
> if (ok) mutate();
> ```
