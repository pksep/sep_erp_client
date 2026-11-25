# Unread badge restart regression

User reproduced a stale badge on dev when an unread-count request is pending
and the tab becomes visible or requests explicit cross-tab synchronization.
The ERP-989 runner queued all fresh reads behind that first request. Inspected
the store, API, Reqi AbortSignal support, all visibility/BroadcastChannel/socket/
header/enrichment callers and session/read-all paths before edits.

Visibility and SYNC_UNREAD now request an immediate restart; superseded requests
are aborted with their own AbortController. Ordinary notification-event bursts
retain the existing single active request plus trailing refresh. Superseded
runners cannot apply stale counts, start another trailing read or release the
new runner. The same existing endpoint receives the AbortSignal through Reqi's
request options. No cache or timer-frequency change is introduced.

Preserve session isolation, read-all authority, last-known count on failures,
popup/sound delivery, enrichment batching and all API payloads. The only intended
user-visible change is a fresh badge without waiting for an outdated response.
Design, styles, navigation, components and other interaction behavior are unchanged.

Validation: all 27 notification/read-all/activity tests passed, including the
new indefinite-response visibility and repeated cross-tab sync race. Badge 2
updates to 5 before the first request completes; late obsolete 99/98 responses
cannot overwrite the latest count. The existing burst, session, failure and
read-all scenarios still pass. Dedicated typing and changed-production-file
ESLint passed. Tests run actual store code and DOM events in jsdom, not a live
dev browser. API cancellation uses Reqi's typed request.signal option.
