# MCP Server Specification — Pitcheetah

> **Status**: v1 Public Live + **v2 Proposed Unified Account MCP (`/account/mcp`, OAuth 2.1 + PKCE)**  
> **Scope**: Standalone Model Context Protocol (MCP) server (`apps/mcp`, deployed at `mcp.pitcheetah.ch`) exposing:
> 1. **Public Read-Only Surface (`POST /mcp`)**: Zero auth, zero DB reads, backed exclusively by public GCS snapshots and `@pitcheetah/shared`.
> 2. **Authenticated Unified Account Surface (`POST /account/mcp`, Proposed v21)**: OAuth 2.1 + PKCE (`S256`) Protected Resource forwarding scoped Bearer tokens to `apps/api` for non-PII Trainer registration and `PRIVATE` Organizer Event/Tournament drafting.

---

## 1. Architecture & Privacy Boundaries

```mermaid
flowchart LR
    CLIENT["AI Client<br/>(Claude / ChatGPT / Antigravity / IDE)"]
    CLIENT -->|"Public: POST /mcp<br/>(0 auth)"| MCP["apps/mcp<br/>(mcp.pitcheetah.ch · Cloud Run<br/>mcp-runtime · 0 secrets / 0 DB)"]
    CLIENT -->|"Account: POST /account/mcp<br/>(OAuth 2.1 Bearer JWT)"| MCP
    CLIENT -.->|"OAuth 2.1 + PKCE consent<br/>/oauth/authorize & /api/oauth/*"| API["apps/api<br/>(pitcheetah.ch · OAuth 2.1 AS)"]
    MCP -->|"In-process:<br/>SFV eligibility, club directory,<br/>schedule planning, match resolution"| SHARED["packages/shared"]
    MCP -->|"Public reads (5 s TTL cache)<br/>0 API / 0 DB reads"| GCS["Public Static Snapshots<br/>(GCS / local dev)"]
    MCP -->|"Forwards Authorization: Bearer<br/>(allowlisted Trainer & Draft routes)"| API
```

### Hard Invariants
- **Zero-Privilege MCP Runtime**: `apps/mcp` runs under `mcp-runtime@pitcheetah.iam.gserviceaccount.com` with **zero** Firestore credentials, Secret Manager secrets, Brevo keys, or GCS write permissions. All authentication, scope checks, state-machine invariants, Brevo emails, and snapshot publishes remain strictly inside `apps/api`.
- **Two Separate Streamable HTTP Endpoints**:
  - `POST /mcp` — Public read-only, never returns `401`.
  - `POST /account/mcp` — Requires a valid OAuth 2.1 Bearer token; unauthenticated requests return HTTP `401` with `WWW-Authenticate: Bearer resource_metadata="https://mcp.pitcheetah.ch/.well-known/oauth-protected-resource/account/mcp"` so MCP clients automatically trigger the browser OAuth 2.1 login & consent flow.
  - Publishes RFC 9728 Protected Resource Metadata at `GET /.well-known/oauth-protected-resource` and `GET /.well-known/oauth-protected-resource/account/mcp` pointing `authorization_servers` to `PUBLIC_WEB_BASE_URL` (e.g., `https://pitcheetah.ch`).
- **Child Privacy Preserved (`nDSG`)**:
  - Public snapshots never contain player rosters or birthdates.
  - Whenever `apps/api` serves an `oauthBearer` caller, `TrainerTeam.players` and `TeamRegistration.players` are stripped to `[]` at the API boundary (`playerCount` only). `apps/mcp` defensively drops any `players` arrays as well. Children's names and dates of birth **never** leave `europe-west6` to external AI clients.
  - Roster entry/editing remains strictly in the Pitcheetah web UI via returned deep links.
- **Strict Scope & Blast-Radius Limits**:
  - `trainer:read` — read saved teams (no PII) and own registrations.
  - `trainer:register` — submit team registrations to open published Events (`readOnlyHint: false`).
  - `organizer:read` — read own co-managed Events, Tournaments, and rule templates (no PII).
  - `organizer:draft` — create/edit **`PRIVATE` draft Events**, draft Tournaments, and draft schedules (`canCreateEvents === true` required for creation; strictly rejected with `403 DRAFT_ONLY_SCOPE` on any published Event).
  - **Explicitly excluded from MCP**: Event publishing/unpublishing, Event deletion, Trainer self-cancellation (fee-bearing), Organizer registration status/email mutations, player-list endpoints, Matchday Desk, Platform Admin, and Account Deletion.
- **Snapshot Privacy Semantics & Safe IDs**:
  - Preserves `showScoresPublicly === false` (`scoresHiddenPublicly: true`). Before `schedulePublished === true`, snapshots expose generic format/timing metadata and approved/confirmed `teams[]` (flat, no draft groups or unofficial matches). Once `schedulePublished === true`, official groups & matches appear; standings appear only once the first match starts (`status !== 'SCHEDULED'`) and `showScoresPublicly === true`.
  - Validates `eventId` and `tournamentId` against `^[A-Za-z0-9_-]{1,128}$` before building snapshot URLs.
  - Re-evaluates `registrationStatus` live against `now` via `deriveEffectivePublicRegistrationStatus`.

---

## 2. Public Read-Only Tools (`POST /mcp` & `POST /account/mcp` — 9 Tools)

All public tools declare `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`.

| Tool | Data Source | Inputs | Output Summary |
|---|---|---|---|
| `search_tournaments` | `directory.json` | Optional: `query`, `regionalAssociation`, `sfvCategory`, `strengthLevel` *(legacy single)*, `strengthLevels` *(array, e.g. `["LEVEL_2","LEVEL_3"]`)*, `registrationStatus`, `minOpenSpots`, `dateFrom`, `dateTo`, `maxEntryFeeChf`, `limit` (default `25`, max `100`) | Filtered published Events & Tournaments with live-derived `registrationStatus`, open spots (`confirmedTeamsCount` / `maxTeams`), dates, fee, and canonical web URLs. |
| `get_event` | `events/{eventId}.json` | `eventId` | Full public Event overview: club, Regionalverband, venue, description, `tournamentDays`, registration window, verified `contactEmail` (when present), canonical URLs, and child Tournament summaries. |
| `get_tournament` | `tournaments/{tournamentId}.json` | `tournamentId`, optional: `groupName`, `stage`, `matchStatus`, `teamQuery`, `includeMatches` (default `true`), `includeStandings` (default `true`) | Tournament format & timing metadata, approved/confirmed teams (even before `schedulePublished`), official groups & human-resolved matches (once `schedulePublished === true`), `groupStandings` / `finalStandings` (once `showScoresPublicly === true` and match 1 has started), and canonical live/TV URLs. |
| `get_regulations` | `events/{eventId}.json` *(+ optional `tournamentId`)* | `eventId`, optional `tournamentId` | Resolved *Turnierreglement*: Event-level house/venue rules, pinned cancellation fee schedule + optional `cancellationAddendum`, and Tournament football rules (`forfeitScore`, `externalReference`, resolved rule entries). |
| `find_team_in_event` | `events/{eventId}.json` + matching `tournaments/{id}.json` | `eventId`, `teamQuery`, optional `sfvCategory` | Matchday helper for a specific Event: group, current live standing (when public), played results, live match, and next upcoming match (kickoff time + field number). |
| `find_team_tournaments` | `directory.json` + bounded-parallel `tournaments/{id}.json` (`confirmedTeamsCount > 0`) | `teamQuery`, optional: `regionalAssociation`, `sfvCategory`, `registrationStatus`, `dateFrom`, `dateTo`, `includeMatches` (default `false`), `limit` (default `25`, max `100`) | Cross-event team lookup in one tool call: pre-filters `directory.json`, skips tournaments with `0` confirmed teams without fetching them, scans remaining tournaments with approved teams in parallel, and returns matching entries (note: `PENDING`/`WAITLISTED` teams remain private). |
| `lookup_swiss_club` | `@pitcheetah/shared` (`findSwissClubs`) | `query`, optional `limit` (default `10`, max `25`) | Matching Swiss football clubs with official SFV club number and normalized `regionalAssociation` code. |
| `get_sfv_category_eligibility` | `@pitcheetah/shared` (`sfv.ts`) | Optional `date` (`YYYY-MM-DD`), optional `sfvCategory`, optional `birthYear` | Official SFV season (`July 1 – June 30`) and eligible birth years (regular range + allowed `+1` playing-up year) for a category, all categories matching a `birthYear`, or the full season table. |
| `plan_event_schedule` | `@pitcheetah/shared` (`planner.ts`, `schedule.ts`, `sfv.ts`) | `tournamentDays[]`, `dayStartTime` (default `"08:00"`), `dayEndTime` (default `"19:00"`), `tournaments[]` (`sfvCategory`, `strengthLevels`, `maxTeams`, `groupCount?`, `fieldCount`, `playingMode`, `playTimeMinutes`, `pauseMinutes`, `minPlayTimeMinutesTarget?`, `preferredDay?`, `preferredStartTime?`) | Pure zero-DB weekend schedule planner & validator: validates group counts/playing modes, computes exact tournament duration, `minPlayTimeMinutesPerTeam`, `maxPresenceTimeMinutesPerTeam`, packs sequential non-overlapping slots across days within `dayStartTime..dayEndTime`, flags overflows or play/presence guideline warnings, and returns ready-to-save `date` + `startTime` placements. |

---

## 3. Authenticated Account Tools (`POST /account/mcp` — Proposed v21)

Exposed dynamically per request based on the OAuth 2.1 token's granted scopes (and `user.canCreateEvents` from `GET /api/users/me`):

| Tool | Required Scope | Backend API Call | Annotations | Purpose |
|---|---|---|---|---|
| `get_my_account` | *(any valid OAuth token)* | `GET /api/users/me` | `readOnlyHint: true` | Returns verified user identity (`name`, `email`, `defaultClubName`, `canCreateEvents`) and active OAuth scopes. |
| `list_my_teams` | `trainer:read` | `GET /api/trainer/teams` | `readOnlyHint: true` | Lists user's saved reusable teams (`id`, `clubName`, `teamSuffix`, `sfvCategory`, `playerCount` — zero player PII). |
| `list_my_registrations` | `trainer:read` | `GET /api/trainer/registrations` | `readOnlyHint: true` | Lists trainer's active & cancelled registrations with status, entry fee, cancellation deadline, `playerCount` (zero PII), and direct web portal links. |
| `register_team` | `trainer:register` | `POST /api/events/{eventId}/registrations` | `readOnlyHint: false`, `destructiveHint: false` | Registers 1..N teams for a single explicit published Event (enforcing open registration window, capacity → `PENDING`/`WAITLISTED`, Brevo emails) and returns direct web links for roster entry. |
| `list_my_events` | `organizer:read` | `GET /api/organizer/events` | `readOnlyHint: true` | Lists all Events co-managed by the signed-in user (both `PRIVATE` drafts and published Events) with workspace URLs. |
| `get_my_event` | `organizer:read` | `GET /api/organizer/events/{eventId}` | `readOnlyHint: true` | Returns full Event workspace detail (days, operating window, tournaments, rules, publication status — zero player PII). |
| `list_rule_templates` | `organizer:read` | `GET /api/organizer/rule-templates` | `readOnlyHint: true` | Lists available externalized Event & Tournament rule templates (`sfv-indoor-futsal`, `indoor-hall`, `sfv-outdoor`) with category defaults. |
| `create_draft_event` | `organizer:draft` | `POST /api/organizer/events` | `readOnlyHint: false`, `destructiveHint: false` | Creates a new **`PRIVATE` draft Event** (`canCreateEvents === true` required) and returns its `eventId` and Day Planner URL (`/organizer/events/{eventId}?tab=planner`). |
| `update_draft_event` | `organizer:draft` | `PATCH /api/organizer/events/{eventId}` | `readOnlyHint: false`, `destructiveHint: false` | Updates basics, days, operating window, default fee, or regulations on a **`PRIVATE` draft Event** only. |
| `add_draft_tournament` | `organizer:draft` | `POST /api/organizer/events/{eventId}/tournaments` + `PUT .../schedule` | `readOnlyHint: false`, `destructiveHint: false` | Adds a configured Tournament (category, strength levels, format, fields, play/pause time, day/start time, rule template) to a **`PRIVATE` draft Event** and generates its draft placeholder schedule. |
| `update_draft_tournament` | `organizer:draft` | `PATCH /api/organizer/tournaments/{tournamentId}` + `PUT .../schedule` | `readOnlyHint: false`, `destructiveHint: false` | Updates configuration, Day Planner slot, or rules on a Tournament inside a **`PRIVATE` draft Event** and refreshes its draft schedule. |

---

## 4. Transports, Caching, Hardening & Runtime Configuration

- **Remote HTTP Transport (Cloud Run — `mcp.pitcheetah.ch`)**:
  - Stateless **Streamable HTTP** endpoints at `POST /mcp` (public) and `POST /account/mcp` (OAuth 2.1 Bearer), returning `405` on unsupported `GET`/`DELETE`, `OPTIONS` CORS preflight, RFC 9728 metadata at `GET /.well-known/oauth-protected-resource*`, and `GET /health`.
  - Per-request fresh `McpServer` + `StreamableHTTPServerTransport` instance so Cloud Run scales cleanly to `0` (`min-instances=0`, `max-instances=2`, `256Mi` RAM).
  - Runs under `mcp-runtime@pitcheetah.iam.gserviceaccount.com` (zero GCP data/secret permissions).
  - Dedicated custom subdomain `mcp.pitcheetah.ch` routed via a second Firebase Hosting site (`pitcheetah-mcp`) rewriting `/**` to Cloud Run (`pitcheetah-mcp`, `europe-west6`) with Google-managed TLS at zero Load Balancer cost.
  - **Hardening**:
    - Per-IP rate limiting via `@fastify/rate-limit` (`RATE_LIMIT_MAX` requests/minute on `/mcp` and `/account/mcp`, default `60`, exempting `/health` and `/.well-known/*`), returning HTTP `429` with `Retry-After` and a JSON-RPC error payload.
    - Configurable proxy hop trust (`TRUST_PROXY_HOPS`, default `0` locally, `1` behind Firebase Hosting / Cloud Run ingress).
    - Security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Cache-Control: private, no-store` on `/account/mcp` and `no-store` on `/mcp`), `256 KiB` body limit, and redacted structured logging (never logging `Authorization` headers or tokens).
- **Local Stdio Transport**:
  - Dedicated entrypoint (`dist/stdio.js` / `npm run start:stdio -w @pitcheetah/mcp`) for local public testing.
- **Snapshot Caching**:
  - In-memory TTL cache (default `5000 ms`, aligned with `SNAPSHOT_CACHE_CONTROL = public, max-age=5`) with bounded entry count and single-flight deduplication.
- **Environment Variables**:
  - `PORT` (default `8081` locally; `8080` in Cloud Run container)
  - `HOST` (default `127.0.0.1` locally; `0.0.0.0` in Cloud Run container)
  - `SNAPSHOT_BASE_URL` (required in production; defaults to `http://127.0.0.1:3000/snapshots` in local development)
  - `API_BASE_URL` (for `/account/mcp` proxy calls to `apps/api`; defaults to `http://127.0.0.1:3000` locally and `PUBLIC_WEB_BASE_URL` or Cloud Run API URL in production)
  - `PUBLIC_WEB_BASE_URL` (default `https://pitcheetah.ch`; also used as the OAuth 2.1 Authorization Server issuer URL)
  - `MCP_PUBLIC_BASE_URL` (default `https://mcp.pitcheetah.ch`; used as the RFC 9728 `resource` URL in Protected Resource Metadata & `WWW-Authenticate`)
  - `SNAPSHOT_CACHE_TTL_MS` (default `5000`)
  - `SNAPSHOT_FETCH_TIMEOUT_MS` (default `5000`)
  - `TRUST_PROXY_HOPS` (default `0` locally; `1` in Cloud Run)
  - `RATE_LIMIT_MAX` (default `60` requests/minute per IP)
