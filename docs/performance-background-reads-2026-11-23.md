# Background read optimization — behavior contract

The user authorizes optimizing automatic requests while preserving business
behavior. Previously discussed graph/specification changes remain out of scope.

Before implementation, inspected timers and their consumers across the client:

| Read | Schedule / trigger | Existing protection |
| --- | --- | --- |
| Central session heartbeat | 10 s, focus, session revision | in-flight guard, 5 s timeout, session/token check |
| Board executor assignments | 20 s, visible/focus, Board changes | page revision; catalog IDs deduplicated per reload |
| Personal comments counters | 20 s per scope | scope loading and read/session revisions |
| Task activity | 60 s, visible/focus, socket events | 250 ms grouping and in-flight/read/session guards |
| Board fallback | 30 s when realtime is unavailable | visible/loading/connection guards, pending reconciliation |
| Open task comments | completion + 3 s | one timer, active view/task and visibility checks |
| Production model layout | completion + 60 s | visible, not editing/dirty/loading/saving |
| Excel history | completion + 3 s active, 30 s on error | in-flight Promise; stops when idle |
| Notification unread count | socket events, batch flush, visibility/cross-tab/header | latest request ID, no coalescing |

The exact comment refresh interval is checked in source; this inventory is not
evidence of production request frequency. UI clocks (Gantt day, loader seconds,
production model current time) do not themselves issue HTTP requests. Session
verification and telemetry are not disabled or slowed down.

## Selected changes and invariants

1. `stores/erp-notifications.ts`: replace overlapping unread GET requests with a
   single active request and a trailing refresh if another demand arrives while
   it is running. Do not cache a resolved count. Keep all existing triggers and
   the 100 ms notification enrichment batching. New demand must invalidate an
   earlier response and be reflected by a request started afterwards. Preserve
   last-known count on errors, retry on later demand, read-all boundaries,
   cross-tab synchronization, popup/sound handling and session isolation. A
   request for a new session must not wait behind a previous session. The GET
   endpoint, server SQL, rights and writes are unchanged.

2. `use-executor-board-tasks.ts:loadEntities`: index tasks by linked entity once
   instead of scanning every task for each unique entity after HTTP. Preserve
   existing first-key insertion order / last entity snapshot, one catalog GET
   per type/ID, independent row copies, designation/image values, Promise.allSettled
   handling for inaccessible entities, periodic interval, complete pagination,
   revision checks and initial/background loading layout.

Types belong in neighboring interface files. No assertion chains or widening to
`any`. No design-system, style, layout, navigation, validation or permission
surface changes. Affected consumers: header notification badge/popups and
production-task executor Board rows; no component API changes.

## Canonical paths and reuse search

- Header/socket/BroadcastChannel -> existing notification store -> notification
  API GET `/notifications/unread-count` -> NotificationController -> existing
  count query. Mark-read/read-all and server-side authorization remain intact.
- TaskByUser -> `useExecutorBoardTasks.reload` -> Board executor page API ->
  `TasksService.getPersonalTasks` with authorized display context -> existing
  catalog APIs for linked entity labels/images. No alternate read endpoint.
- Searched request/refresh utilities, stores and composables. `createRequestLimiter`
  limits concurrency but neither coalesces demand nor preserves a trailing
  refresh, so wrapping this path in that queue would still issue redundant GETs.
  Activity/comment/Excel guards have different read-boundary semantics and are
  retained. Extend the existing notification store rather than introducing a
  generic request cache or new component.

Baseline at `ff569114a`: widgets/application production builds passed, 21
notification/activity tests and 17 telemetry activity tests passed. Full vue-tsc
has 257 existing diagnostics, captured in workspace
`output/performance-audit-2026-11-23/client-polling-typecheck-before.log`.
The dedicated typing check completed without diagnostics. The clean client
`erp-989` branch was created from current main and pushed before implementation.

Planned validation: real-store concurrency, trailing demand, stale read-all and
session response cases; periodic executor behavior and complete enriched payload;
old/new preparation benchmark and complexity checks; production build, typing
baseline comparison, targeted lint/format and post-hook clean-worktree checks.

## Results

Notification reads now share a per-session demand runner. Each newer demand
invalidates an earlier response and marks one trailing read; further demand
during that read is handled the same way. A finished count is not cached. The
read-all request ID still invalidates older responses, and an old session cannot
apply results or release a newer session's active runner.

The executor catalog loader now builds groups in one pass, preserving first key
order and the last snapshot for each key, then visits only that group's rows
after the existing API call. It still requests every unique catalog entity on
each refresh; no stale cross-refresh entity cache was introduced.

Measured locally against baseline `ff569114a`:

- Executing the actual notification handlers with a stubbed pending GET and one
  overlapping enrichment flush: 10 events changed 11 -> 2 count GETs; 20 events
  21 -> 2; 100 events 101 -> 2. One isolated event remains 2 -> 2. Enrichment
  stays one POST and final counts match. If requests finish between events,
  further fresh reads remain necessary; this does not promise a fixed total of
  two GETs for every real-world burst.
- Complete executor enrichment results and exact API call sequence matched on
  504 generated fixtures, including duplicate links, different entity types with
  the same ID, null links and inaccessible entities.

| Executor rows | Before CPU, ms | After CPU, ms |
| --- | ---: | ---: |
| 1 | 0.0013 | 0.0011 |
| 50 | 0.0350 | 0.0203 |
| 1,000 | 3.6061 | 0.4802 |
| 10,000 | 355.8062 | 7.2654 |

The benchmark executes extracted old/new functions with identical immediate API
stubs. Fixture cloning is excluded; two warmup rounds and median of seven
alternating rounds. These are synthetic CPU/request-count measurements, not
production HTTP latency or observed production list sizes.

Production application build and the dedicated typing check passed. Full
vue-tsc still reports exactly the same 257 diagnostic lines as before, without
new diagnostics. Changed production files passed ESLint; formatting and diff
checks passed. Regression tests cover overlapping/trailing demand, failures,
read-all, session changes, periodic 20-second refresh, fresh catalog values,
unavailable entities and disposal. Existing activity/read-all and executor
loading-layout regressions are also run. The old Bun polling tests require
separate processes because one installs an EventTarget as global document;
running the executor renderer in that same process breaks Vue's DOM setup.
Final checks: 28 notification/activity/executor tests, 15 session/header tests,
three existing executor layout tests and the Excel polling test passed (47
regressions in total). The 17 activity telemetry tests also passed at baseline.

Design-system surfaces changed: none. Components, styles, tokens, layout,
navigation, interactions and API contracts remain intact. Existing notification
triggers, timer intervals, session heartbeat and access checks are preserved.
The functional change is execution of equivalent background reads with fewer
overlapping requests and less CPU work.

Workspace artifacts: `output/performance-audit-2026-11-23/` contains
`compare-executor-enrichment.cjs`, `executor-enrichment-comparison.json`,
`compare-notification-burst.cjs`, `notification-burst-optimized.json`, before/after
build logs and before/after full typing logs. No production data was modified.
