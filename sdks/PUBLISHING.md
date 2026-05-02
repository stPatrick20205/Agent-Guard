# Publishing the AgentGuard SDKs

This document covers how to publish `@agentguardorg/node` to npm and `aguard`
(the Python SDK distribution) to PyPI. There is both a manual path (run from
a workstation) and an automated path (GitHub Actions, in `.github/workflows/`).

> Note on the Python name: `agentguard-py` was already claimed on PyPI by an
> unrelated project, and PyPI's similarity check rejects every name that
> starts with `agentguard*`. The distribution is therefore published as
> **`aguard`** (`pip install aguard`). The import path stays
> `from agentguard import AgentGuard`.

---

## One-time setup

Before the very first publish you have to create the org accounts on each
registry. These steps require email verification and **must be done by a
human** — they cannot be automated.

### npm (org: `agentguard`)

1. Create an npm account at <https://www.npmjs.com/signup> (use the
   `hello@agentguard.dev` address so it lines up with the package metadata).
2. Verify the email, enable 2FA on the account
   (<https://docs.npmjs.com/configuring-two-factor-authentication>).
3. Create the `agentguard` organisation at
   <https://www.npmjs.com/org/create>. Pick the free plan — it allows
   unlimited public scoped packages, which is what we ship.
4. Generate an **automation** access token (not a publish token) at
   <https://www.npmjs.com/settings/<your-user>/tokens/new>. Automation tokens
   bypass the 2FA prompt during CI publishes.
   - Type: `Automation`
   - Scope: read & publish, restricted to packages in the `@agentguard` scope.
5. Save the token as the `NPM_TOKEN` secret on this Replit project (for manual
   publishes from this environment) and as a GitHub Actions secret called
   `NPM_TOKEN` on the repo (for the workflow in
   `.github/workflows/publish-node-sdk.yml`).

### PyPI (project: `aguard`)

1. Create a PyPI account at <https://pypi.org/account/register/>.
2. Verify the email, enable 2FA
   (<https://pypi.org/help/#twofa>).
3. Reserve the project name by uploading the first release manually
   (`twine upload`) **or** by configuring a Trusted Publisher up-front:
   <https://pypi.org/manage/account/publishing/>.
   - Trusted Publisher (recommended): point it at this repo,
     workflow file `publish-python-sdk.yml`, environment optional. No long-
     lived secret needed; the GitHub OIDC token is exchanged for a short-
     lived PyPI token at publish time.
   - Token (fallback): create an API token scoped to the `aguard`
     project at <https://pypi.org/manage/account/token/>, save it as the
     `PYPI_TOKEN` secret in Replit and as `PYPI_API_TOKEN` on GitHub. If you
     go this route, swap `pypa/gh-action-pypi-publish` for `password:
     ${{ secrets.PYPI_API_TOKEN }}` and remove `id-token: write`.

---

## Manual publish (from this Replit / a workstation)

Use this for the first release while Trusted Publisher / GitHub Actions are
still being set up.

### `@agentguardorg/node`

```bash
cd sdks/node
npm install
npm test
npm run build

# Sanity check the tarball before publishing.
npm pack --dry-run

# Login (one-time per machine) — paste the automation token when prompted.
npm config set //registry.npmjs.org/:_authToken "$NPM_TOKEN"

# Publish. Scoped packages default to private, so we have to opt-in to public.
npm publish --access public
```

Verify: <https://www.npmjs.com/package/@agentguardorg/node>

### `aguard` (Python)

```bash
cd sdks/python
pip install -r requirements-dev.txt
pip install -e .
python -m pytest tests/

pip install build twine
python -m build              # produces dist/*.whl and dist/*.tar.gz
python -m twine check dist/*

# Upload to TestPyPI first to smoke-test (optional but recommended).
python -m twine upload --repository testpypi dist/*

# Real upload.
python -m twine upload dist/*
# Username: __token__
# Password: <PYPI_TOKEN value, including the "pypi-" prefix>
```

Verify: <https://pypi.org/project/aguard/>

---

## Automated publish (GitHub Actions)

The two workflow files in `.github/workflows/` publish on tag pushes:

| Tag prefix       | Workflow                  | Registry |
| ---------------- | ------------------------- | -------- |
| `node-sdk-v*`    | `publish-node-sdk.yml`    | npm      |
| `py-sdk-v*`      | `publish-python-sdk.yml`  | PyPI     |

Cut a release like this:

```bash
# After bumping the version in package.json / pyproject.toml and merging:
git tag node-sdk-v0.1.0
git tag py-sdk-v0.1.0
git push origin node-sdk-v0.1.0 py-sdk-v0.1.0
```

Both workflows can also be run manually from the Actions tab
(`workflow_dispatch`).

---

## Releasing a new version

1. Bump `version` in `sdks/node/package.json`.
2. Bump `version` in `sdks/python/pyproject.toml` **and** `__version__` in
   `sdks/python/src/agentguard/__init__.py`.
3. Add a section to each SDK's `CHANGELOG.md`.
4. Open a PR, merge.
5. Tag and push (see table above) — or run the workflow manually.

Versions are immutable on both registries: once `0.1.0` is published you
cannot reuse the number, so always bump before re-publishing.
