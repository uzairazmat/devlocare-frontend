# Frontend — CHANGELOG

> [Keep a Changelog](https://keepachangelog.com/) format.
> Versioning roughly follows [SemVer](https://semver.org/).
>
> Companion: [`FRONTEND.md`](./FRONTEND.md), [`../CLAUDE.md`](../CLAUDE.md),
> [`../DESIGN.md`](../DESIGN.md), [`../BACKEND.md`](../BACKEND.md).

---

## [Unreleased]

Tracking work that's queued but not yet shipped:

- **i18n catalog completeness** — every hardcoded English string in pages
  needs to land in `en/common.json` and translate in `ur/common.json`.
- **Playwright e2e suite** — register → predict → save → export.
- **OpenAPI codegen** for `src/types/api.ts`.
- **Voice (UC-02)** — `MediaRecorder` UI + `/predict/voice` integration.
- **Sentry init** when DSN is supplied.
- **Service worker** preset for app shell.
- **Cross-tab idle sync** via `BroadcastChannel`.
- **Locale-aware `date-fns`** for Urdu month names.

---

## [0.4.0] — 2026-05-03 — UX completeness round (FRD §4 + §6 + drawer)

The biggest single round so far. Every "must-have" FRD-required UX
behaviour is now in place except voice and the i18n catalog.

### Added
- **Self-harm safety guard** (FRD §4).
  - `src/lib/safety/crisisKeywords.ts` — EN regex set + UR phrase set.
    Helpers `containsCrisis(text)` and `detectCrisis(text)`.
  - `src/components/chat/EmergencyResourcesCard.tsx` — appears alongside
    (never instead of) the prediction. Includes Pakistan Umang helpline
    + international `findahelpline.com` + emergency-number reminder.
  - Wired into `ChatPage`: each conversation turn carries a sticky
    `crisis` flag computed at submit time.
- **Clarifying follow-up prompts** (FRD §4).
  - `src/components/chat/ClarifyPrompt.tsx` — renders when the prediction
    has weak signal (`top_conditions[0].confidence < 0.4 OR
    extracted_symptoms.length < 2`). Four hardcoded clarifier chips that
    augment the original question and re-submit.
  - `ChatPage.handleAugment()` orchestrates the re-submit.
- **Privacy & Terms pages** (FRD §6).
  - `/privacy` and `/terms` lazy routes.
  - `LegalPageShell` component for consistent header + footer.
  - `Disclaimer` now links Privacy + Terms.
  - Added `ROUTES.PRIVACY` and `ROUTES.TERMS` constants.
- **History detail page (real)** — `HistoryDetailPage` rewritten to fetch
  `api.history.detail(logId)` and render the full `<PredictionCard />`
  + `<FeedbackBar />`. Toolbar: back link, export-this-PDF, delete with
  confirm.
  - New `useHistoryDetail` hook keyed by `qk.historyItem(logId)`.
  - New `api.history.detail()` typed wrapper.
- **Admin consultation drawer** — `ConsultationDetailDrawer` side-sheet
  hooked into `ConsultationsPage` via URL-driven `?detail=NNN` (refresh-
  safe + link-shareable). Renders triage pill, recommended specialist,
  raw text, top predictions with confidence bars, extracted symptoms,
  SHAP rationale + breakdown, attached feedback.
  - Click row → drawer; ESC / outside-click → drawer closes; URL gets
    cleaned.
- **Mobile responsive sidebar** — `MobileSidebar` off-canvas drawer for
  `<md` viewports.
  - `useSidebarStore` gained `mobileOpen`, `openMobile`, `closeMobile`,
    `toggleMobile` (transient — not persisted).
  - `Sidebar` accepts `variant: 'desktop' | 'mobile'` and `onNavigate` so
    the mobile drawer auto-closes on route change.
  - `useMediaQuery` auto-closes the drawer when crossing the `md`
    breakpoint.
  - Topbar hamburger now opens the mobile drawer.
- **Confirm dialog primitive** — `confirmDialog()` imperative helper
  backed by `ConfirmDialogPortal` (split into its own file so
  `react-refresh/only-export-components` is satisfied).
  - Replaced `window.confirm()` in `KnowledgeBasePage` and `UsersPage`.
  - Added confirm-on-delete in `HistoryPage`.
  - Cancel button autofocuses to prevent accidental Enter-confirms.
- **Field-level form errors** (`ApiError.toFieldErrors`).
  - Login: 422 validations land on the right field; 401 marks both
    username + password fields with `errors.invalid_credentials`; 429
    toasts.
  - Register: maps server codes (`username_taken` → username,
    `email_taken` → email, `weak_password` → password) plus 422 details.
- New i18n keys `errors.invalid_credentials` and `errors.rate_limited`
  in both `en/errors.json` and `ur/errors.json`.

### Changed
- `ConsultationsPage` rows are now keyboard-accessible
  (`role="button"`, Enter / Space activation).
- `Disclaimer` component layout: now a flex row with legal links pinned
  to the end edge.
- `Sidebar` markup adapted to support both desktop rail and mobile
  full-width variants.

### Fixed
- `confirm-dialog.tsx` was triggering
  `react-refresh/only-export-components`. Component logic moved to
  `confirm-dialog-portal.tsx`; the imperative file now contains only the
  function (uses `createElement` to avoid JSX in a non-component file).

---

## [0.3.0] — 2026-05-03 — Production hardening + landing redesign

Theme cleanup, dynamic logo, mouse-reactive landing effect, and
JWT/idle-timeout production posture.

### Added
- **PixelCanvas effect** (`src/components/effects/PixelCanvas.tsx`).
  - Pure-canvas mouse-reactive halo grid. Reads `--fx-pixel` from CSS so
    it tracks the active theme (forest in light, mint in dark).
  - Donut falloff: dim center, bright ring at `radius/2`, faded edge
    so text underneath stays readable.
  - Listens on `window`, not the container, so overlays can't eat the
    pointer events.
  - Honours `prefers-reduced-motion`.
  - Defaults: `pixelSize=14, radius=5, intensity=0.35, decay=0.96,
    autoDemo=false, colorVar='--fx-pixel'`.
- **Dynamic brand logo** (`src/components/ui/brand-logo.tsx`).
  - `<BrandLogo>` reads `env.BRAND_LOGO_URL` (with `/favicon.svg`
    fallback).
  - Falls back to a typographic mark if the image errors.
  - New env var `VITE_BRAND_LOGO_URL` documented in `.env.example` and
    typed in `env.d.ts` + Zod schema.
- **Idle timeout** subsystem.
  - `useIdleTimeout` hook listens to `pointerdown / keydown / scroll /
    touchstart`, fires `onWarn` at warn-window and `onIdle` at timeout.
  - `IdleWarningModal` shows a live mm:ss countdown with "Stay" /
    "Sign out now".
  - `AuthBootstrap` mounts both. Defaults: 30 min total / 2 min warning.
  - On idle → `qc.clear()` + token clear + hard nav to `/login`.
- **`isExpired(token)` boot check** — `AuthBootstrap` now decodes the JWT
  locally and skips `/auth/me` when the token is already expired,
  saving a round-trip.
- **`--fx-pixel` design token** in `tokens.css` for the pixel effect to
  consume separately from `--primary`.

### Changed
- **Theme is now binary.** `useThemeStore` only knows `'light' | 'dark'`
  (default `'light'`), no more 3-state cycle.
  - Topbar shows Sun (in dark mode) / Moon (in light mode) only — no
    Laptop icon.
  - Settings page only offers light / dark.
  - Persisted store has a `version: 2` migration that converts any
    legacy `'system'` value to `'light'` on read.
- **LandingPage rewritten** to a split-screen design:
  - **Left (lg+ only)**: `<PixelCanvas />` background, `<BrandLogo />`
    header, hero copy, three feature bullets, footer.
  - **Right (always)**: sign-in card with username/email + password
    (with show/hide eye toggle) + Continue. "Continue as guest" + link
    to `/register` below the divider.
  - Floating top-right pill with language (EN/UR) and theme (Sun/Moon)
    toggles.
  - Mobile (<lg): left panel hidden; mobile-only logo header above the
    form.

### Removed
- Three-state theme cycle (light → dark → system → light) and the
  Laptop icon. Settings dropped the "system" button.

---

## [0.2.0] — 2026-05-03 — Tailwind tokens fix + ESLint pass

First-run errors after `npm install` cleared. Production-friendly fixes,
no UX changes.

### Changed
- **Design tokens converted to RGB triplets** in
  `src/styles/tokens.css`. Tokens like `--primary: 40 90 72` (instead of
  `#285a48`) so Tailwind opacity modifiers (`bg-primary/20`,
  `border-danger/30`, `bg-mint/40`, etc.) work.
- **`tailwind.config.ts`** wraps each token in
  `rgb(var(--token) / <alpha-value>)`. `primary.foreground` and the
  chart palette stay as direct CSS strings since they're never used with
  opacity.
- **`Toaster` icon types** fixed — imported `LucideIcon` from
  `lucide-react` and changed the `ICONS` map type from a hand-written
  `React.ComponentType<{...}>` to `Record<ToastVariant, LucideIcon>`.
- **`button.tsx`** split — `cva()` recipe + `ButtonVariantProps` moved
  to `button-variants.ts` so `button.tsx` exports only the React
  component (Fast Refresh / `react-refresh/only-export-components`).
- **`tokenStore.ts`** — local helper `useSession` renamed to
  `isSessionStorageEnabled` so ESLint stops treating it as a React hook
  (`react-hooks/rules-of-hooks`).

---

## [0.1.0] — 2026-05-03 — Initial scaffold

Full production-grade Vite + React + TypeScript scaffold consuming the
DevloCare FastAPI backend.

### Added — foundations
- **Vite 5 + React 18 + TypeScript strict** project.
- **Tailwind CSS 3.4** + design-token CSS variables (light + dark).
- **ESLint + Prettier + TypeScript strict** with CI-friendly config.
- **Husky + lint-staged** scripts in `package.json`.
- **`vite.config.ts`** with manual chunking — admin code, charts,
  motion, radix, router, tanstack each in their own chunks.
- **Env subsystem** — `src/config/env.ts` Zod-validated import.meta.env
  with clear boot errors. Documented `.env.example`.
- **TypeScript path aliases** (`@/*` → `src/*`).

### Added — providers + composition root
- `AppProviders.tsx` chains Query → Theme → I18n → AuthBootstrap →
  Toaster.
- `QueryProvider.tsx` — single `QueryClient` with sensible SWR defaults
  and Devtools (dev-only).
- `ThemeProvider.tsx` — applies `data-theme` and `dir` to `<html>` based
  on Zustand stores.
- `I18nProvider.tsx` — syncs i18next with the language store.
- `AuthBootstrap.tsx` — wires axios 401 → logout, hydrates `/auth/me`
  on boot.

### Added — routing
- React Router v6 `createBrowserRouter` with every route lazy-loaded.
- `RequireAuth`, `RequireAdmin`, `RequireSuperAdmin` guards.
- Route paths centralised in `src/config/routes.ts`.
- `RouteSkeleton` for Suspense fallbacks.

### Added — state stack
- **TanStack Query v5** for every server interaction.
- **Zustand** slices: auth, theme, language, sidebar, chat draft, toast.
- Centralised query keys (`src/lib/api/queryKeys.ts`).

### Added — HTTP layer
- Single Axios instance with request (token attach) and response
  (normalised `ApiError`) interceptors.
- Typed wrappers (`src/lib/api/endpoints.ts`) for every backend route.
- `tokenStore.ts` — in-memory + sessionStorage fallback. **Never**
  localStorage.
- `jwt.ts` — decode-only helpers (`decodeJwt`, `isExpired`).

### Added — i18n
- i18next with `en` and `ur` locales, namespaces `common` and `errors`.
- RTL via `dir="rtl"` when language is Urdu, plus logical Tailwind
  utilities (`ms-`, `me-`, `ps-`, `pe-`).

### Added — design system
- Token-driven Tailwind colors (forest primary / sage / mint / amber /
  red palette).
- Primitives (`components/ui/*`):
  - `Button`, `Input`, `Textarea`, `Card`, `Dialog`, `Skeleton`,
    `Toaster`, `Pill` (TriagePill, Badge), `ConfidenceBar`,
    `RatingStars`, `EmptyState`, `ErrorState`.
- Layout: `AppShell`, `AdminShell`, `Sidebar` (virtualised infinite
  history), `Topbar`, `Disclaimer`, `RouteSkeleton`.

### Added — features (every backend endpoint wired)
- **Auth** — Login, Register pages with RHF + Zod, mutations into
  `useAuthStore`.
- **Chat (UC-01/03/04/05)** — Composer with auto-resize, meta popover
  (age/sex/duration/severity/pregnancy/chronic), Cmd+Enter submit,
  PII regex guard. PredictionCard (top-3 + triage pill + specialist +
  bilingual care tips + red flags + Chart.js feature-importance) and
  FeedbackBar.
- **History (UC-06)** — Sidebar (virtualised infinite list), HistoryPage
  (cards + last-10 PDF export), HistoryDetail (initial stub).
- **Settings** — profile (age/sex/language) + appearance.
- **Admin Dashboard** — KPI cards + Recharts bar (top diseases) + 2
  donuts (triage, language).
- **Admin Consultations** — debounced filters + paginated table.
- **Admin Feedback** — summary + paginated list.
- **Admin Knowledge Base** — search + add/edit/delete dialog
  (`KbDialog`).
- **Admin Users** — super-admin only: create-admin, promote, demote.
- **Landing** — initial single-page hero + features + disclaimer card.
- **NotFoundPage**.

### Added — performance & a11y
- All routes lazy + Suspense skeletons.
- Virtualised lists (`@tanstack/react-virtual`) for the history sidebar.
- `React.memo` + `useMemo` + `useCallback` on hot paths.
- Skip-to-content link in `AppShell`.
- Focus rings on every interactive element via the global `:focus-visible`
  rule in `globals.css`.
- `prefers-reduced-motion` honoured globally.
- Custom scrollbars styled to match tokens.

### Added — security & safety
- Token policy: in-memory + sessionStorage fallback; localStorage
  forbidden.
- 401 interceptor → token clear + redirect.
- Client-side PII regex parity with backend
  (`src/lib/validation/pii.ts`).
- Medical disclaimer on every result page.

### Notes
- Hand-mirrored TypeScript types from Pydantic schemas in
  `src/types/api.ts` (replace with OpenAPI codegen later).
- Tests directory exists; specs not yet written.
