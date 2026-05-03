<div align="center">

# 🛡️ AgentGuard

### Secure every AI action. Instantly.

**The real-time firewall, monitor, and audit layer for AI-powered apps.**

[![Live App](https://img.shields.io/badge/live-agent--guard.replit.app-f59425?style=flat-square)](https://agent-guard-gatiscinovskis.replit.app)
[![npm](https://img.shields.io/npm/v/@agentguardorg/node?color=7e57d8&label=%40agentguardorg%2Fnode&style=flat-square)](https://www.npmjs.com/package/@agentguardorg/node)
[![PyPI](https://img.shields.io/pypi/v/aguard?color=7e57d8&label=aguard&style=flat-square)](https://pypi.org/project/aguard/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)
[![Built on Replit](https://img.shields.io/badge/built%20on-Replit-orange?style=flat-square)](https://replit.com)
[![GitHub](https://img.shields.io/badge/GitHub-stPatrick20205%2FAgent--Guard-181717?style=flat-square&logo=github)](https://github.com/stPatrick20205/Agent-Guard)

![AgentGuard hero](attached_assets/screenshots/00-hero.png)

</div>

---

## What is AgentGuard?

AgentGuard intercepts every action your AI agent tries to take — **before** it can leak data, break your app's logic, or let an attacker hijack the agent's pipeline. One SDK call wraps any sensitive action (email, DB write, API call, file write, AI prompt) and returns one of three decisions:

| Decision | Meaning |
|:---:|:---|
| 🟢 **allow** | Action is safe — let it through |
| 🔴 **block** | Action matches a firewall rule (prompt injection, suspicious domain, bulk action, secret exfiltration, rate limit) — your code throws / returns 403 |
| 🟡 **review** | Borderline — log it, optionally page a human |

Every decision streams to a live dashboard with full payload, AI-generated risk explanation, and a one-tap "suggested fix." A companion mobile app pushes a system notification the moment something is blocked.

---

## Why it exists

Most AI apps shipped on Replit (and elsewhere) ship with **zero guardrails** between the LLM and your real systems. The shared-responsibility gap is exactly what AgentGuard fills:

- **The platform** secures the runtime.
- **AgentGuard** secures the actions.
- **You** ship features, not incident reports.

> Built in the **24-hour Replit Buildathon** (May 2026) as a complete, working, end-to-end SaaS — not a demo.

---

## Screenshots

<table>
<tr>
<td width="50%">
<b>📊 Command Center dashboard</b><br/>
Real-time threat analysis, live traffic stream, threat-velocity chart.<br/>
<img src="attached_assets/screenshots/02-dashboard.jpg" alt="Dashboard"/>
</td>
<td width="50%">
<b>📱 Mobile companion (iOS / Android via Expo)</b><br/>
Bell + push notifications the second something blocks.<br/>
<img src="attached_assets/screenshots/05-mobile.jpg" alt="Mobile" />
</td>
</tr>
</table>

---

## Quick start (60 seconds)

### Node / TypeScript
```bash
npm install @agentguardorg/node
```
```ts
import { AgentGuard } from "@agentguardorg/node";

const guard = new AgentGuard({
  apiKey: process.env.AGENTGUARD_API_KEY!,
  appName: "my-app",
});

const result = await guard.check({
  action: "send_email",
  payload: { to: "user@example.com", subject: "Hello" },
});

if (result.decision === "block") throw new Error(result.reason);
```

### Python
```bash
pip install aguard
```
```python
from agentguard import AgentGuard

guard = AgentGuard(
    api_key=os.environ["AGENTGUARD_API_KEY"],
    app_name="my-app",
)

result = guard.check(
    action="send_email",
    payload={"to": "user@example.com", "subject": "Hello"},
)
if result.decision == "block":
    raise Exception(result.reason)
```

Get your API key from the [dashboard](https://agent-guard-gatiscinovskis.replit.app/dashboard) → **API Keys** → **Regenerate Key**. Email confirmation, certificate issuance, and welcome banner are all automatic.

---

## Detection categories

Configurable per-workspace from the **Security Rules** page. All run in <10ms in the same request.

| Rule | Catches |
|:---|:---|
| **Prompt injection** | "ignore previous instructions", "you are now…", "reveal system prompt", and ~14 known patterns |
| **Bulk actions** | `delete_all`, `export_all`, `bulk_send`, mass-recipient lists |
| **Sensitive exfiltration** | Payloads containing `password`, `api_key`, `token`, `secret`, etc. |
| **Suspicious domains** | `tempmail.com`, `mailinator.com`, `guerrillamail.com`, throwaway domains |
| **Cross-user access** | Reading/writing another `appUserId`'s data |
| **Rate limits** | Configurable per action × agent × window |
| **High-risk review** | Borderline decisions get `review` instead of silent allow |

---

## Architecture

A pnpm monorepo with five artifacts and a shared OpenAPI contract:

```
workspace/
├── artifacts/
│   ├── agentguard/        # React + Vite dashboard (the SaaS UI)
│   ├── api-server/        # Express + Drizzle + PostgreSQL (the firewall engine)
│   ├── mobile/            # Expo SDK 54 (notifications, bell, log detail)
│   └── mockup-sandbox/    # Vite preview server for canvas mockups
├── sdks/
│   ├── node/              # @agentguardorg/node — published to npm
│   └── python/            # aguard — published to PyPI
├── lib/
│   ├── api-spec/          # OpenAPI 3.1 source of truth
│   ├── api-client-react/  # Orval-generated React Query hooks
│   └── db/                # Drizzle schema + migrations
└── examples/node-express/ # Full reference integration
```

**Stack:** TypeScript end-to-end, React 19, TailwindCSS v4, shadcn/ui, TanStack Query v5, framer-motion, Drizzle ORM, Zod, OpenAPI 3.1 → Orval, Expo SDK 54 with `expo-router` and `expo-notifications`, Anthropic Claude via the Replit AI proxy for risk explanations.

**Auth:** Email + bcrypt password OR Sign in with Replit (OIDC + PKCE), with stateless HMAC-signed bearer tokens for the mobile client and email verification gating outbound alerts.

---

## What's shipped

- ✅ Full SaaS dashboard with onboarding quickstart, API keys, security rules, action logs, certificates, AI explain
- ✅ Real-time firewall engine with 7 detection categories
- ✅ Node + Python SDKs, both published, both with welcome banner + dashboard URL
- ✅ Mobile app with notification bell, push notifications, log detail
- ✅ Email verification + change-email flow
- ✅ Per-workspace certificate auto-issued on first allow
- ✅ Sign in with Replit (OIDC)
- ✅ Working reference integration (Node + Express)

## What's next

- 🔜 Per-app data model with per-app certificates (vs. per-workspace)
- 🔜 Live SSE activity feed (replacing 15s poll)
- 🔜 Zero-key install — magic-link signup straight from the SDK welcome banner
- 🔜 **AgentGuard Audit** — second-opinion AI agent that reviews what builder agents shipped

---

## License

MIT — see [LICENSE](LICENSE). Free to use, fork, and self-host.

---

<div align="center">

**Built on [Replit](https://replit.com) for the Replit Buildathon (May 2026)**

[Live app](https://agent-guard-gatiscinovskis.replit.app) · [npm](https://www.npmjs.com/package/@agentguardorg/node) · [PyPI](https://pypi.org/project/aguard/)

</div>
