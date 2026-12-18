# JARVIS v1.0 — Phase 1 / Phase 2 Prototype

A responsive, Traditional Chinese personal AI intelligence forum. This directory is intentionally self-contained and does not change any existing site or scheduled job.

## Run

Serve the repository root over HTTP (e.g. `python3 -m http.server 8000`) and open `/jarvis/`. On GitHub Pages use the same subdirectory path. No dependencies or build step are needed. The manifest and service worker are scoped to this directory; only the generic demo shell is cached. An HTTPS deployment is needed for PWA installation on mobile.

**PUBLIC DEMO ONLY:** there are no live data, credentials, login, API calls or scheduled AI tasks. All initial data are fictional. Questions, bookmarks, read state, theme and admin edits are stored in this browser under `jarvis-demo-v1`. Do not enter sensitive information. Admin's simulated execution replies with explicit fixed mock text, not an AI response. Reset clears this browser's prototype data. The prototype UI labels this clearly.

## Implemented

- Home with prioritized material updates, latest threads, board list, agent status.
- Triathlon, HK news and stock boards; tracking and event threads; newest-first timeline, expandable old updates; text, metric cards, charts and tables.
- Latest / hot / importance / unread / bookmarked filters; search; local bookmarks; reading a thread marks its existing updates read.
- Questions targeting a thread or update, pending modification/cancellation, answered follow-up, centralized questions page.
- Admin: add/edit/toggle boards, edit agent instructions, tag list, edit/archive/restore/delete demo threads, simulate agent execution and inspect run logs.
- System/light/dark modes; responsive desktop side menu and mobile bottom nav; PWA manifest, scoped offline demo shell.

## Planned integration (not yet implemented)

- Private separate GitHub repository (`jarvis-data`, proposed) using JSON records in independent folders. Never store real data or secrets in this public frontend repo.
- Cloudflare Worker backend (proposed), GitHub OAuth web login with server-side allowlist, short-lived sessions, origin/CSRF checks, permission checks per endpoint; private storage credentials server-side only. Validate iPhone Safari / PWA OAuth behavior; no paid services without owner approval.
- `docs/PROTOCOL.md`, `docs/records.schema.json` specify the independent Agent contract and record formats for Phase 3/4. The prototype uses an intentionally flattened mock state for easy local testing; it is not the final repository format.
- Three independent ChatGPT scheduled jobs read their assigned private board config, publish records and answer questions. Verify private repo access in scheduled runs before enabling live writes. Keep the existing triathlon website and automation unchanged.

## Deployment guardrails

Only `jarvis/` is part of this deployment. Never commit secrets, user questions, personal training records or private reports here. No modifications to other directories, workflows, Pages settings, or existing schedule. Deletion in the eventual private GitHub store requires clarity that Git history may retain earlier content.

## Verification

`tests/smoke.py` runs a local browser smoke test with Python Playwright and Chromium (set `CHROMIUM_PATH` if required). Run `python3 jarvis/tests/smoke.py` from repository root.
