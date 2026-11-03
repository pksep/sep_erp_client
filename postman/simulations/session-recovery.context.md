# Session recovery

## Purpose

Run `scripts/verify-session-recovery-http.ts` against this local simulation.
Contracts and synthetic data are in `../mocks/session-recovery/default.js`.

## Commands

Run `postman simulation run postman/simulations/session-recovery.sim.yaml --port auto --output ndjson --no-history`
in an interactive terminal. Set `AUTH_RECOVERY_SIM_URL` to the printed origin
using `127.0.0.1` plus `/session`, then run
`bun run scripts/verify-session-recovery-http.ts`. Stop the server with Ctrl+C.

## Assumptions

- Observed 2026-10-26: the harness runs the real auth store, Reqi and interceptor.
  Its cookie jar supplies browser semantics absent from Bun; this does not test
  browser cookie domains, CORS or production deployment.
- Owner mock discovery was skipped because the CLI is signed out (2026-10-26).
  The local handler follows checked-in ERP refresh and product guard contracts.

## What didn't work

- Observed 2026-10-26: a sandboxed non-PTY launch failed in dataset-daemon with
  `Exception 0xc0000008` / `Failed to enable dataset support`. An approved
  local PTY launch succeeded. Distinct member names are required when using
  the same handler file twice (`Duplicate mock name: 'default'`).

## Observations

- 2026-10-26: both session and calendar members served traffic. Four parallel
  product requests recovered through one refresh. A POST committed once.
  Auth 503 kept the account; refresh 401 cleared it. The request log confirmed
  initial 401, refresh, and successful repeats; no member stayed silent.
- 2026-11-03: reran the existing harness at client commit `5044081e5` with
  Postman CLI 1.75.0. The real store, Reqi and interceptor again recovered
  four parallel product requests with one refresh, committed the POST once,
  preserved the account on 503, and cleared it on automatic/manual refresh
  401. Both session and calendar members recorded requests. This remains
  synthetic HTTP evidence, without browser CORS/cookie-domain or production
  verification. Owner discovery was not repeated; existing local mocks were
  reused. Sandboxed dataset-daemon failed with `0xc0000008`; the approved
  local PTY run succeeded. This CLI reports `unknown command 'status'` for
  `postman status`, so workspace linkage was not confirmed by that command.
- 2026-11-03 follow-up: extended the existing synthetic handler and harness
  for CRM, a first refresh 503 followed by success, and a connection closed
  after refresh commits but before its cookie response. The real client
  recovered in both transient modes with two refresh calls and exactly one
  business write. Five parallel product calls shared one refresh; session,
  calendar and CRM members all recorded traffic. Persistent 503 made three
  bounded attempts and retained the account; automatic/manual refresh 401
  cleared it without retries. The caller and mocks were dirty local trees.
  The mock's acceptance of an old refresh is an assumption here; separate
  Go/PostgreSQL and ERP/Jest tests establish server-side reuse of old/current
  refresh generations in the fixed 30-second window. The simulation does
  not exercise real browser cookies, CORS or production services.
