# WebSocket Tester — spec draft

Status: **not started**. Homepage shows it under "coming soon" only (`src/routes/index.tsx`,
`soon` array, `Plug` icon). No route, no component, no dependency added yet.

## Pitch

A free, no-signup, in-browser WebSocket client — "Postman for WebSockets." Connect to any
`ws://`/`wss://` URL, send raw text or JSON frames, and watch inbound messages arrive live with
timestamps. Sibling to the existing Webhook Receiver (`/webhook-receiver`), but for a stateful
protocol instead of one-shot HTTP requests.

Origin: prompted by auditing `BetPeer.Mobile` (a separate local repo, `~/Documents/mobile/
BetPeer.Mobile`), a React Native app that hand-rolls a SignalR-over-WebSocket protocol for
real-time chess/ludo/whot gameplay and chat (`services/websocket/SignalRWebSocketService.ts`,
`lib/utils/signalRProtocol.ts`, `hooks/websocket/useWebSocket.ts`). That codebase has its own
`test/websocket.ts` for manual protocol probing — evidence that devs building this kind of app
reach for ad hoc scripts because no generic browser tool exists. This feature targets that gap.

## Core UX

1. **Connect panel**: URL input (`ws://`/`wss://`), optional headers/subprotocol/query params,
   Connect/Disconnect button, live connection-state indicator (connecting / open / closed / error).
2. **Send panel**: a textarea for outgoing frames, a mode toggle for raw text vs. pretty-printed
   JSON (validate + minify JSON before send), a Send button, send history (up/down arrow recall
   like a shell).
3. **Log/timeline panel**: chronological list of sent and received frames, each timestamped and
   tagged (↑ sent / ↓ received), JSON payloads pretty-printed and collapsible, raw payloads shown
   verbatim. Filter/search box for large sessions.
4. **Reconnect controls**: manual reconnect button; optionally an auto-reconnect toggle with
   backoff, since that's exactly the behavior devs are debugging (mirrors `ResumeContext` /
   `ConnectionLostOverlay` patterns seen in BetPeer.Mobile).

## Open questions to resolve before building

1. **Client-only vs. server-relayed.** This is the decision that determines feasibility on the
   current stack.
   - **Client-only** (recommended): the browser opens the WebSocket directly via the native `WebSocket`
     API. Works for any publicly reachable `ws(s)://` endpoint the user's browser can reach
     directly. Zero backend changes — fits the Vercel/Nitro serverless deploy target with no new
     infra. Same trust model as the browser's own devtools Network tab.
   - **Server-relayed**: a backend process holds the socket open, logs frames, and streams them to
     the browser (useful for endpoints not reachable from the browser, e.g. behind a firewall, or
     for persistent session logging). This needs a long-lived server process — incompatible with
     Vercel's serverless functions (which don't hold connections open) per `CLAUDE.md`'s
     serverless-only architecture. Would require a separate always-on service, a real infra
     addition, not a "one more route."
   - **Decision for v1: client-only.** No new infra, ships as a pure frontend feature like the
     other formatters. Server relay is out of scope unless a real need for it shows up.

2. **Mixed-content / browser restrictions.** A page served over `https://a2zutil.dev` can open
   `wss://` freely but a plain `ws://` connection to a non-localhost host may be blocked as mixed
   content by the browser, same restriction Chrome/Firefox devtools hit. Needs a clear in-UI note
   ("use `wss://`, or `ws://localhost` for local dev") rather than a silent failure — this is a
   platform limitation, not something the app can work around.

3. **SignalR / sub-protocol framing.** Raw `WebSocket` send/receive is protocol-agnostic, but
   SignalR (seen in BetPeer.Mobile) uses a JSON-with-`\x1E`-terminator framing on top of plain
   WebSocket frames. Options: (a) ship raw-frame support only for v1 and let users type the
   terminator themselves, or (b) add an optional "SignalR framing" toggle that auto-appends `\x1E`
   on send and auto-splits multi-frame payloads on receive (mirrors `parseAllSignalRMessages` in
   BetPeer.Mobile). (b) is a small, well-scoped addition once (a) works — defer to a fast-follow,
   not v1.

4. **Auth headers on connect.** The native browser `WebSocket` constructor cannot set arbitrary
   headers (no `Authorization` header support) — only the URL, protocols list, and cookies (if
   same-origin) are available. Any UI for "custom headers" needs a caveat that it only works for
   servers that accept auth via query param or subprotocol, which is a real constraint devs
   hit, not a UI gap to hide.

5. **Route + flag name.** Proposed `/websocket-tester`, feature key `websocketTester`,
   `VITE_FEATURE_WEBSOCKET_TESTER`, following the existing pattern in
   [`src/lib/feature-flags.ts`](../src/lib/feature-flags.ts). Required before the feature ships
   (not needed for today's homepage teaser, since nothing is live yet).

6. **Session persistence.** Should connection history / send history survive a page reload? If
   yes, `localStorage` is enough (client-only, no backend) — no Supabase needed, unlike the
   webhook receiver which needs a backend because it must catch requests while the tab is closed.
   WebSocket sessions only exist while the tab is open, so this stays fully client-side either way.

## What's actually done today (2026-08-05)

- `src/routes/index.tsx`: added "WebSocket Tester" to the `soon` list on the homepage (`Plug` icon
  from `lucide-react`), consistent with the existing JWT Decoder / Unix Timestamp Converter / Dev
  Form Builder placeholders. No route, no new dependency, no feature flag yet — nothing is live to
  switch off.

## Next session should start by

Confirming decision #1 (client-only, no server relay) still holds, then building the
connect/send/log panels against a public echo endpoint (e.g. `wss://echo.websocket.org`) before
wiring up SignalR framing or auth-header caveats.
