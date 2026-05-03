# aguard

Official Python SDK for [AgentGuard](https://agentguard.dev) — the AI action firewall that keeps your agents safe.

> The PyPI distribution is `aguard` (the names `agentguard` and `agentguard-py`
> were already taken). The import path is still `agentguard`.

## Install

```bash
pip install aguard
```

**Requirements:** Python 3.8 or later.

## Quick Start

```python
from agentguard import AgentGuard

guard = AgentGuard(api_key="ag_live_YOUR_KEY_HERE")
```

Then, before your agent executes any action:

```python
result = guard.check(
    action="send_email",
    payload={"to": "user@example.com", "body": "Hello!"},
)

if result.decision == "block":
    raise Exception(f"Action blocked: {result.reason}")

# proceed with the action
```

## Constructor Options

```python
AgentGuard(
    api_key: str,          # required — from your AgentGuard dashboard
    base_url: str = None,  # default: https://agentguard.dev/api
                           # also read from AGENTGUARD_BASE_URL env var
    timeout: float = 5.0,  # request timeout in seconds
    app_name: str = None,  # identifies your app in the welcome banner & dashboard_url
    quiet: bool = False,   # suppress the one-time welcome banner
                           # also read from AGENTGUARD_QUIET=1 env var
)
```

## Welcome Banner & `dashboard_url`

The first time your process constructs an `AgentGuard` client, the SDK logs a
single line via the standard `logging` module (logger name `agentguard`, level
`INFO`) so you know it's wired up:

```
AgentGuard active for "my-app" — view live activity at https://agentguard.dev/dashboard?app=my-app
```

The banner only fires **once per process** — subsequent `AgentGuard(...)`
constructions stay silent. Suppress it entirely in production logs by passing
`quiet=True` or setting `AGENTGUARD_QUIET=1`.

The same URL is exposed as a read-only property so your app can render its own
in-app pointer (e.g. a popup linking the developer or end user to the live
AgentGuard activity feed):

```python
guard = AgentGuard(api_key="...", app_name="my-app")
print(guard.dashboard_url)
# → https://agentguard.dev/dashboard?app=my-app
```

`AsyncAgentGuard` accepts the same `app_name` and `quiet` options and exposes
the same `dashboard_url` property. Both clients share a single
process-wide "greeted" flag, so a process that constructs both will still
only log the banner once:

```python
from agentguard import AsyncAgentGuard

guard = AsyncAgentGuard(api_key="...", app_name="my-app")
print(guard.dashboard_url)
```

The `base_url` is resolved in this order:
1. `base_url` argument passed to the constructor
2. `AGENTGUARD_BASE_URL` environment variable
3. `https://agentguard.dev/api` (production default)

## `guard.check()` Reference

```python
result = guard.check(
    action: str,                        # required — name of the action
    payload: dict,                      # required — data the agent is acting on
    agent_id: str | None = None,        # which agent is acting (improves logging)
    app_user_id: str | None = None,     # end user ID (enables cross-user detection)
    app_name: str | None = None,        # identifies your app in the dashboard
    risk_context: dict | None = None,   # extra metadata for risk scoring
)
```

### Return value — `CheckResult`

```python
@dataclass
class CheckResult:
    decision: Literal["allow", "block", "review"]
    risk_level: Literal["low", "medium", "high", "critical"]
    reason: str
    log_id: int | None
    prompt_injection_detected: bool
```

## Handling Each Decision

```python
result = guard.check(action=action, payload=payload)

if result.decision == "allow":
    # Safe to proceed. Execute the action.
    execute_action(action, payload)

elif result.decision == "review":
    # High-risk but not definitively malicious.
    # Queue for human review or notify your security team.
    queue_for_review(action, payload, result.reason)

elif result.decision == "block":
    # Policy violation or detected threat. Do NOT proceed.
    raise Exception(f"Blocked ({result.risk_level}): {result.reason}")
```

## Error Handling

```python
from agentguard import (
    AgentGuard,
    AgentGuardAuthError,
    AgentGuardNetworkError,
    AgentGuardServerError,
)

try:
    result = guard.check(action=action, payload=payload)
except AgentGuardAuthError as e:
    # Invalid or expired API key — check your dashboard
    print(f"Auth error: {e}")
except AgentGuardNetworkError as e:
    # Connectivity issue — the SDK already retried once
    # Fall back gracefully (allow or queue for later)
    print(f"Network error: {e}")
except AgentGuardServerError as e:
    # Unexpected server error (5xx)
    print(f"Server error {e.status_code}: {e}")
```

The SDK automatically retries once on network errors. Auth errors and server errors are never retried.

## Example — Flask Route

```python
from flask import Flask, request, jsonify
from agentguard import AgentGuard
import os

guard = AgentGuard(api_key=os.environ["AGENTGUARD_KEY"])
app = Flask(__name__)

@app.post("/agent/send-email")
def send_email():
    data = request.get_json()
    result = guard.check(
        action="send_email",
        payload={"to": data["to"], "body": data["body"]},
        app_user_id=data.get("userId"),
        agent_id=data.get("agentId"),
    )

    if result.decision == "block":
        return jsonify({"error": result.reason}), 403

    # send the email...
    return jsonify({"ok": True})
```

## Publishing to PyPI

When you're ready to publish:

```bash
cd sdks/python
pip install build twine
python -m build
twine upload dist/*
```

Make sure your `pyproject.toml` has the correct `name`, `version`, and `license` fields before publishing.

## Links

- [Dashboard](https://agentguard.dev/dashboard) — manage API keys and view logs
- [API Reference](https://agentguard.dev/docs) — raw HTTP API docs
- [GitHub](https://github.com/agentguard) — source code and issues
