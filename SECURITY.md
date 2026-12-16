# Security Policy

## Reporting a Vulnerability

If you discover a security or privacy issue in Weather Glint, please report it directly to **Faraz Hussain** at [farazhussain5000@gmail.com](mailto:farazhussain5000@gmail.com) rather than opening a public issue with sensitive details.

## Architecture & Credential Posture

- Weather Glint is an anonymous, accountless weather dashboard that does not require or store user credentials or third-party weather API keys.
- Browser search and weather requests use `POST /api/v1/...` JSON bodies so place names and coordinates are omitted from browser request URLs.
- An obsolete pre-rebuild prototype script (`Weather_Application.py`) that contained a hard-coded OpenWeather key was removed from the codebase and its key was revoked. Automated CI checks (`backend/` credential pattern scan and GitGuardian) verify no active secrets are committed.
