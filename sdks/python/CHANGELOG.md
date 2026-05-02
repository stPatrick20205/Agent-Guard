# Changelog

All notable changes to `aguard` (the Python SDK for AgentGuard) will be
documented in this file.

## [0.1.0] - 2026-05-02

Initial public release.

### Added
- `AgentGuard` client class with `check()` method for action evaluation
- `CheckResult`, `Decision`, `RiskLevel` types
- Error classes: `AgentGuardError`, `AgentGuardAuthError`, `AgentGuardNetworkError`, `AgentGuardServerError`
- Python 3.8+ support
- Built on `httpx` for sync HTTP transport
