# AgentGuard

**AgentGuard** is a full SaaS MVP — a real-time safety, monitoring, and control layer for AI-powered apps built by vibe coders on Replit. Built for the Replit Buildathon (May 2, 2025, 24-hour sprint).

**Canonical repo:** https://github.com/stPatrick20205/Agent-Guard
**Live app:** https://agent-guard-gatiscinovskis.replit.app

## Architecture

### Monorepo structure (pnpm workspaces)

| Package | Path | Purpose |
|---------|------|---------|
| `@workspace/api-server` | `artifacts/api-server/` | Express 5 REST API backend |
| `@workspace/agentguard` | `artifacts/agentguard/` | React + Vite frontend (landing page + dashboard) |
| `@workspace/mockup-sandbox` | `artifacts/mockup-sandbox/` | Design mockup canvas (Vite) |
| `@workspace/mobile` | `artifacts/mobile/` | Expo / React Native companion app |
| `@workspace/api-spec` | `lib/api-spec/` | OpenAPI 3.1 spec + Orval codegen |
| `@workspace/api-client-react` | `lib/api-client-react/` | Generated React Query hooks |
| `@workspace/api-zod` | `lib/api-zod/` | Generated Zod validation schemas |
| `@workspace/db` | `lib/db/` | Drizzle ORM + PostgreSQL schema |

### Tech stack

- **Backend:** Express 5, Drizzle ORM, PostgreSQL, express-session (connect-pg-simple), bcryptjs, nanoid
- **Frontend:** React 18, Vite, TailwindCSS v4, shadcn/ui, TanStack Query v5, wouter, framer-motion
- **API contract:** OpenAPI 3.1 → Orval → React Query hooks + Zod schemas
- **Auth:** Session-based (express-session + connect-pg-simple). Two flows: (1) email + bcrypt password (`/api/auth/signup`, `/api/auth/login`); (2) Sign in with Replit OIDC via `openid-client` v6 with PKCE (`/api/auth/replit/login`, `/api/auth/replit/callback`). OIDC requires `email_verified=true` and links/creates the local user by email. `INITIAL_ADMIN_EMAIL` env (comma-separated) auto-promotes matching emails to admin. Zero-friction onboarding: signup returns plaintext API key in the response; OIDC callback sets a 60s `ag_new_apikey` cookie. The dashboard `OnboardingQuickstart` card reads either source and shows ready-to-paste Node/Python/curl snippets.
- **Bearer token auth (mobile):** signup/login also return a stateless HMAC-signed token (`userId.workspaceId.expiresAt.sig`, 30-day TTL) via `lib/authToken.ts`. `requireAuth` accepts either a session cookie or `Authorization: Bearer …`. `SESSION_SECRET` is required in production (server refuses to boot without it).
- **Mobile companion (`artifacts/mobile`):** Expo SDK 54 + expo-router. Mirrors web dashboards (Dashboard / Logs / Settings + log detail with AI explain). Uses the same generated `@workspace/api-client-react` hooks; `setBaseUrl` points at the dev domain and `setAuthTokenGetter` injects the bearer token from AsyncStorage. AuthGate blocks rendering until token hydration completes; on startup the token is validated via `/auth/me`, and a global TanStack Query 401 handler clears the session.
- **Mobile notifications (`artifacts/mobile/lib/notifications.tsx`):** Singleton `NotificationsProvider` (mounted in `_layout.tsx` between AuthProvider and the navigation tree) polls `/logs?decision=block` every 15s, persists `lastSeenBlockedLogId` in AsyncStorage, and uses `expo-notifications` to schedule local push alerts on iOS/Android the moment a new blocked log appears (skipped on the first poll to avoid alert-storm on launch, and on web). Bell icon in the dashboard header (`components/NotificationBell.tsx`) shows the unread count; tapping navigates to `/notifications` which lists each blocked event with reason, AI suggested fix preview, and tap-through to the existing `/log/[id]` detail screen. The provider exposes a single shared `useBlockedNotifications()` context — never instantiate multiple, or notifications will double-fire.

### Database tables

| Table | Purpose |
|-------|---------|
| `users` | User accounts (email + bcrypt hash) |
| `workspaces` | One workspace per user (carries legacy single `appName`) |
| `apps` | Auto-discovered apps per workspace. Upserted by `lib/apps.ts:upsertApp()` on every firewall request (incl. rate-limit branch). Unique `(workspace_id, name)`. Tracks `totalActions`, `blockedActions`, `firstSeenAt`, `lastSeenAt`, `status`. Powers the `/apps` dashboard and per-app certificates. |
| `api_keys` | Hashed API keys (bcrypt), one per workspace |
| `rules` | Security rule toggles per workspace |
| `action_logs` | Firewall decision logs |
| `certificates` | Per-app verification certificates. Nullable `app_id` for legacy/workspace-level certs. Two **partial unique indexes** to enforce uniqueness across both forms: `(workspace_id, app_id) WHERE app_id IS NOT NULL` (per-app) AND `(workspace_id) WHERE app_id IS NULL` (legacy/workspace-level — guards against multiple-NULLs race). `ensureCertificate()` takes `{appId, appName}`. `/certificates/me` returns the most-recently-issued cert for the workspace (deterministic via `desc(issuedAt)`). |
| `rate_limit_buckets` | Rate limit tracking |
| `session` | express-session store (auto-created) |

### API endpoints

All endpoints under `/api`:
- `POST /auth/signup` — create account (creates workspace, default rules, initial API key)
- `POST /auth/login` — log in (cookie session)
- `POST /auth/logout` — destroy session
- `GET /auth/me` — get current user + workspace
- `GET /api-keys` — get current API key (masked)
- `POST /api-keys/regenerate` — regenerate API key (returns full key once)
- `POST /firewall/execute` — **main firewall endpoint** (public, uses API key in body)
- `GET /logs` — paginated action logs with filters
- `GET /rules` / `PUT /rules` — get/update security rules
- `GET /stats` — dashboard statistics
- `GET /certificates/me` — get workspace certificate (auto-issued after 1st action; deterministic = most-recent)
- `GET /certificates/public/:uid` — public certificate lookup
- `GET /stats/public` — **public/unauthenticated** anonymised aggregate stats for the marketing site (totalActions, totalBlocked, workspaces, recentEvents[]). Never returns workspaceId/agentId/appUserId/payloads. 30s in-process cache. Consumed by the landing-page `ThreatTicker` (replaces the previously-hardcoded ticker events).
- `GET /apps` — list auto-discovered apps (totals/blocked/firstSeen/lastSeen + per-app cert)
- `GET /apps/:id` — single app detail
- `GET /logs/stream` — **SSE live feed** (events: `hello`, `log`, `ping` every 25s). Backed by in-process `lib/eventBus.ts` (per-workspace channel). Wired by `firewall.ts:publishLog()` at all 3 log-insertion sites. Frontend hook `hooks/useLogStream.ts` mounts on `/dashboard` and merges new logs into the react-query `/api/stats` cache for true real-time updates (replaces 15s polling reliance).
- `GET /settings` / `PUT /settings` — workspace settings

### Firewall engine

`artifacts/api-server/src/lib/firewall.ts` — deterministic rule engine:
- Prompt injection detection (pattern matching)
- Sensitive data exfiltration detection
- Bulk action detection
- Email safety (suspicious domains, mass recipients)
- Database operation safety
- Cross-user access detection

### Design identity

- **Color palette:** Near-black base (`240 20% 5%`) + Replit orange (`28 91% 54%`) + electric blue-violet (`257 55% 57%`) — warm/cold tension
- **Font:** Inter (UI body), Space Grotesk (headings/display), JetBrains Mono (code/logs)
- **Radius:** 0.625rem
- **Mode:** Dark by default (global)
- **Badge tokens:** `badge-allow` (emerald), `badge-block` (red + glow), `badge-review` (amber), `badge-risk` (violet)
- **Button styles:** `btn-gradient` (orange→violet gradient, primary action), ghost with border (secondary)
- **Card style:** Ultra-subtle inner glow borders, `card-glow-*` utilities
- **Sidebar:** Very dark (`240 25% 4%`), logo prominent, active nav items with left-border orange accent, pulsing "Monitoring Active" indicator

## Frontend pages

| Route | Purpose |
|-------|---------|
| `/` | Public landing page — marketing |
| `/signup` | Create account |
| `/login` | Log in |
| `/dashboard` | Stats, recent activity, firewall demo |
| `/logs` | Paginated action logs |
| `/rules` | Security rule toggles |
| `/api-keys` | API key management |
| `/sdk` | SDK setup guide |
| `/apps` | Auto-discovered apps (cards: status, totals/blocked/blockRate, first-seen, last-seen, per-app cert link) |
| `/certificates` | Verification certificate |
| `/settings` | Workspace settings |

## Customer SDKs

### Node.js / TypeScript — `@agentguardorg/node` (npm scope `@agentguard` was already taken; org renamed `agentguardorg`)

Location: `sdks/node/`

```typescript
import { AgentGuard } from "@agentguardorg/node";
const guard = new AgentGuard({ apiKey: "ag_live_..." });
const result = await guard.check({ action: "send_email", payload: { to: "user@example.com" } });
if (result.decision === "block") throw new Error(result.reason);
```

- Zero dependencies (native `fetch`, Node 18+)
- Typed errors: `AgentGuardAuthError`, `AgentGuardNetworkError`, `AgentGuardServerError`
- 5s timeout, one retry on network error
- `baseUrl` from constructor → `AGENTGUARD_BASE_URL` env var → production default
- Build: `pnpm --filter @agentguardorg/node run build` (tsup → ESM + CJS + `.d.ts`)
- Test: `pnpm --filter @agentguardorg/node run test` (vitest + msw, 12 tests)
- Publish: see `sdks/PUBLISHING.md` (manual: `npm publish --access public`; CI: tag `node-sdk-vX.Y.Z` triggers `.github/workflows/publish-node-sdk.yml`)

### Python — `aguard` on PyPI (`agentguard-py` and `agentguard` were both taken / blocked by PyPI's similarity check; import path stays `from agentguard import AgentGuard`)

Location: `sdks/python/`

```python
from agentguard import AgentGuard
guard = AgentGuard(api_key="ag_live_...")
result = guard.check(action="send_email", payload={"to": "user@example.com"})
if result.decision == "block":
    raise Exception(result.reason)
```

- Depends on `httpx` (sync interface)
- Typed errors: `AgentGuardAuthError`, `AgentGuardNetworkError`, `AgentGuardServerError`
- 5s timeout, one retry on network error
- `base_url` from constructor → `AGENTGUARD_BASE_URL` env var → production default
- Install for dev: `pip install -e sdks/python`
- Test: `cd sdks/python && python -m pytest tests/ -v` (pytest + pytest-httpserver, 13 tests)
- Publish: see `sdks/PUBLISHING.md` (manual: `python -m build && twine upload dist/*`; CI: tag `py-sdk-vX.Y.Z` triggers `.github/workflows/publish-python-sdk.yml`)

### Runnable examples

- `examples/node-express/` — Express server gating a "send email" route
- `examples/python-flask/` — Flask server gating a "send email" route

Each example has a `README.md` with setup and test `curl` commands.

## Running locally

All workflows auto-start. Three servers:
- API server: `pnpm --filter @workspace/api-server run dev`
- Frontend: `pnpm --filter @workspace/agentguard run dev`
- Mockup sandbox: `pnpm --filter @workspace/mockup-sandbox run dev`

After schema changes: `pnpm --filter @workspace/db run push`
After OpenAPI changes: `pnpm --filter @workspace/api-spec run codegen`

## Environment variables

- `DATABASE_URL` — PostgreSQL connection string
- `SESSION_SECRET` — Express session secret (defaults to dev value)
- `PORT` — Port for each service (auto-assigned)
- `BASE_PATH` — URL prefix for each service (auto-assigned)
- `GMAIL_USER` — Gmail address used to send outbound email alerts (e.g. `you@gmail.com`). Required for real email delivery.
- `GMAIL_APP_PASSWORD` — Google App Password (16 chars, generated at https://myaccount.google.com/apppasswords with 2FA enabled). Required for real email delivery.
- `GMAIL_FROM_NAME` — optional display name for the From header (defaults to `AgentGuard Alerts`)
- OpenAI access provided via the Replit OpenAI integration (no key needed in env)

## AI + alert features (task #4)

- AI endpoints under `/api/ai/*` use OpenAI `gpt-5.4` via `setupReplitAIIntegrations({providerSlug:"openai"})`. Note: the model only accepts `max_completion_tokens` (not `max_tokens`).
- `POST /api/ai/logs/:id/explain` generates and caches `aiRiskExplanation` + `aiSuggestedFix` on the log row.
- `POST /api/ai/ask` answers free-form questions about recent logs.
- `GET /api/ai/summary` produces a 24h dashboard briefing.
- Public certificate verification: `GET /api/certificates/public/:uid` and frontend route `/verify/:uid` (outside `AuthenticatedRoutes`).
- Email alerts sent from `firewall.ts` when a workspace's `emailAlertsEnabled` flag is true and an action is blocked/review. Delivery uses Gmail SMTP via nodemailer (`artifacts/api-server/src/lib/email.ts`), authenticated with `GMAIL_USER` + `GMAIL_APP_PASSWORD`. The current verified sender is `gatis.cinovskis@gmail.com` (the configured `GMAIL_USER`); change `GMAIL_USER` to use a different sender. Failures are logged and never block the firewall response.

## Session table

`connect-pg-simple` stores sessions in the `session` table, defined in `lib/db/src/schema/sessions.ts` and created by `pnpm --filter @workspace/db run push`. `createTableIfMissing` is disabled — the schema is the source of truth.
