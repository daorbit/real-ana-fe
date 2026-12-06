# Google Analytics board and indigo theme

Changes made on 2026-12-06 across real-ana-fe, real-ana-be, da-forms, invoice-generator and quantalog-lp.

## 1. Google Analytics page (`/app/google-analytics`)

A GA4 module page with a drag-and-drop widget board built on `dockview-react`.

### Page

- `features/googleAnalytics/pages/GoogleAnalytics.tsx` holds the header actions: date range picker, **Clear board** (asks first), **Add widget**.
- The page loads with `Bricks` until the GA connection is known. On mobile the board falls back to a stacked list (`GaBoardStack`).

### Board (`features/googleAnalytics/board/`)

| File | Role |
|---|---|
| `GaBoard.tsx` | Dockview host. Restores the saved layout or builds the starter board, fits rows, saves after a 400 ms debounce |
| `gaDock.ts` | Layout helpers: `addWidget`, `arrangeRow`, `boardHeight`, row heights, `panelSpec` (reads `panel.params`) |
| `gaBoardStorage.ts` | `localStorage` key `quantalog:ga-board:v4:<workspaceId>`. Stores layout and board height. `restoreBoard` returns `restored`, `cleared` or `none` |
| `gaDefaultBoard.ts` | Starter board: Key metrics (full width), then Daily visits, Events, City screens, Channels, Pages, Devices |
| `useBoardResize.ts`, `gaBoardSize.ts` | Drag grip under the board to resize its height |
| `GaBoardEmpty.tsx` | Empty board: "Use the starter board", "Add widget", and a grid of popular widgets |
| `GaPanelTab.tsx`, `GaPanelActions.tsx` | Widget header: title, subtitle, view switch, refresh, expand, remove |
| `GaRefreshButton.tsx` | Per-widget refresh (see section 3) |
| `GaBoardWorkspace.tsx`, `GaBoardContext.ts` | Shares the data source and one batched reports query with all widgets |

Layout rules: no gaps between widgets, one hairline separator, 60 px headers with vertically centred titles. Moving a widget never resets sizes; rows only re-fit when the widget count changes.

### Widgets (`board/panels/`)

- **Key metrics** (`GaOverviewPanel`): seven stats. With nothing selected it shows every metric on one chart, each scaled to its own peak. Clicking a stat shows that metric alone against the previous period.
- **Time series** (`GaTimePanel`), **reports** (`GaReportPanel`, `GaBreakdown`), **realtime** (`GaRealtimePanel`).
- Charts are colourful through `gaColors.ts` (`metricTone`, `rankTone`, `paletteTone` over the `--metric-*` tokens). Tables stay plain, with a `#` index column (`GaDataTable`).
- `GaPanelState` handles every state: upgrade notice, error with **Try again**, centred spinner while loading, empty state with **Refresh** and a reason (for example Google signals for age and gender).

### Add widget dialog (`board/picker/`)

Two steps: pick from the library (categories on the left, cards with previews), then set up view, metric and row count with a live preview.

### Date range (`features/googleAnalytics/range/`)

- `GaDateRangePicker.tsx`: presets (Today, Yesterday, Last 7/28/30/90 days, This month, Last month, This year, Last year) plus a two-month calendar for a custom range.
- `useGaDateRange.ts` keeps the choice per workspace in `localStorage` (`quantalog:ga-range:<workspaceId>`), default Last 30 days.

## 2. Backend (real-ana-be, `modules/google-analytics`)

- `analytics-window.ts`, new: `parseAnalyticsWindow(query)` reads `start`/`end` (YYYY-MM-DD, from 2015-08-14, up to tomorrow UTC, at most 1100 days) or falls back to `days` (1–1100, default 30). It also derives the previous period and a cache key part.
- Overview and reports use it. Cache keys are `overview:v3:<property>:<range>` and `reports:v2:<property>:<range>:<dims>`, 1 hour in `AnalyticsCache`.
- **New query parameter `refresh=1`** on `GET /api/workspaces/:wid/google-analytics/overview` and `/reports`. It skips the cache and fetches from Google again, but only when the cached copy is at least 60 s old (`REFRESH_MIN_AGE_MS` in `analytics-cache.ts`), so repeated clicks cannot use up the GA quota. Realtime is cached 60 s and needs no flag.

No new endpoints, indexes, cron work or startup requests.

## 3. Per-widget refresh

- Every widget header has a refresh icon that spins while loading.
- In `app/store/api.ts` the overview and reports endpoints take `refresh?: boolean`, and `serializeQueryArgs` leaves it out of the cache key, so a refresh updates the entry the widgets already read.
- `useGaWidgetData.ts`: `retry` on overview and reports dispatches `initiate({ ...args, refresh: true }, { subscribe: false, forceRefetch: true })`. Realtime uses a plain `refetch`.
- All report widgets share one batched request, so refreshing one report widget refreshes all of them.

## 4. Sidebar logos

- Official SVGs in `public/brands/`:
  - `google-search-console.svg`, the current mark taken from Google's own `gstatic.com/search-console/scfe/logo_search_console.svg`.
  - `google-analytics.svg`, from gstatic.
- `NavItem` has a new optional `brandLogo` field. `navImage()` in `app/shell/NavItemIcon.tsx` uses it before the app logo.

## 5. Theme

### Canvas

In light mode only the content panel (`--canvas`) and the selected sidebar item are `#f6f9f6`. The outer background and the sidebar stay white.

### Indigo accent

The accent is `#6366f1` in every app and the landing page.

| Token | Light | Dark |
|---|---|---|
| `--blue-9` / `--accent` | `#6366f1` | `#6366f1` |
| `--blue-10` (hover) | `#4f46e5` | `#7578f4` |
| `--blue-11` (accent text) | `#4f46e5` | `#a5b4fc` |
| `--cta` | `var(--accent)` | `var(--accent)` |
| `--cta-hover` | `var(--blue-10)` | `var(--blue-10)` |
| `--cta-fg` | `#ffffff` | `#ffffff` |
| `--cta-bd` (new) | transparent | transparent |

- **Primary buttons:** solid accent with white text. No black buttons anymore.
- **Secondary buttons:** Mantine `variant="outline"` gives a white button with a hairline border and accent text. Empty and error state actions use it.
- **Files changed:**
  - real-ana-fe: `app/tokens.css`, `app/theme.ts`, `app/App.css`, `shared/lib/theme.ts` (`FIXED_ACCENT`), the Razorpay checkout colour, confetti
  - da-forms and invoice-generator: `styles/tokens.css`, `app/theme.ts`, `app/hostTokens.ts` (`BRAND_ACCENT`)
  - quantalog-lp: `src/app/globals.css` (accent, brand scale, CTA, tints, header overrides; dark links use `#818cf8`)
- **Left unchanged:** chart colours (`--metric-*`) and customer-chosen colours in bio, email and campaign templates.

## What to check by hand

- **GA board:**
  - Drag widgets between rows and resize them.
  - Add widgets, remove them, clear the board, and reload to see the layout is saved.
  - Change the date range, including a custom range.
  - Refresh a widget: the Network tab shows one `refresh=1` request, and a second click within a minute is answered from the cache.
- **Loading and errors:** a centred spinner while loading, and **Try again** on errors.
- **Sidebar:** the Search Console and Analytics logos in light and dark mode.
- **Buttons in light and dark:** the dashboard, the embedded forms builder, Invoicing, and the landing page header and hero.
- **Landing page blog filter:** the selected tab is now indigo. It used black before.
