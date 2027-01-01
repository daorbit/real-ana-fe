# real-ana-fe — dashboard app

React 19 + Vite 8 + Mantine 9 + Redux Toolkit Query + react-router 7. This app is live with real users. Keep it fast.

## Structure

- `src/main.tsx`: providers. `src/app/App.tsx`: routes. `src/app/AppShell.tsx` and `src/app/shell/*`: the layout around every page.
- `src/app/store/api.ts`: the single RTK Query API. Every endpoint lives here.
- `src/features/<feature>/{pages,components,hooks,lib}`: feature code. Route to feature: `/app` and `/app/analytics` → `analytics`; `/app/dashboards/*` (including the AI `studio`) → `dashboards`; `/app/goals` → `goals`; `/app/funnels` → `funnels`; `/app/growth-radar` → `growthRadar` (its Alerts tab renders `alerts`; `/app/alerts` redirects to `?tab=alerts`); `/app/popups/*` → `popups`; `/app/seo`, `/app/search-visibility/*` → `seo`; `/app/search-console/*` → `searchConsole`; `/app/compare` → `compare`; `/app/social` → `social`; `/app/reports` → `reports`; `/app/lead-capture` → `leadCapture` (embeds da-forms); `/app/orbit` → `orbit`; `/app/apps` → `integrations`; `/app/media`, `/app/billing/*`, `/app/audit-log`, `/app/admin-tools/*`; `/app/settings/:section` → `settings`, a dialog over the current page (`/app/members` and `/app/branding` open it on their section); `/app/support/*` (customer) and `/app/support-desk/*` (team) → `helpdesk`; `/app/link/:slug` → `customLinks`; `/connect/authorize` → `connectors` (MCP consent); `/app/onboarding` → `auth/components/onboarding`; the source list and connection status shared by onboarding and Home → `connectData`; the Home setup checklist and Settings → Use cases → `useCases`; `/share/:token` and `/embed/:token` → `embed` (public, frameable).
- The sidebar is defined in `src/app/shell/navItems.ts`. An item with an `app` field shows only when that Quantalog app is on, unless it sets `showWhenOff` (Tasks and Invoices), which stays visible and opens the page's `QuantalogAppGate` to unlock or enable it.
- The sidebar's profile button opens this same dialog; there is no account menu. Notes, Admin tools and Log out sit at the bottom of its nav, and Help & support is a section. Each section shows one title and no description.
- Settings is a dialog, not a page, and opening it or switching sections never changes the URL. Open it with `openSettings(id)` from `src/app/settingsDialog.ts`; `<Link>`s to `/app/settings/*`, `/app/members` and `/app/branding` are caught by `useSettingsLinks`. Emailed links still work: `useSettingsLocation` keeps the page behind as the `<Routes>` location and `SettingsOverlay` opens the lazy `features/settings/SettingsDialog`, then puts that page's URL back. Sections are listed in `features/auth/components/settings/settingsSections.ts`. Groups are one hairline card: `SettingsRows` (optional title) holding `SettingsRow`s, or `SettingsLinkRow` for a row that opens something (no small buttons for links). A section with unsaved edits reports it through `useReportDirty`. A cold load of a settings link opens over Home, so `bootPrefetch.ts` treats it like Home.
- `src/shared/{ui,hooks,lib,types}`: cross-feature building blocks.
- Styling: Mantine props, `*.module.css` next to the component, and existing global CSS (`src/app/App.css` tokens, `polish.css`). No inline styles, and no comments in CSS. da-forms copies these tokens and theme, so a token change goes to `../../da-forms/frontend/src/styles` too.
- Reusable UI is in `src/shared/ui` (`Page`, `PageTabs`, `EmptyState`, `ErrorState`, `FormModal`, `PanelDrawer`, `MetricTile`, `StatTile`, `Bricks`, `Skeletons`, `SaveBar`, `UpgradeDialog`, `DocsButton`, ...) and helpers in `src/shared/lib` (`format.ts`, `http.ts`, `idle.ts`, `notify.tsx`, `validate.ts`, ...). Check there before building a new one.
- Loading skeletons are plain bricks: `<Bricks rows={[{ height: 112 }, { height: 96, cols: 4 }]} />` from `src/shared/ui/Bricks.tsx`. No placeholder graphs, text bars, avatars or bordered card frames. da-forms and invoice-generator have the same component in `components/ui/skeleton/Bricks.tsx`.
- Toasts: `notify` / `notifyError` from `src/shared/lib/notify.tsx`. No inline error cards.
- Translations: Google Translate, as on quantalog-lp. Settings → Appearance has the language list (with flags from flagcdn), which sets the `googtrans` cookie (`src/lib/i18n/locale/googtrans.ts`) and reloads, because switching in place doesn't translate reliably. `startGoogleTranslate` in `main.tsx` loads Google's script on startup only when a non-English language is saved. `react-i18next` stays as an English-only string source (`dicts/en.json`); screens that already use `t(...)` keep doing so and new keys go in `en.json` only. Mark code, keys and URLs that must not be translated with `translate="no"`.
- Demo mode: `useDemo()` from `features/demo/context.tsx`. In demo mode, skip the request and read the matching `features/demo/demo*.ts` data. New features need demo data and a read-only path.
- Quantalog apps are gated with `QuantalogAppGate` and `features/integrations/lib/quantalogApps.ts`.
- Help and support (`features/helpdesk`) is UI with sample data: tickets live in this browser's `localStorage` (`data/ticketStore.ts`) and Orbit's answers are picked by keyword (`config/answers.ts`). Customers get a chat-first screen: Orbit answers, then "That fixed it" or "Still not working"; "Still not working", "Talk to a person" or a question Orbit can't answer hands the ticket to the team at once. The team desk (`/app/support-desk`) has Inbox (one list with search and view chips, default "Needs reply", then the conversation and details) and Board (drag between statuses). A Help & support icon button sits in the sidebar's account row beside the theme toggle (`app/shell/HelpButton.tsx`, also in the mobile More sheet's account card), the customer rail links to "Team inbox" and the desk bar links back with "Customer view". `useHelpdeskAccess` shows all of it only in local development and to super admins; everyone else keeps the Contact support link. Screens change tickets only through `data/customerActions.ts` and `data/agentActions.ts`, so an API can replace the store. Before opening it to customers it needs: a tickets API in real-ana-be that checks the team role on the server, real Orbit answers with a plan limit, file storage, the signed-in agent instead of `config/sampleTeam.ts`, email and bell notices for replies (no short polling), demo data, a docs page, and a frameable route for Pexlora.
- Lint: `npm run lint` (oxlint). End-to-end tests: Playwright in `e2e/` (`npm run test:e2e`). Run them only when asked.

## The eager graph (what every visitor downloads)

Code is in the first bundle if `main.tsx`, `App.tsx`, `AppShell.tsx`, `app/shell/*`, the auth pages, `features/analytics/pages/Home.tsx` or `WidgetRenderer.tsx` imports it, directly or indirectly. Keep that set small.

- **New pages** are `React.lazy` in `App.tsx`. Also add the page to `importers` in `src/app/routePrefetch.ts`, using **exactly the same import string** (otherwise the bundler fetches a second copy).
- **Heavy libraries never enter the eager graph:** `highlight.js`, `lottie-react`, `d3-geo`, `topojson-client`, `world-atlas`, `leaflet`/`react-leaflet`, `@xyflow/react`, `canvas-confetti`, `simple-icons`, `react-easy-crop`, `@dnd-kit/*`. Load them with `lazy()` and a `<Suspense>` fallback built from `src/shared/ui/Skeletons.tsx`.
- **Code highlighting** goes only through `src/app/highlightAdapter.ts`, which loads highlight.js (its common languages) when an Orbit answer with a code block is on screen (`orbit/components/AnswerCode.tsx`). Never `import "highlight.js"` anywhere else, and never put its provider back in `main.tsx`.
- **Vendor chunks** are the `VENDOR_GROUPS` in `vite.config.ts`. Each group also takes its packages' dependencies, so React keeps the highest priority and charts the lowest; otherwise shared code lands in the charts file and every page loads it.
- **Old tabs after a deploy:** `shared/ui/ErrorBoundary` reloads once, through `shared/lib/staleBuild.ts`, when a screen's file is gone. `/assets/*` is cached for a year and a missing asset answers 404, not `index.html` (`vercel.json`).
- **Home** (`/app`) is a live map page, not a widget grid. `Home.tsx` stays small; everything under the header is the lazy `components/home/HomeBoard` (wrapped by the lazy `home/sources/SourceHome` while no site has the script, which swaps in the GA4 or Search Console widgets when one is connected), and the map with its country shapes (`home/map/WorldCanvas`, 465 KB of JSON) is a second lazy chunk. `home/lazyHome.ts` starts both downloads on mount. Never import either one directly from an eager file. `home/map/worldCountries.json` is generated by `tools/build-world-map.mjs`; don't edit it by hand.
- **Dashboard widgets** that aren't common go in `features/analytics/components/widgets/lazyWidgets.ts` and render inside `Deferred` in `WidgetRenderer`.
- **Splitting a module:** if an eager module needs a small helper from a heavy one, move the helper into its own file. Example: `shared/ui/welcomePending.ts` was split out of `WelcomeOverlay`.
- **Background route downloads** stay limited to `COMMON_ROUTES` in `routePrefetch.ts`. They start late, run when the browser is idle, and are skipped on slow or data-saver connections. Never go back to prefetching every route.
- **Deferred work** uses `src/shared/lib/idle.ts`: `onIdle`, `whenIdle`, `isConstrainedNetwork`.
- **Error tracking** goes only through `src/shared/lib/errorReporting.ts` (`reportError`, `setReportingUser`), which loads Sentry when the browser is idle and does nothing without `VITE_SENTRY_DSN`. Never import `@sentry/react` directly. Error boundaries already report; call `reportError` for any other unexpected failure you catch.
- **Security headers** live in `vercel.json`. `/embed/*` and `/share/*` must stay frameable because customers embed them. Any new page meant to be iframed needs adding to that exclusion.

## Data fetching rules

All server data goes through RTK Query endpoints in `api.ts`. Raw `fetch` is allowed only for auth calls via `shared/lib/http`, file downloads and exports, and public token pages (share, embed).

1. **Never add `refetchOnFocus: true`.** It refetches on every alt-tab. Use `useRefetchOnFocus(refetch, fulfilledTimeStamp, minAgeMs, enabled)` from `src/shared/hooks/useRefetchOnFocus.ts`. Current thresholds: stats 2 min, notification count 60s, sites 5 min.
2. **Polling only for live data**, and always with `skipPollingIfUnfocused: true`. These are the only polls on the shell and Home:
   - `useLive`: 30s
   - `useHomeDay`: 2 min (`POLL_MS`) on Home; `useStats` uses the same interval on Analytics and Dashboards
   - `useNotificationCount`: 60s

   The API runs on Vercel's free plan, which includes 1,000,000 function calls a month, so don't shorten these.

   `useTargets` also polls at `POLL_MS` (2 min), but only on the Goals page and in the optional Goal progress widget.

   Lists that change only through the app's own mutations (sites, goals, layouts, members, settings) **must not poll**. They refresh through `providesTags` / `invalidatesTags`.
3. **Skip until the arguments exist.** Use `skip` or `skipToken` while a workspace id or other required input is missing, and in demo mode where demo data replaces the request.
4. **Closed UI fetches nothing.** Panels, drawers, modals and prompts mount their fetching component only when open or eligible:
   - `NotesPanel` returns null while closed.
   - `ActivityDrawer` uses `skip: !opened`.
   - `PushPrompt` is a cheap check; `PushPromptCard` does the fetching.
5. **The shell is the most expensive place for a query.** Anything in `ShellFrame`, `Rail`, the providers inside `Protected`, `CommandPalette` or the notices runs on **every page of every session**. Prefer reading data that is already loaded, or defer the request until the user interacts.
6. **Reuse loaded data before adding an endpoint call.**
   - Plan and quota for the active workspace: `useActiveBilling()` / `useActiveUsage()` from `features/workspace/context.tsx`. The workspace list already includes `billing`.
   - Only the billing pages call `useGetWorkspaceUsageQuery` directly.
   - Workspaces and the active workspace: `useWorkspace()`. Sites: `useSites()`. Site scope: `useSiteScope()`.
7. **No cross-workspace bleed.** Read `currentData`, falling back to `data` only when `originalArgs` matches the current arguments. `useStats` and `useSites` show the pattern.
8. **Avoid `resetApiState`** except on auth transitions (login, logout, impersonation), where it is intentional. Unlocking the screen keeps the cache and only retries queries the lock refused (`features/auth/retryLockedQueries.ts`), because a reset sends the whole app back to the boot skeleton.
9. **Keep `useEffect` dependencies stable.** Use module-level constants such as `const EMPTY: T[] = []` instead of `data ?? []` inside dependency arrays.

## Startup prefetch (keep in sync)

`src/app/bootPrefetch.ts` starts the first requests in parallel with `/api/auth/me`, so Home doesn't wait on a chain of requests.

- Always: workspaces, notification count, and the remembered workspace's theme.
- On Home (`/`, `/app`): `getHomeDay` (workspace id plus the browser time zone), live visitors and sites. Home covers every site in the workspace and reads no saved layout; custom layouts live in Dashboards.

RTK Query only reuses a prefetched result if the **arguments are identical**. If you change the arguments of `useHomeDay`, `useLive`, `useSites`, `useHomeWidgets` or `useSyncWorkspaceTheme`, **update `bootPrefetch.ts` in the same change**.

## Expected requests on a cold `/app` load (signed in)

`/api/auth/me`, `/api/workspaces`, `/api/notifications/unread-count`, `/:wid/theme`, `/:wid/home/day?tz=`, `/:wid/live`, `/:wid/sites`, plus Orbit status and the Search Console and Google Analytics status and overview queries behind the map panel. `/:wid/home/week` runs only when the trend card scrolls into view, Search insights only when the rankings card does, Search countries only when Google clicks is picked, and the 7-day Search queries only when the Google searches tab is open. Notification preferences load only when the push prompt can actually appear. The push subscription is re-sent at most once a day (`features/activity/pushSync.ts`).

If a change adds to this list or makes any of these requests repeat, either fix it or explain why in your final message.

## Rendering

- Context providers near the root pass memoized values. Don't create new objects or functions on every render in `App.tsx`-level providers.
- Animations respect `readThemePrefs().motion` and `prefers-reduced-motion`. Follow the pattern in `AppShell.tsx`.
- No hover box-shadow and no transform lift or scale on hover. Change border, colour or opacity only.

## Checklist before saying a change is done

- [ ] No new heavy import in the eager graph.
- [ ] No new query on the shell or Home without a reason. No new polling. No `refetchOnFocus`.
- [ ] Closed or hidden UI doesn't fetch.
- [ ] `bootPrefetch.ts` still matches the hook arguments.
- [ ] Any new route is lazy and registered in `routePrefetch.ts`.
- [ ] No comments, no inline styles, existing helpers reused, files split sensibly.
