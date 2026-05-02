# Changelog

All notable changes to `@agentguardorg/node` will be documented in this file.

## [0.1.0] - 2026-05-02

Initial public release.

### Added
- `AgentGuard` client class with `check()` method for action evaluation
- Typed `CheckResult`, `Decision`, `RiskLevel` exports
- Error classes: `AgentGuardError`, `AgentGuardAuthError`, `AgentGuardNetworkError`, `AgentGuardServerError`
- Dual ESM + CJS builds with TypeScript declarations
- Node.js 18+ support (uses native `fetch`)
