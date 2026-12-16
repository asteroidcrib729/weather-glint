# Weather Glint

[![CI](https://github.com/asteroidcrib729/weather-glint/actions/workflows/ci.yml/badge.svg)](https://github.com/asteroidcrib729/weather-glint/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-087d78.svg)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-weather--glint.vercel.app-0a766e.svg)](https://weather-glint.vercel.app)

A full-stack weather application built with **FastAPI** and **Next.js** that delivers current conditions, a 24-hour forecast with an expandable 12-hour temperature trend chart, and a 7-day outlook. Forecasts come from [MET Norway](https://api.met.no/); place search uses [Open-Meteo's GeoNames-based geocoding service](https://open-meteo.com/en/docs/geocoding-api). The application is public, requires no authentication, and needs no API key.

- **Live Demo:** [weather-glint.vercel.app](https://weather-glint.vercel.app) *(Next.js frontend on Vercel + FastAPI backend on Render's Python 3 free tier; cold starts after 15 minutes of idle time can take ~60 seconds. If the hosted backend is sleeping or unavailable, use [Run locally](#run-locally) below.)*
- **Operating & Planning Docs:** [Reliability runbook](docs/development-plans/RELIABILITY.md) · [Deployment guide](docs/development-plans/DEPLOYMENT.md) · [Changelog](CHANGELOG.md) · [Open problems](docs/development-plans/development-plan-03.md#open-problems)

## Previews

| Weather Dashboard (Light Mode) | Hourly Trend & 7-Day Forecast (Dark Mode) |
| --- | --- |
| ![Weather Glint desktop dashboard in light mode](docs/screenshots/weather-dashboard-desktop.png) | ![Weather Glint hourly forecast, 12-hour comparison trend, and 7-day outlook in dark mode](docs/screenshots/forecast-charts-dark.png) |

## Architecture & Request Flow

```mermaid
flowchart LR
  Browser["Browser (Next.js App Router UI)"]
  Proxy["Next.js Rewrite (/api/v1/*)"]
  API["FastAPI Backend (Rate Limit, Coalescing, In-Memory Cache)"]
  MET["MET Norway Locationforecast 2.0"]
  OM["Open-Meteo Geocoding API"]

  Browser -->|"POST /api/v1/locations & /weather (JSON body)"| Proxy
  Proxy -->|"HTTPS / Local Proxy"| API
  API -->|"Forecast + Expires / If-Modified-Since"| MET
  API -->|"Place Search (24h Cache)"| OM
```

- **Frontend (`frontend/`):** Next.js App Router with React Compiler, TypeScript, Tailwind CSS, ESLint, and Turbopack. Styling is Tailwind-first (`frontend/src/app/globals.css` is reserved for the Tailwind import, `data-theme` dark variant, and shared `:focus-visible` indicator).
- **Backend (`backend/`):** FastAPI with `httpx.AsyncClient` lifespan management, in-memory TTL/expiry caching, in-flight request coalescing, process-local rate limiting, and `operational_summary` metrics logging without coordinates or search text.

## Requirements

- Python 3.14 (pinned in `.python-version`)
- Node.js 24 LTS
- [uv](https://docs.astral.sh/uv/)
- npm 11 (included with Node.js 24)

## Run locally

From the repository root:

```bash
uv sync --locked
uv run uvicorn backend.app.main:app --reload --port 8000 --no-access-log
```

In another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:3000`. Next.js proxies `/api/*` to FastAPI at `http://127.0.0.1:8000` during development. Set `API_PROXY_TARGET` in the frontend process if your API runs elsewhere. FastAPI's interactive API documentation is at `http://localhost:8000/docs`.

On Windows PowerShell, use `npm.cmd` if the `npm.ps1` execution policy blocks `npm`.

## Features & Privacy Behavior

- **Place Search & Sharing:** Search with keyboard or mouse. Selecting a searched place updates a shareable URL with its name and GeoNames ID (`?place=...&place_id=...`) without putting coordinates in the URL.
- **Browser Geolocation:** “Use my location” requests browser permission only when clicked. Exact coordinates are used only for the current in-memory forecast request and are never saved in recent places or share URLs.
- **Local Preferences:** Searched recent places expire after 30 days; unit (`°C`/`°F`) and explicit Light/Dark theme preferences expire after 180 days. Device appearance is the default. Switching `°C`/`°F` converts the displayed forecast immediately without another API call. Saved choices can be cleared via the footer control. See [Data use](frontend/src/app/data-use/page.tsx).
- **Forecast Freshness & Degradation:** Displays location-local forecast validity time and backend fetch time. “Refresh forecast” preserves the previous forecast with a stale-data warning if a refresh fails. MET Norway does not supply equivalent feels-like temperature, global rain probability, or daily maximum UV in this feed, so those fields are labeled unavailable rather than inferred; precipitation shows next-hour forecast amounts.

## API

| Route | Purpose |
| --- | --- |
| `GET /api/v1/health` | Application liveness |
| `POST /api/v1/locations` with JSON `{"query":"Karachi","limit":5}` | Search places and postal codes |
| `POST /api/v1/weather` with JSON `{"latitude":24.8608,"longitude":67.0104,"units":"metric"}` | Current, hourly, and daily weather |

The browser uses `POST` routes so search queries and coordinates do not appear in browser request URLs (compatibility `GET` routes remain available). `units` accepts `metric` or `imperial`; `timezone` accepts an IANA time-zone name. Provider errors map to stable `error` and `message` fields.

## Configuration

Copy `.env.example` to `.env` only if you need to change backend defaults:

- `MET_NORWAY_FORECAST_URL`
- `MET_NORWAY_USER_AGENT` (default: `WeatherGlint/1.0 (+https://github.com/asteroidcrib729/weather-glint)`)
- `OPEN_METEO_GEOCODING_URL`
- `ALLOWED_ORIGINS`
- `RATE_LIMIT_PER_MINUTE`

Do not commit `.env` files. The 1-request-per-second MET limiter and 86,400-start rolling window are process-local.

## Checks

```bash
uv run ruff check backend
uv run ruff format --check backend
uv run mypy backend
uv run pytest backend/tests --cov=backend.app --cov-report=term-missing
uv run python -m backend.scripts.check_api_types
cd frontend
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:met-integration
```

Playwright E2E tests run against the built Next.js production server with mocked API responses (`npx playwright install chromium`, then `npm run build` followed by `npm run test:e2e` in `frontend/`). `npm run test:met-integration` verifies the full Next.js → FastAPI → MET adapter path against a loopback stub without spending live provider calls.

When backend response models change, regenerate the frontend TypeScript contract with `uv run python -m backend.scripts.check_api_types --write` (do not edit `frontend/src/lib/api-types.ts` by hand).

## Deployment

The active deployment target is **Vercel for Next.js** (`frontend/`) and **Render's Python 3 runtime for FastAPI** (`render.yaml`, `.python-version`, and `uv`). Vercel rewrites `/api/*` to the Render HTTPS origin via build-time `API_PROXY_TARGET`, keeping browser traffic on one origin. See the [deployment guide](docs/development-plans/DEPLOYMENT.md); the earlier Docker Compose/Caddy VM setup is archived in the [VM restore kit](docs/deployment-backups/virtual-machine/README.md).

## Security & Licenses

- **Security:** See [SECURITY.md](SECURITY.md) for reporting guidelines and credential posture.
- **Licenses & Attribution:** Original software is licensed under the [MIT License](LICENSE). Original artwork, documentation, and third-party data/provider attributions (MET Norway, Open-Meteo, GeoNames, CC BY 4.0) are documented in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- **Development Plans:** Sequential plans live in `docs/development-plans/` ([Plan 01](docs/development-plans/development-plan-01.md), [Plan 02](docs/development-plans/development-plan-02.md), [Plan 03](docs/development-plans/development-plan-03.md), [Plan 04](docs/development-plans/development-plan-04.md)).
