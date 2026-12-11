# WarehouseHub frontend — Architecture

How this repo is built, and the rules new code has to follow so it reads like the rest of it. `README.md` covers running and deploying the app. `CLAUDE.md` / `AGENTS.md` hold the short versions of the rules below.

> **Scope.** This repo is **frontend only**: one Next.js app that serves both the public site ("WareOD") and the staff admin panel. The backend is **crunch**, a separate Go API. Handlers, services, repositories, the database, collections and token *verification* all live in crunch. This document covers only what the frontend relies on from crunch (the envelope, error codes, pagination, optimistic concurrency, permissions). Where a topic you asked about has no frontend equivalent, the section says so.

---

## 1. Stack and versions

| Area | Package | Declared | Installed |
|---|---|---|---|
| Runtime | Node | — | 24.x (dev machine) |
| Language | TypeScript (`strict`, `moduleResolution: bundler`, `@/*` → `src/*`) | `^5` | 5.9 |
| Framework | Next.js (App Router) | `16.2.4` (pinned) | 16.2.4 |
| UI runtime | React / React DOM | `19.2.4` (pinned) | 19.2.4 |
| Auth | `@clerk/nextjs` | `^7.2.7` | 7.9 |
| Styling | Tailwind CSS v4 (CSS-first `@theme`, no `tailwind.config`) + `@tailwindcss/typography`, `tw-animate-css` | `^4` | 4.3 |
| Components | shadcn (style `base-vega`) on `@base-ui/react` (not Radix) | `^4.5` / `^1.4` | 4.21 / 1.8 |
| Variants/classes | `class-variance-authority`, `cn` (clsx + tailwind-merge) | | |
| Icons | `lucide-react` | | |
| Toasts | `sonner` | | |
| Charts | `recharts` | | |
| Maps | `maplibre-gl` (explore/finder), `@vis.gl/react-google-maps` (admin pin picker, static pins) | | |
| Theme | `next-themes` (admin only) | | |
| Dates | `date-fns` | | |
| Lint | ESLint 9 flat config: `eslint-config-next` core-web-vitals + typescript | | |

**Next 16 is different from older Next.js.** The middleware file is `src/proxy.ts`, not `middleware.ts`. Route `params` and `searchParams` are **Promises** and must be awaited. Read `node_modules/next/dist/docs/` before you use a Next API you're unsure of (see `AGENTS.md`).

Required checks (there is no CI config in the repo; run them yourself):

```bash
npm run typecheck && npm run lint && npm run build
```

---

## 2. Folder structure

```
src/
  proxy.ts                 Next 16 "middleware": Clerk on every request, protects all non-open routes
  app/                     ROUTES ONLY: thin page files that compose feature components
    layout.tsx             <ClerkProvider>, fonts, globals.css, <Toaster/>
    globals.css            all design tokens + .gl-* glass classes (the one global stylesheet)
    (site)/                public site group: layout = feature gate + header/footer, always dark
      page.tsx, search/, explore/, find/, wareod/, enquire/, account/, warehouses/[slug]/
    (admin)/admin/         admin group: layout = whoami gate + AdminShell; error.tsx boundary
      page.tsx, warehouses/, warehouses/[id]/, review/, needs-info/, enquiries/, enquiries/[id]/,
      attributes/, industries/, search/, analytics/, changes/, users/
    api/proxy/[...path]/   the browser → crunch proxy (GET/POST)
    sign-in/, sign-up/     Clerk <SignIn/>/<SignUp/> with the glass appearance
    sitemap.ts, robots.ts, not-found.tsx
  core/                    feature-agnostic plumbing
    api/                   HttpClient, transports (browser/server/public), proxy, ApiError, envelope, page, query
    config/                env.ts (public env), brand.ts (brand name + contact, fixed in code)
    hooks/                 useLoad, useAction, useUrlState
    session/               visitor-session (analytics session id, last search id, idempotency keys)
  features/<name>/         one folder per domain (see §4)
    network/   <name>.network.ts   wire types, mirror crunch's Go JSON tags exactly
    entities/  <name>.entity.ts    what the UI uses (+ option lists / constants)
    mappers/   <name>.mapper.ts    toX(network) → entity, fromX(entity) → request body
    api/       <name>.api.ts       xxxApi(client: HttpClient) factory
    components/ *.tsx              feature UI
    lib/       *.ts                pure helpers, client hooks, server-only loaders (server-*.ts)
    index.ts                       the feature's public surface
  components/
    ui/        shadcn primitives (barrel: @/components/ui)
    common/    admin-flavoured shared pieces: PageHeader, Pager, states, FormRow, NativeSelect, ConfirmDialog, JsonDiff…
    glass/     public-site "liquid glass" components (GlassPanel, GlassButton, GlassInput, GlassModal…)
    site/      public chrome: SiteHeader, SiteNav, SiteFooter, Reveal, SectionHeading, NoSiteAccess
    admin/     AdminShell, ADMIN_NAV, NoAccess
    maps/      Google Maps provider, PinPicker, StaticPin
  lib/         utils (cn), format (money/area/dates), units (sqm↔sqft), warehouse-type, cluster-donut
```

Features today: `access`, `analytics`, `attributes`, `catalog`, `changes`, `clusters`, `enquiries`, `explore`, `explore-finder`, `finder`, `home-search`, `listings`, `search`, `users`.

Not every feature has every folder. Compositional features have no `network/`, because they reuse another feature's API: `explore` and `clusters` build on `searchApi`. UI-only features have no `api/` either: `home-search`.

**File naming:** kebab-case everywhere. Layer files carry a suffix: `enquiries.network.ts`, `enquiries.entity.ts`, `enquiries.mapper.ts`, `enquiries.api.ts`. Components are named for what they render: `enquiry-inbox.tsx`, `enquiry-detail.tsx`.

---

## 3. Data flow (the core rule)

```
component ──► features/<f>/api ──► HttpClient (core/api) ──► transport ──► crunch
   ▲ entity          │                       │ network model (raw `data`)
   └──── mapper ◄────┴───────────────────────┘
```

- Components **never** call `fetch` and **never** import `network/` types.
- `HttpClient` knows nothing about features. It sends the request, unwraps the envelope and returns `data` typed as the caller's network model. On any non-2xx it throws `ApiError`.
- The feature `api/` function calls a mapper, so the component only ever sees entities.

### Transports, and which one to use

| Where the code runs | Use | What it does |
|---|---|---|
| Client component (`"use client"`) | `browserApi` (`@/core/api`) | Calls same-origin `/api/proxy/...` with header `x-wh-client: 1`, `cache: "no-store"`. The browser never sees the API ori gin or a token. |
| Server component / route handler / `generateMetadata`, user-specific | `serverApi()` (`@/core/api/server-client`) | Calls `BACKEND_URL` directly with `Authorization: Bearer <Clerk session token>`, uncached. |
| Server, anonymous, cacheable (sitemap) | `publicServerApi(revalidate = 60)` | No token; uses Next `revalidate`. |

`server-client.ts`, `proxy.ts` and `backend-url.ts` import `"server-only"`, so they can't leak into a client bundle. **Import `serverApi` from `@/core/api/server-client`. It is deliberately left out of the `@/core/api` barrel.**

### `/api/proxy` (`src/core/api/proxy.ts`)

- Allow-list of path prefixes: `v1/public/`, `v1/admin/`, `v1/me/`, `v1/user/`, `v1/enquiries`. Anything else, and anything containing `..`, gets 404.
- **CSRF guard:** a mutating method must carry `x-wh-client: 1`, and `Sec-Fetch-Site` must be `same-origin`/`none`/absent. Otherwise it gets 403.
- It strips hop-by-hop headers, `cookie`, `authorization` and the client header from the request. It strips `set-cookie` and CORS headers from the response.
- It attaches the Clerk token server-side. If crunch is unreachable it answers `502 {success:false, error, code:"upstream_unreachable"}`.
- The route exports only `GET` and `POST`. crunch's API is GET for reads and POST for every mutation; there is no PUT/PATCH/DELETE.

---

## 4. One feature end to end: enquiries

This example follows the admin inbox (list + filters + CSV export) and a mutation with optimistic concurrency.

**Route.** The page file is thin and only composes the feature component (`src/app/(admin)/admin/enquiries/page.tsx`):

```tsx
export default function EnquiriesPage() {
  return (
    <Suspense fallback={<LoadingRows />}>   {/* useSearchParams inside needs a Suspense boundary */}
      <EnquiryInbox />
    </Suspense>
  )
}
```

Dynamic segments are awaited (`enquiries/[id]/page.tsx`):

```tsx
export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EnquiryDetailView id={id} />
}
```

**Network model.** Mirrors crunch's Go struct field for field, using the exact JSON tag casing (`network/enquiries.network.ts`):

```ts
/** crunch models.Enquiry */
export interface EnquiryNetwork {
  id: string
  company?: string            // omitempty on the Go side → optional here
  phone: string
  phoneE164: string
  notes: { id: string; by: string; byEmail: string; at: string; body: string }[] | null  // Go nil slice → null
  assigneeUserId: string | null
  createdAt: string           // timestamps are ISO strings on the wire
  updatedAt: string
  // …
}

export interface StatusRequestNetwork { id: string; status: string; closeReason?: string; closeNote?: string; expectedUpdatedAt: string }
```

**Entity.** The UI's shape: no nulls where an empty value works, `Date`s, narrowed unions, plus option lists for selects (`entities/enquiries.entity.ts`):

```ts
export type EnquiryStatus = "new" | "contacted" | "closed"
export const ENQUIRY_STATUSES: { value: EnquiryStatus; label: string }[] = [ … ]

export interface Enquiry {
  company: string               // "" not undefined
  notes: { id: string; byEmail: string; at?: Date; body: string }[]   // [] not null
  createdAt?: Date
  /** Opaque CAS token (updatedAt as read) for status / assign. */
  version: string
  // …
}
```

**Mapper.** `toX` turns network data into an entity and normalises nulls. `fromX` turns an entity or draft into a request body and trims strings (`mappers/enquiries.mapper.ts`):

```ts
export function toEnquiry(n: EnquiryNetwork): Enquiry {
  return {
    company: n.company ?? "",
    phone: n.phoneE164 || n.phone,
    status: n.status as EnquiryStatus,
    notes: (n.notes ?? []).map((x) => ({ id: x.id, byEmail: x.byEmail, at: parseDate(x.at), body: x.body })),
    createdAt: parseDate(n.createdAt),
    version: n.updatedAt,
    // …
  }
}

export function fromEnquiryDraft(d: EnquiryDraft): SubmitEnquiryRequestNetwork {
  return { name: d.name.trim(), listingShortId: d.listingShortId || undefined, idempotencyKey: d.idempotencyKey, … }
}
```

**API.** A factory that takes an `HttpClient`, so the same functions run on the browser or the server transport (`api/enquiries.api.ts`):

```ts
export function enquiriesApi(client: HttpClient) {
  return {
    async list(f: EnquiryFilter, page = 1, limit?: number): Promise<Page<Enquiry>> {
      return mapPage(await client.get<PageNetwork<EnquiryNetwork>>("/v1/admin/enquiries", { ...filterQuery(f), page, limit }), toEnquiry)
    },
    async setStatus(e: Enquiry, status: EnquiryStatus, close?: {…}): Promise<Enquiry> {
      const body: StatusRequestNetwork = { id: e.id, status, …, expectedUpdatedAt: e.version }
      return toEnquiry(await client.post<EnquiryNetwork>("/v1/admin/enquiries/status", body))
    },
    async exportCsv(f: EnquiryFilter): Promise<Blob> {           // non-JSON → fetchRaw
      const res = await client.fetchRaw("/v1/admin/enquiries/export", { query: filterQuery(f) })
      if (!res.ok) throw new Error(`Export failed (${res.status})`)
      return res.blob()
    },
  }
}
```

**Component.** A client component. It binds the API to `browserApi` once at module scope, keeps filters in the URL and handles the load states (`components/enquiry-inbox.tsx`):

```tsx
"use client"
const api = enquiriesApi(browserApi)

export function EnquiryInbox() {
  const access = useAccess()
  const [f, setF, page] = useUrlState(["status", "assignee", "listing", "q", "from", "to"] as const)
  const list = useLoad(() => api.list(filter, page), [f.status, f.assignee, f.listing, f.q, f.from, f.to, page])
  return (
    <>
      <PageHeader title="Enquiries" description="…" actions={<Button variant="outline" onClick={exportCsv}>…</Button>} />
      {list.status === "error" && !list.data ? <ErrorState error={list.error} onRetry={list.reload} />
        : !list.data ? <LoadingRows />
        : list.data.items.length === 0 ? <EmptyState title="No enquiries" body="Nothing matches these filters." />
        : <> <Table>…</Table> <Pager page={list.data.page} pages={list.data.pages} total={list.data.total} onPage={(p) => setF({ page: String(p) })} /> </>}
    </>
  )
}
```

**Version conflict handling** (`components/enquiry-detail.tsx`):

```ts
catch (err) {
  if (err instanceof ApiError && err.code === "version_conflict") {
    toast.error("Someone else just changed this enquiry — reloaded.")
    setEnquiry(null); data.reload()
  } else toast.error(errorMessage(err))
}
```

**Public surface** (`index.ts`): export the API factories, entities, and only the components other code needs:

```ts
export { enquiriesApi, enquirySubmitApi } from "./api/enquiries.api"
export * from "./entities/enquiries.entity"
export { EnquiryForm } from "./components/enquiry-form"
```

Route files may deep-import a feature component (`@/features/enquiries/components/enquiry-inbox`). Other *features* should import through the feature's `index.ts`.

### Server-side variant: SSR listing page

`src/app/(site)/warehouses/[slug]/page.tsx`:

- uses `serverApi()`, wrapped in React `cache()` so `generateMetadata` and the page share one lookup per request;
- calls `client.send()` (which doesn't throw) because the endpoint answers 200 / 301 / 410 / 404;
- the API returns a discriminated union (`{kind:"found"|"moved"|"gone"|"missing"}`), and the page maps it to `permanentRedirect()` / `notFound()` / a "removed" view;
- JSON-LD goes in a `<script type="application/ld+json">` with `<` escaped.

---

## 5. Auth and roles

**Token verification happens in crunch, not here.** The frontend only obtains the Clerk session token and forwards it. The Clerk keys must belong to the same Clerk application as crunch's `CLERK_SECRET_KEY`.

### Layers

1. **`src/proxy.ts` (edge middleware).** `clerkMiddleware` runs on every request. Everything except `/sign-in*`, `/sign-up*`, `/api*`, `/robots.txt` and `/sitemap.xml` calls `auth.protect()`. **The whole site currently requires sign-in.** `/api/*` stays open because crunch answers 401 itself.
2. **Token forwarding.** `serverApi()` and the proxy call `(await auth()).getToken()` and set `Authorization: Bearer …`.
3. **Admin gate: `(admin)/admin/layout.tsx`** (`dynamic = "force-dynamic"`). It calls `GET /v1/admin/whoami`. A 401 redirects to `/sign-in?redirect_url=/admin`, a 403 renders `<NoAccess/>`, and anything else rethrows. On success it renders `<AdminShell access={access}>`, which provides `AccessProvider`.
4. **Site gate: `(site)/layout.tsx`** (`force-dynamic`). `getSiteAccess()` (React-`cache`d, `GET /v1/user/profile`) redirects to `/sign-in` when the visitor is signed out. A visitor with no features gets `<NoSiteAccess/>`. It provides `SiteAccessProvider` with the visitor's `features`.
5. **Per-page site feature check.** Server pages call `await hasSiteFeature("search" | "ai_search" | "listings" | "enquiries")` and return `<FeatureNotIncluded what="…"/>` when it's false. Client code uses `useSiteFeature(f)`.

### Staff roles and permissions (`features/access`)

- `Role = "user" | "admin" | "superuser"`.
- `Permission = "admin" | "editor" | "approver" | "attributes" | "superuser"`. The wire format is a `string[]`, and `toPermissionSet()` turns it into the boolean `PermissionSet`.
- In admin components, `const access = useAccess()` (it throws outside the admin layout), then `access.can.editor && <Button…/>`.
- Admin nav visibility is declared in `components/admin/admin-nav.ts` (`visible: (can) => can.editor`).
- **All UI gating is display-only.** crunch enforces every permission and feature on every call. Never treat a hidden button as security.

Superusers grant access and features in **Users & access** (`usersApi.setAccess` / `setFeatures`, CAS on `expectedRoleUpdatedAt`).

---

## 6. Environment variables

| Var | Side | Read in | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | both / server | Clerk SDK | Same Clerk app as crunch |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `…_SIGN_UP_URL` | public | Clerk SDK | `/sign-in`, `/sign-up` |
| `BACKEND_URL` | **server only** | `core/api/backend-url.ts` (throws if unset) | crunch origin; never exposed to the browser |
| `NEXT_PUBLIC_SITE_URL` | public | `env.siteUrl` | canonical URLs, sitemap, `metadataBase` |
| `NEXT_PUBLIC_SITE_NAME` | public | `env.siteName` | legacy; the visible brand is `BRAND` in `core/config/brand.ts` |
| `NEXT_PUBLIC_DEFAULT_COUNTRY` | public | `env.defaultCountry` | `IN` |
| `NEXT_PUBLIC_AI_SEARCH` | public | `env.aiSearchEnabled` | `"true"` only; must match crunch's setting |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | public | `env.googleMapsKey` | empty hides maps (lat/lng inputs instead) |
| `NEXT_PUBLIC_MEDIA_BASE_URL` | public | `env.mediaBaseUrl` | media CDN origin |
| `NEXT_PUBLIC_ENABLE_FINDER` | public | `features/finder/lib/flag.ts` (+ one inline read in `site-nav.tsx`) | experimental `/find` |
| `NEXT_PUBLIC_ENABLE_EXPLORE_FILTERS` | public | `features/explore-finder/lib/flag.ts` | experimental explore layout |

Rules:
- Public config goes through the typed `env` object in `src/core/config/env.ts`. Each entry gets a doc comment and a default. URLs have trailing `/` stripped, and booleans are `=== "true"`.
- `NEXT_PUBLIC_*` values are **inlined at build time**, so changing one needs a rebuild.
- Server secrets are read only where they're used, behind `"server-only"`. Never import them into `env.ts`.
- Experimental feature flags are allowed to live in the feature's `lib/flag.ts`. Add every new var to `.env.example` with a comment. `.env*` files are gitignored.

---

## 7. Response and error format

**crunch envelope** (`core/api/envelope.ts`; crunch `internal/middleware/response.go`):

```json
{ "success": true,  "data": … }
{ "success": false, "error": "human message", "code": "machine_code", "data": … }
```

**Pagination** (`core/api/page.ts`): crunch sends `PageNetwork<T> = { items: T[] | null, page, limit, total }` (1-based). `mapPage(n, toX)` turns it into `Page<E>` with `items: E[]` and a computed `pages`. One older endpoint uses a different key (`users` instead of `items`), and its feature mapper handles it (`toUserPage`).

**Client errors** (`core/api/api-error.ts`):
- `ApiError(status, message, code?, data?)` is thrown for any non-2xx or `success:false` response. It has helpers `isNotFound / isConflict / isUnauthorized / isForbidden`.
- `NetworkError` is thrown on a transport failure. `AbortError` is rethrown untouched.
- `errorMessage(err, fallback?)` is the **only** way to turn an error into user-facing text. It maps `access_required`, `feature_not_included`, 429 and `NetworkError` to friendly copy.
- Branch on `err.code`, not on message text. Codes in use: `version_conflict`, `access_conflict`, `listing_gone`, `submit_blocked`, `access_required`, `feature_not_included`, `upstream_unreachable`.

**Showing errors:**
- Loads: `<ErrorState error onRetry/>` (only when there's no previous data), plus `<LoadingRows/>` and `<EmptyState/>`.
- Mutations: `toast.error(errorMessage(err))` via `sonner`, or the `useAction` hook.
- Inline form errors: a `string` state rendered as `<p className="text-sm text-destructive">`.
- Route-level: `(admin)/admin/error.tsx` renders `ErrorState` with `reset`. The root `not-found.tsx` is the glass 404.

**Optimistic concurrency.** Mutable admin resources carry a `version` (entity) that is the server's `updatedAt` as read. Writes send it back as `expectedUpdatedAt` (or `expectedRoleUpdatedAt`). A stale write gets `409` with `code: "version_conflict"`, and the UI toasts and reloads.

**Idempotency.** Visitor submissions (enquiries) send an `idempotencyKey` from `newIdempotencyKey()`, created once per form mount.

---

## 8. Validation

- **crunch is authoritative.** There is no schema library (no zod/yup); the frontend doesn't duplicate the backend's rules.
- Client-side checks are light UX guards: HTML attributes (`required`, `maxLength`, `inputMode`, `type="date"`) and small inline checks before submit (e.g. `MESSAGE_MIN = 10` in `EnquiryForm`), shown as an inline error string.
- Mappers normalise input on the way out: `.trim()` strings, and send `""` as `undefined` for optional fields (`x || undefined`).
- Server-side validation failures come back as `ApiError` with `message`/`code`, shown via `errorMessage`.

---

## 9. Logging

- There is no logging library and no telemetry SDK in the frontend.
- `console.error` / `console.warn` appear only in map code, with a bracketed tag: `console.error("[finder map]", e)`. Use `console.warn` for errors you recover from, because `console.error` raises the Next dev overlay.
- Product analytics are server-side: every search sends `sessionId` (`core/session/visitor-session.ts`, localStorage `wh.sessionId`), and the enquiry sends the last `searchId` (sessionStorage `wh.lastSearchId`) so crunch can attribute conversions.
- Background loaders that can fail without harm (filter catalog, sitemap feed) `catch` and return `null` or a fallback instead of logging.

---

## 10. Database access and models

There is no database access in this repo; all persistence is in crunch. On the frontend, the equivalent of "model conventions" is the **network/entity split**:

- **Network types** (`*Network` suffix, `features/<f>/network/`) are a 1:1 mirror of crunch's Go structs. Field names and casing match the Go `json:"…"` tags **exactly**, even when they're inconsistent: most models are camelCase, but the users model is snake_case (`clerk_id`, `created_at`, `role_updated_at`). Go `omitempty` becomes `?`. Nillable slices and pointers become `| null`. Timestamps are `string`. Request bodies are `*RequestNetwork`. Each type has a doc comment naming its endpoint or Go model (`/** crunch models.Enquiry */`, `/** POST /v1/enquiries */`).
- **Entities** (no suffix, `features/<f>/entities/`) are UI-friendly: `""` / `[]` instead of `null` where empty means nothing, `Date` instead of string, string unions instead of `string`, and a `version` for CAS. Option lists for selects (`{ value, label }[]`) live next to the types as `UPPER_SNAKE` constants.
- Money is in **minor units** on the wire (`lib/format.ts`: `minorToMajor`, `majorToMinor`, `formatMoney`). Area is canonical **sq m** and shown as sq ft (`lib/units.ts`, `formatAreaSqft`).
- Endpoint style: `/v1/<scope>/<resource>[/<action>]`, where scope is `public | admin | me | user`. The id goes in the query (`?id=`) for GET and in the body for POST, e.g. `/v1/admin/enquiries/detail?id=…`, `POST /v1/admin/enquiries/status {id,…}`.

---

## 11. Testing

- **There are no automated tests**: no unit, component or e2e test runner, and no test files.
- Quality gates are `npm run typecheck`, `npm run lint` and `npm run build`. All three must pass.
- Manual and visual checks use the Playwright-based skill in `.claude/skills/webapp-testing/` (its venv is gitignored).
- If you add tests, put them next to the code (`*.test.ts`), start with mappers and `core/api` (pure functions), and add the runner to `package.json` scripts.

---

## 12. Frontend design system

There are **two visual languages**, scoped by CSS class:

| | Public site `(site)` | Admin panel `/admin` |
|---|---|---|
| Wrapper | `<div className="dark site gl-page …">` | `ThemeProvider` (light / dark / system) inside `AdminShell` |
| Look | "Liquid glass" on WareOD navy (`#0a1220`), blue accent, always dark | Neutral shadcn, zinc-950 rail, `#2f6fde` primary |
| Fonts | Outfit (display, `font-heading`) + Plus Jakarta Sans (text) | Inter (`font-sans`) + Newsreader (`font-heading`) |
| Components | `@/components/glass` + `@/components/site` (+ `ui` primitives, re-skinned by `.site` tokens) | `@/components/ui` + `@/components/common` |

### Tokens (`src/app/globals.css`, the only global stylesheet)

- Tailwind v4 `@theme inline` maps CSS variables to utilities:
  - shadcn tokens: `background`, `foreground`, `card`, `primary`, `muted`, `border`, `ring`, `destructive`, `chart-1..5`, `sidebar-*`, and radii derived from `--radius`;
  - site palette: `site-ink`, `site-blue`, `site-teal`…;
  - glass: `glass-navy`, `glass-accent`, `glass-accent-text`, `glass-text`, `glass-text-2`, `glass-text-3`.
  Use them as `text-glass-text-3`, `bg-site-panel` and so on.
- Values are set per scope: `:root` (light), `.dark` / `html:has(.dark)` (admin dark, "asphalt night"), `.site` / `html:has(.site)` (glass), `.gl-classic` (the older `/explore` palette). The `html:has(...)` arms make portals (dialogs, popovers, toasts) pick up the scope.
- `--gl-*` tokens cover surfaces (5/8/12% white), borders, highlight, shadows, blur, radii (panel 24px, input 14px, pill), accent and motion (`--gl-ease`).
- `@layer components` classes: `.gl-page`, `.gl-surface` (+ `.gl-subtle`, `.gl-strong`, `.gl-plain` with no blur, for repeated items), `.gl-panel`, `.gl-accent`, `.gl-lift`, `.gl-focus`, `.gl-btn(-primary|-secondary|-ghost)`, `.gl-input`, `.gl-chip`, `.gl-nav(-link)`.
- Warehouse-type colour coding: `data-wt="general|bonded|ftwz"` with `.wt-badge`, `.wt-dot`, `.wt-tile` (General is blue, FTWZ green, Bonded yellow).
- Fallbacks are built in for `@supports not (backdrop-filter)` and `prefers-reduced-transparency`.
- Feature-local CSS is allowed only for heavy, self-contained UI (`features/home-search/home-search.css`, `features/explore-finder/explore-finder.css`). It is imported by the component that needs it.

### Component library

- **`components/ui`.** shadcn primitives generated with `components.json` (style `base-vega`, base color neutral, lucide icons) on **Base UI**. Import from the barrel: `import { Button, Input, Table } from "@/components/ui"`. Variants use `cva`. Elements carry `data-slot="…"`. Treat these files as vendored: change them rarely.
- **`components/common`** (barrel `@/components/common`). `PageHeader`, `SectionTitle`, `MicroLabel`, `Pager`, `EmptyState`/`ErrorState`/`LoadingRows`, `FormRow` (label + control + hint/error, required asterisk), `NativeSelect` (`options: {value,label}[]`, `placeholder` = the "any" option), `Checkbox`, `ConfirmDialog`, `JsonDiff`.
- **`components/glass`** (barrel `@/components/glass`). `GlassPanel` (`as`, `level`, `plain`), the `glassSurface()` class helper for elements that can't be a panel, `GlassButton` / `GlassButtonLink` / `glassButton()`, `GlassInput` / `GlassSelect` / `GlassTextarea`, `GlassChip`, `GlassModal`, `GlassNav`. `glassClerkAppearance` themes the Clerk widgets.
- Class merging: `cn()` from `@/lib/utils` (which re-exports the `cn` package). The shadcn files import `cn` from `"cn"` directly; app code should use `@/lib/utils`.
- Icons: `lucide-react` only. `aria-hidden` on decorative icons; size via `size-4` etc.
- Toasts: `toast` from `sonner`. `<Toaster/>` is mounted once in the root layout.

### Page and layout patterns

- **Route files are thin.** Set `metadata`, do the server-side gate (`hasSiteFeature`), maybe a server preload (`loadFilterCatalog()`), then render one feature component. Wrap it in `<Suspense fallback={<LoadingRows/>}>` when the component uses `useSearchParams`.
- **Admin pages** render inside `AdminShell`'s `max-w-7xl flex-col gap-6 px-4 py-6 md:px-8` column. Start with `<PageHeader title description actions/>`, then a filter `<form>` (inputs that apply on submit; `NativeSelect` and dates apply on change), then a table in `rounded-2xl border` with `overflow-x-auto`, then `<Pager/>`. Detail pages have a back link, then an `h1` row with a status badge, then `grid lg:grid-cols-[1fr_340px]` with `Card`s.
- **Public pages** render inside `SiteHeader`/`SiteFooter`. Content is centred at `mx-auto max-w-7xl px-6 sm:px-8 lg:px-12`, scroll-ins use `<Reveal>`, and headings use an uppercase `font-heading` eyebrow plus a tight `tracking-tighter` h1, with `text-glass-accent-text` for emphasis.
- **Metadata.** The root sets the title template `%s · WareOD`; pages export `metadata` or `generateMetadata`. Admin is `robots: noindex`. `robots.ts` disallows `/admin`, `/api`, `/account` and the auth routes.
- Security headers live in `next.config.ts`: `nosniff`, `Referrer-Policy`, and `X-Frame-Options: DENY` on `/admin`. `poweredByHeader: false`.

### State handling

- **No global store** (no Redux, Zustand or React Query). State is local `useState`, plus three hooks in `core/hooks`:
  - `useLoad(load, deps)` returns `{status: "loading"|"ready"|"error", data, error, reload}`. It drops stale answers and **keeps previous data while reloading**, so tables don't flash. Render order: error-without-data, then loading-without-data, then empty, then data.
  - `useAction(fn, {success, onError})` returns `{run, pending}`. It toasts errors via `errorMessage` and an optional success message.
  - `useUrlState(keys)` returns `[values, set, page]`. **List filters and pagination live in the URL** (`router.replace`, no scroll). Empty values are removed, and any change other than `page` resets the page.
- **Context** is used only for request-scoped identity: `AccessProvider`/`useAccess()` (admin) and `SiteAccessProvider`/`useSiteFeature()` (site), both seeded by the server layouts.
- **Server data in server components** comes through `serverApi()` with React `cache()` for per-request dedupe (`getSiteAccess`, the listing lookup, the cluster overview).
- After a mutation, use the entity the server returned (`setEnquiry(await api.setStatus(…))`) or `reload()`. Don't patch local copies by hand.
- Effects that fetch guard against unmounts with a `let live = true` flag or an `AbortController` (`signal` passed through the api function).
- **Browser storage** is used only in `core/session/visitor-session.ts`, always in `try/catch` (storage may be blocked).

---

## 13. Code style conventions observed

- No semicolons, double quotes, 2-space indent, trailing commas, long lines (~130–150 chars) are accepted. There's no Prettier config, so match the surrounding file.
- `export function` for components and helpers (named exports, no default exports) **except** Next route files (`export default function XPage`).
- `"use client"` only on components that need it; server components by default. Server-only modules start with `import "server-only"`.
- Imports are ordered roughly: react/next, third-party, `@/components/*`, `@/core/*`, `@/features/*`, `@/lib/*`, then relative (`../api`, `./x`). Use `import type` / inline `type` for types.
- Comments: a JSDoc block on every exported API function, transport, hook and non-obvious component, explaining **why** and naming the endpoint. Product decisions are cited as `D-###` (e.g. `D-105`). Field-level `/** */` comments go on non-obvious entity or network fields.
- Copy: sentence case, friendly, specific ("Someone else just changed this enquiry — reloaded."). Use the em dash `—` for missing values in tables and `&apos;` in JSX text.
- **Experimental features** are isolated in their own feature folder behind a `NEXT_PUBLIC_ENABLE_*` flag. Every line they touch outside that folder is tagged `// FLAG-NAME (remove to uninstall)` (see `EXPLORE-FILTERS`, `FINDER`) so they can be removed cleanly.
- Commit messages are short and lowercase (`home ai search bar`); no convention is enforced.

---

## 14. Known inconsistencies (don't copy these)

- Two finder features exist: `finder` (`/find`, behind `NEXT_PUBLIC_ENABLE_FINDER`) and `explore-finder` (inside `/explore`, behind `NEXT_PUBLIC_ENABLE_EXPLORE_FILTERS`). They have overlapping names (`toCities` in both).
- `site-nav.tsx` reads `process.env.NEXT_PUBLIC_ENABLE_FINDER` inline instead of importing `finderEnabled`.
- `env.siteName` is a leftover; the brand shown to visitors is `BRAND` in `core/config/brand.ts`.
- shadcn files import `cn` from `"cn"`, while the rest of the app uses `@/lib/utils`.
- `useAction` exists but most components still hand-roll `busy` + `try/catch/toast`. Prefer `useAction` for new simple mutations. Hand-roll only when you need code-specific branching (e.g. `version_conflict` → reload).

---

## 15. Checklist: adding a new module

A new feature `foo` that talks to crunch:

1. **Folder:** `src/features/foo/{network,entities,mappers,api,components,lib?}/` + `index.ts`, kebab-case files with the layer suffix (`foo.network.ts`, `foo.entity.ts`, `foo.mapper.ts`, `foo.api.ts`).
2. **Network types:** `FooNetwork`, `FooRequestNetwork`, matching crunch's Go JSON tags exactly (casing, `omitempty` → `?`, nil → `| null`, time → `string`). Doc-comment each with its Go model or endpoint.
3. **Entity:** a UI-friendly shape (no avoidable nulls, `Date`s, string unions, `version` if it's editable). Option lists as `UPPER_SNAKE: {value,label}[]`.
4. **Mappers:** `toFoo(n): Foo` and `fromFooDraft(d): FooRequestNetwork` (trim strings, `"" → undefined`). Use `parseDate` for timestamps and `mapPage` for lists.
5. **API:** `export function fooApi(client: HttpClient) { return { async list…, async save… } }`. GET for reads and POST for writes, paths `/v1/<scope>/foo[/action]`. Pass `expectedUpdatedAt: e.version` on edits. Use `send()` only when you need to branch on status, and `fetchRaw()` for non-JSON. Add a JSDoc line naming the endpoint and who may call it.
6. **Proxy:** if the endpoint is under a new top-level prefix, add it to `ALLOWED_PREFIXES` in `core/api/proxy.ts`.
7. **Transport:** client components use `const api = fooApi(browserApi)` at module scope. Server code uses `fooApi(serverApi())`, or `publicServerApi(n)` for anonymous cached data. Server-only loaders go in `lib/server-*.ts` with `import "server-only"`.
8. **Components:** never `fetch` and never import `network/`. Load with `useLoad` and render the four states with `ErrorState` / `LoadingRows` / `EmptyState` / data. Keep filters and page in `useUrlState`. Mutate with `useAction` or a `try/catch` with `toast.error(errorMessage(err))`, and branch on `err.code`.
9. **UI kit:** admin uses `@/components/ui` + `@/components/common` (`PageHeader`, `FormRow`, `NativeSelect`, `Pager`, `Table`). Public uses `@/components/glass` + the `.gl-*` and `glass-*` tokens. Never hardcode colours that a token already covers. Use `cn()` from `@/lib/utils` and lucide icons.
10. **Gating:**
    - Admin: `useAccess().can.<perm>` for buttons, and `visible` in `ADMIN_NAV` for nav items.
    - Site: `hasSiteFeature()` in the route plus `<FeatureNotIncluded/>`, and `useSiteFeature()` in client code.
    - All display-only; crunch enforces.
11. **Route:** a thin `page.tsx` under `(admin)/admin/foo/` or `(site)/foo/`. Set `metadata`, await `params`/`searchParams`, and wrap in `Suspense` if the component reads search params. No data logic in `app/`.
12. **Exports:** `index.ts` exports the API factory, entities, and only the components other code uses.
13. **Env:** public config goes into `core/config/env.ts` (typed, defaulted, documented). Add it to `.env.example`. Experimental features use a `NEXT_PUBLIC_ENABLE_*` flag in `lib/flag.ts`, with outside touch points tagged `// FOO (remove to uninstall)`.
14. **Style:** no semicolons, double quotes, named exports, JSDoc on exported functions explaining why, `D-###` for product decisions, friendly sentence-case copy.
15. **Before pushing:** `npm run typecheck && npm run lint && npm run build`.
