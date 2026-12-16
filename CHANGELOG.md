# Changelog

## Unreleased — 2026-12-16

- Switched the Render backend deployment (`render.yaml`) from Docker to Render's native Python 3 runtime using `.python-version` and `uv` (`uv sync --locked --no-dev`, `uv run --no-sync uvicorn ... --no-access-log --no-proxy-headers`), removing `backend/Dockerfile` and `.dockerignore` and updating proxy configuration tests and deployment docs.
- Updated Python (`uv.lock`) and frontend (`frontend/package.json`, `frontend/package-lock.json`) dependencies to latest compatible stable releases, resolving the `certifi` (`GHSA-6q48-6c7w-9gw2`) and npm audit CI failures.
- Standardized root `LICENSE` to MIT, consolidated CC BY 4.0 artwork/documentation terms into `THIRD_PARTY_NOTICES.md`, added `SECURITY.md`, and updated `README.md` with CI/license/demo badges, live Vercel demo link, UI/trend screenshots, and a Mermaid request-flow diagram.

## Unreleased — 2026-09-25

- Removed wildcard proxy-header trust from the backend container and hardened the rate-limit key to use only Render's validated edge client IP or the connection peer; added spoofing and deployment-command regression tests.

## Unreleased — 2026-09-24
- Added a local-time solar outlook with nullable sunrise, sunset, and daily maximum UV index, plus an optional 12-hour comparison trend.
- Added locale-aware date/number/temperature formatting, safer place-link copying, removable recent places, and long/RTL place-name handling.
- Added explicit current/hourly/daily forecast age windows and a visible last-success/stale state.
- Added process-local provider call budgets and privacy-conscious minute summaries for errors, latency and cache effectiveness; malformed provider responses are no longer cached.
- Added an opt-in two-call Open-Meteo smoke, DST fall-back validation, additional failure/recovery tests, and a CI API-contract check.
- Split dashboard search, forecast loading and browser preference logic into testable hooks; added a repeatable local performance baseline and reliability runbook.
