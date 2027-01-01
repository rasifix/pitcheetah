# Public MCP Server Specification — Pitcheetah

> **Status**: v1 (Read-Only Public Snapshot Surface)  
> **Scope**: Standalone Model Context Protocol (MCP) server (`apps/mcp`, deployed at `mcp.pitcheetah.ch`) exposing Pitcheetah's public tournament directory, live schedules, standings, *Turnierreglement*, and SFV reference helpers with **zero authentication** and **zero database reads**.

---

## 1. Architecture & Privacy Boundaries

```mermaid
flowchart LR
    CLIENT["AI Client<br/>(Claude / ChatGPT / IDE / CLI)"] -->|"Streamable HTTP (/mcp)<br/>or local stdio"| MCP["apps/mcp<br/>(mcp.pitcheetah.ch · Cloud Run)"]
    MCP -->|"In-process:<br/>SFV eligibility, club directory,<br/>match resolution"| SHARED["packages/shared"]
    MCP -->|"HTTPS GET (5 s TTL cache)<br/>0 API / 0 DB reads"| GCS["Public Static Snapshots<br/>(GCS / local dev)"]
```

### Hard Invariants
- **Strictly Read-Only & Unauthenticated**: Exposes no mutations, no user accounts, no credentials, and no private endpoints. Every tool declares MCP annotations `readOnlyHint: true`, `idempotentHint: true`, and `openWorldHint: false`.
- **Zero Database & Zero Private API Reads**: Reads exclusively from the public static JSON snapshots (`directory.json`, `events/{eventId}.json`, `tournaments/{tournamentId}.json`) via `SNAPSHOT_BASE_URL` and pure in-process helpers from `@pitcheetah/shared`.
- **Child Privacy Preserved**: Because snapshots never contain player names, jersey numbers, dates of birth, or unpublished drafts, `apps/mcp` has zero access to child PII.
- **Snapshot Privacy Semantics Preserved**:
  - When `tournament.showScoresPublicly === false`, match scores, `groupStandings`, and `finalStandings` remain absent and tools surface an explicit `scoresHiddenPublicly: true` flag.
  - When `confirmedTeamsCount < maxTeams`, snapshots anonymize team names as `Team 1..N` with empty `clubName`; tools preserve that anonymization and surface `teamsAnonymized: true` when relevant (e.g., `find_team_in_event`).
- **Safe Identifier Validation**: `eventId` and `tournamentId` inputs are validated against a strict safe-ID allowlist (`^[A-Za-z0-9_-]{1,128}$`) before constructing snapshot URLs, preventing path traversal or SSRF.
- **Live Registration Status Re-Evaluation**: Static snapshots may have been written before `registrationOpensAt` or `registrationClosesAt` passed; tools re-evaluate `registrationStatus` against `now` using `deriveEffectivePublicRegistrationStatus` from `@pitcheetah/shared`.

---

## 2. Exposed Tools (8 Read-Only Tools)

| Tool | Data Source | Inputs | Output Summary |
|---|---|---|---|
| `search_tournaments` | `directory.json` | Optional: `query`, `regionalAssociation`, `sfvCategory`, `strengthLevel`, `registrationStatus`, `dateFrom`, `dateTo`, `maxEntryFeeChf`, `limit` (default `25`, max `100`) | Filtered published Events & Tournaments with live-derived `registrationStatus`, open spots (`confirmedTeamsCount` / `maxTeams`), dates, fee, and canonical web URLs. |
| `get_event` | `events/{eventId}.json` | `eventId` | Full public Event overview: club, Regionalverband, venue, description, `tournamentDays`, registration window, verified `contactEmail` (when present), canonical URLs, and child Tournament summaries (without full rule texts to keep responses compact). |
| `get_tournament` | `tournaments/{tournamentId}.json` | `tournamentId`, optional: `groupName`, `stage`, `matchStatus`, `teamQuery`, `includeMatches` (default `true`), `includeStandings` (default `true`) | Tournament metadata, teams, groups, human-resolved matches (`homeDisplayName`, `awayDisplayName` resolved via `@pitcheetah/shared`), `groupStandings` / `finalStandings` (when `showScoresPublicly` is `true`), `scoresHiddenPublicly`, and canonical live/TV URLs. |
| `get_regulations` | `events/{eventId}.json` *(+ optional `tournamentId`)* | `eventId`, optional `tournamentId` | Resolved *Turnierreglement*: Event-level house/venue rules, pinned standardized trainer cancellation fee schedule (`0%` until `registrationClosesAt`, `50%` `>= 14` days prior, `100%` `0–13` days prior, plus CHF 100.– offline no-show fine) + optional `cancellationAddendum`, and Tournament football rules (`forfeitScore`, `externalReference`, resolved rule entries). |
| `find_team_in_event` | `events/{eventId}.json` + matching `tournaments/{id}.json` | `eventId`, `teamQuery`, optional `sfvCategory` | Cross-tournament matchday helper: finds matching team(s) across the Event's tournaments and returns group assignment, current live standing (when `showScoresPublicly` is `true`), played results, live match, and next upcoming match (kickoff time + field number). Flags tournaments whose team names are still anonymized (`Team 1..N`). |
| `find_team_tournaments` | `directory.json` + bounded-parallel `tournaments/{id}.json` (full tournaments only) | `teamQuery`, optional: `regionalAssociation`, `sfvCategory`, `registrationStatus`, `dateFrom`, `dateTo`, `includeMatches` (default `false`), `limit` (default `25`, max `100`) | Cross-event team lookup in a single tool call: pre-filters published tournaments from `directory.json`, skips not-yet-full tournaments whose team names are anonymized (`confirmedTeamsCount < maxTeams`) without fetching them, scans remaining full tournament snapshots with bounded concurrency, and returns matching teams with event/tournament info, live/final standing (when public), live/next match, optional full match list, and `anonymizedTournamentsSkipped` count. |
| `lookup_swiss_club` | `@pitcheetah/shared` (`findSwissClubs`) | `query`, optional `limit` (default `10`, max `25`) | Matching Swiss football clubs with official SFV club number and normalized `regionalAssociation` code (ready to pass into `search_tournaments`). |
| `get_sfv_category_eligibility` | `@pitcheetah/shared` (`sfv.ts`) | Optional `date` (`YYYY-MM-DD`, defaults to today), optional `sfvCategory`, optional `birthYear` | Official SFV season (`July 1 – June 30`) and eligible birth years (regular range + allowed `+1` playing-up year) for a category, all categories matching a `birthYear`, or the full category eligibility table when neither is provided. |

---

## 3. Transports, Caching, Hardening & Runtime Configuration

- **Remote HTTP Transport (Cloud Run — `mcp.pitcheetah.ch`)**:
  - Stateless **Streamable HTTP** endpoint at `POST /mcp` (returning `405` on unsupported `GET`/`DELETE`), `OPTIONS /mcp` CORS preflight, and `GET /health` liveness check.
  - Per-request fresh `McpServer` + `StreamableHTTPServerTransport` instance so Cloud Run scales cleanly to `0` (`min-instances=0`, `max-instances=2`, `256Mi` RAM) with zero shared session state between clients.
  - Runs under a dedicated zero-privilege GCP runtime service account (`mcp-runtime@pitcheetah.iam.gserviceaccount.com`) with zero Secret Manager, Firestore, or GCS write permissions.
  - Dedicated custom subdomain `mcp.pitcheetah.ch` routed via a second Firebase Hosting site (`pitcheetah-mcp`) rewriting `/**` to Cloud Run (`pitcheetah-mcp`, `europe-west6`) with Google-managed TLS at zero Load Balancer cost.
  - **Hardening**:
    - Per-IP rate limiting via `@fastify/rate-limit` (`RATE_LIMIT_MAX` requests/minute on `/mcp`, default `60`, exempting `/health`), returning HTTP `429` with `Retry-After` and a JSON-RPC error payload.
    - Configurable proxy hop trust (`TRUST_PROXY_HOPS`, default `0` locally, `1` behind Cloud Run ingress) so direct connections ignore spoofed `X-Forwarded-For` headers.
    - Security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Cache-Control: no-store` on `/mcp`), `256 KiB` body limit, and redacted structured logging.
- **Local Stdio Transport**:
  - Dedicated entrypoint (`dist/stdio.js` / `npm run start:stdio -w @pitcheetah/mcp`) for local testing with Claude Desktop, Cursor, or CLI clients.
- **Snapshot Caching**:
  - In-memory TTL cache (default `5000 ms`, aligned with `SNAPSHOT_CACHE_CONTROL = public, max-age=5`) with bounded entry count and single-flight request deduplication so concurrent or repeated tool calls stay fast without hammering GCS.
- **Environment Variables**:
  - `PORT` (default `8081` locally; `8080` in Cloud Run container)
  - `HOST` (default `127.0.0.1` locally; `0.0.0.0` in Cloud Run container)
  - `SNAPSHOT_BASE_URL` (required in production; defaults to `http://127.0.0.1:3000/snapshots` in local development)
  - `PUBLIC_WEB_BASE_URL` (default `https://pitcheetah.ch`)
  - `SNAPSHOT_CACHE_TTL_MS` (default `5000`)
  - `SNAPSHOT_FETCH_TIMEOUT_MS` (default `5000`)
  - `TRUST_PROXY_HOPS` (default `0` locally; `1` in Cloud Run)
  - `RATE_LIMIT_MAX` (default `60` requests/minute per IP on `/mcp`)
