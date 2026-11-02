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
