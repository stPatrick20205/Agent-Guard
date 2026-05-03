import os
from typing import Any, Optional

import httpx

from .client import _derive_dashboard_url, _maybe_emit_banner
from .errors import AgentGuardAuthError, AgentGuardNetworkError, AgentGuardServerError
from .types import CheckResult

_DEFAULT_BASE_URL = "https://agent-guard-gatiscinovskis.replit.app/api"
_DEFAULT_TIMEOUT = 5.0
_MAX_RETRIES = 1


class AsyncAgentGuard:
    """Asynchronous AgentGuard client for high-throughput applications.

    Built on top of ``httpx.AsyncClient`` so it integrates cleanly with
    FastAPI, asyncio, anyio, and other async frameworks.

    Args:
        api_key: Your AgentGuard API key (from the dashboard).
        base_url: Override the API base URL. Falls back to the
                  ``AGENTGUARD_BASE_URL`` environment variable, then the
                  production default.
        timeout: Request timeout in seconds (default: 5).
        app_name: Identifies your app in the welcome banner & ``dashboard_url``.
        quiet: Suppress the one-time welcome banner. Also read from the
               ``AGENTGUARD_QUIET=1`` environment variable.

    Example:
        >>> import asyncio
        >>> from agentguard import AsyncAgentGuard
        >>>
        >>> async def main():
        ...     async with AsyncAgentGuard(api_key="ag_live_...") as guard:
        ...         result = await guard.check(
        ...             action="send_email",
        ...             payload={"to": "user@example.com"},
        ...         )
        ...         print(result.decision)
        >>>
        >>> asyncio.run(main())
    """

    def __init__(
        self,
        api_key: str,
        *,
        base_url: Optional[str] = None,
        timeout: float = _DEFAULT_TIMEOUT,
        app_name: Optional[str] = None,
        quiet: bool = False,
    ) -> None:
        if not api_key:
            raise AgentGuardAuthError("api_key is required")
        self._api_key = api_key
        self._base_url = (
            base_url or os.environ.get("AGENTGUARD_BASE_URL") or _DEFAULT_BASE_URL
        ).rstrip("/")
        self._timeout = timeout
        self._app_name = app_name
        self._dashboard_url = _derive_dashboard_url(self._base_url, app_name)
        self._client: Optional[httpx.AsyncClient] = None
        _maybe_emit_banner(self._dashboard_url, app_name, quiet)

    @property
    def dashboard_url(self) -> str:
        """Public URL to the AgentGuard dashboard for this app.

        Apps can use this to render their own in-app pointer (e.g. a popup or
        link) so the developer or end user can jump straight to the live
        AgentGuard activity feed.
        """
        return self._dashboard_url

    async def __aenter__(self) -> "AsyncAgentGuard":
        self._ensure_client()
        return self

    async def __aexit__(self, exc_type, exc, tb) -> None:
        await self.aclose()

    async def aclose(self) -> None:
        """Close the underlying HTTP client and release its connections."""
        if self._client is not None:
            await self._client.aclose()
            self._client = None

    def _ensure_client(self) -> httpx.AsyncClient:
        if self._client is None:
            self._client = httpx.AsyncClient(timeout=self._timeout)
        return self._client

    async def check(
        self,
        *,
        action: str,
        payload: dict[str, Any],
        agent_id: Optional[str] = None,
        app_user_id: Optional[str] = None,
        app_name: Optional[str] = None,
        risk_context: Optional[dict[str, Any]] = None,
    ) -> CheckResult:
        """Check whether an agent action is allowed.

        Args:
            action: Name of the action (e.g. ``"send_email"``).
            payload: Data the agent is acting on.
            agent_id: Which agent is acting (improves log quality).
            app_user_id: End-user ID — enables cross-user access detection.
            app_name: Identifies your app in the AgentGuard dashboard.
            risk_context: Extra metadata passed to the risk scorer.

        Returns:
            :class:`CheckResult` with ``decision``, ``risk_level``, ``reason``,
            ``log_id``, and ``prompt_injection_detected``.

        Raises:
            AgentGuardAuthError: API key is invalid or missing.
            AgentGuardNetworkError: Connectivity or timeout problem (already retried once).
            AgentGuardServerError: Unexpected server-side error (5xx).
        """
        body: dict[str, Any] = {
            "apiKey": self._api_key,
            "action": action,
            "payload": payload,
        }
        if agent_id is not None:
            body["agentId"] = agent_id
        if app_user_id is not None:
            body["appUserId"] = app_user_id
        if app_name is not None:
            body["appName"] = app_name
        if risk_context is not None:
            body["riskContext"] = risk_context

        return await self._request_with_retry(body, _MAX_RETRIES)

    async def _request_with_retry(
        self, body: dict[str, Any], retries_left: int
    ) -> CheckResult:
        try:
            return await self._request(body)
        except AgentGuardNetworkError:
            if retries_left > 0:
                return await self._request_with_retry(body, retries_left - 1)
            raise

    async def _request(self, body: dict[str, Any]) -> CheckResult:
        url = f"{self._base_url}/firewall/execute"
        client = self._ensure_client()
        try:
            response = await client.post(
                url,
                json=body,
                headers={"Accept": "application/json"},
            )
        except httpx.TimeoutException as exc:
            raise AgentGuardNetworkError(
                f"Request timed out after {self._timeout}s", exc
            ) from exc
        except httpx.RequestError as exc:
            raise AgentGuardNetworkError(f"Network error: {exc}", exc) from exc

        if response.status_code == 401:
            raise AgentGuardAuthError()

        if not response.is_success:
            message = f"AgentGuard API error ({response.status_code})"
            try:
                data = response.json()
                if isinstance(data, dict) and data.get("error"):
                    message = data["error"]
            except Exception:
                pass
            raise AgentGuardServerError(response.status_code, message)

        data = response.json()
        return CheckResult(
            decision=data["decision"],
            risk_level=data["riskLevel"],
            reason=data["reason"],
            log_id=data.get("logId"),
            prompt_injection_detected=data.get("promptInjectionDetected", False),
        )
