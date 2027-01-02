# Technical Architecture & Implementation Plan — Pitcheetah MVP

> **Status**: Proposed Baseline (Aligned with [MVP Scope & Release Roadmap](./mvp-scope.md))  
> **Primary Region**: Google Cloud `europe-west6` (**Zurich, Switzerland** — Swiss data residency / nDSG)  
> **Cost Target**: Near-zero fixed infrastructure costs (**~CHF 0–5 / month** during 1–3 club Pilot MVP)

---

## 1. High-Level Architecture (100% Google Cloud + Brevo)

```mermaid
flowchart TB
    subgraph Clients["Clients (Browser / Mobile / Venue TV)"]
        PUB["Spectators, Parents & Venue TV<br/>(Zero Login · Auto-Polling 10–15 s)"]
        AUTH_USER["Unified Account Users<br/>(Organizers & Trainers)"]
        DESK["Matchday Desk Laptop<br/>(Scorekeeper & Speaker)"]
    end

    subgraph GCP["Google Cloud Platform — europe-west6 (Zurich)"]
        FH["Firebase Hosting<br/>(React + Vite SPA · Free SSL · /api/** Rewrite)"]
        CR["Google Cloud Run<br/>pitcheetah-api (Node.js 24 + TS + Fastify)<br/>min-instances = 0"]
        DB[("Firestore Enterprise<br/>MongoDB Compatibility<br/>(europe-west6)")]
        GCS["Cloud Storage Bucket<br/>Public Static JSON Snapshots<br/>(Cache-Control: max-age=5)"]
        SCHED["Cloud Scheduler<br/>Daily 03:00 CET (+3-month Event purge)"]
        SM["Secret Manager<br/>(Brevo Key, Session Secret, DB URI)"]
    end

    BREVO["Brevo Transactional API<br/>(DE Emails · 300/day Free)"]
    GHA["GitHub Actions CI/CD<br/>(OIDC Workload Identity)"]

    PUB -->|"Static SPA"| FH
    PUB -->|"Direct HTTPS GET<br/>(0 API / 0 DB reads)"| GCS

    AUTH_USER -->|"HTTPS + __session cookie"| FH
    DESK -->|"HTTPS + __session cookie"| FH
    FH -->|"/api/** rewrite"| CR

    CR -->|"MongoDB Driver"| DB
    CR -->|"Write-triggered<br/>privacy-stripped JSON"| GCS
    CR -->|"HTTPS REST"| BREVO
    CR -.->|"Secrets"| SM
    SCHED -->|"OIDC POST /api/internal/player-list-purges"| CR

    GHA -->|"Build & Deploy SPA"| FH
    GHA -->|"Build Container & Deploy"| CR
```

---

## 2. Low-Cost Infrastructure Guardrails (~CHF 0–5 / Month)

| Component | Service & Config | Expected Pilot Cost | Cost Guardrail |
|---|---|---|---|
| **Frontend + Reverse Proxy** | **Firebase Hosting** (`europe-west6` rewrite for `/api/**`) | **CHF 0** (Free tier: 10 GB storage, 360 MB/day) | No GCP External HTTPS Load Balancer (~CHF 20/mo saved!) |
| **Backend API** | **Cloud Run** (`europe-west6`, 512 MiB RAM, 1 vCPU, `min-instances=0`, `max-instances=2`, concurrency=80) | **CHF 0–1 / mo** (Always-Free tier credit) | Never set `min-instances >= 1`; no VPC Connector or Cloud NAT (~CHF 30/mo saved!) |
| **Database** | **Firestore Enterprise (MongoDB compatibility)** (`europe-west6`) | **CHF 0** (Daily Free Tier: 1 GiB, 50k Read Units/d, 40k Write Units/d) | Spectators never touch DB; only write/admin traffic hits Firestore |
| **Public Result Snapshots** | **Google Cloud Storage** (`europe-west6`, public read, JSON ~10–30 KB) | **< CHF 1 / tournament weekend** | Gzipped JSON + `Cache-Control: public, max-age=5`; write-triggered only |
| **Daily Privacy Purge** | **Cloud Scheduler** (1 daily job at 03:00 CET) | **CHF 0** (3 free jobs/month) | OIDC auth directly to Cloud Run |
| **Container Registry** | **Artifact Registry** (`europe-west6`) | **CHF 0** (< 0.5 GB free tier) | [Tracked cleanup policy](../infra/artifact-registry-cleanup-policy.json): keep the newest 3 versions per image package; delete older versions after a 1-day grace period |
| **Secrets** | **GCP Secret Manager** (3–4 secrets) | **CHF 0** (6 active secret versions free) | Keep active versions pruned |
| **Transactional Email** | **Brevo** (existing account, REST API v3) | **CHF 0** (300 emails/day free) | Use native Node 24 `fetch` (zero heavy SDK) |
| **CI/CD** | **GitHub Actions** | **CHF 0** (2,000 min/month free) | Separate verify, build and OIDC deployment jobs |

> **Pilot Budget Alert**: Configure a **GCP Billing Budget Alert** for CHF 20/month with notifications at 50%, 75%, 90%, and 100% of the budget. Budget notifications are not a spending cap. Cap each Cloud Run service at `--max=2` and keep `--min=0`.

### Browser Security Headers & Startup Logging

- Firebase Hosting serves the SPA with an enforced Content Security Policy: same-origin scripts and connections, same-origin/Google Fonts styles and fonts, and same-origin/data images. Keep framing, plugin content, and base URL restrictions enforced. Add `Strict-Transport-Security: max-age=31536000` to hosted responses; do not include subdomains without confirming every subdomain is HTTPS-only.
- API and MCP process startup failures log only the error type, not the full error message or attached configuration values.

---

## 3. Monorepo Structure

We reuse the existing pure TypeScript domain engine (`src/domain/`) across both Frontend and Backend so schedule generation, standings calculation, tiebreakers, round locking, and SFV birth-year rules remain a **single source of truth**:

```text
pitcheetah/
├── package.json                  # npm workspaces ("packages/*", "apps/*")
├── firebase.json                 # Firebase Hosting SPA + /api/** -> Cloud Run (europe-west6)
├── docker-compose.yml            # Local MongoDB 8 + optional Mailpit for local dev
├── .github/
│   └── workflows/
│       ├── ci.yml                # PR checks: typecheck, unit & API tests, build
│       └── deploy.yml            # Main branch: deploy Cloud Run API + Firebase Hosting
├── packages/
│   └── shared/                   # Shared pure TypeScript domain logic, Zod schemas & externalized rule templates
│       ├── rule-templates/       # Externalized declarative JSON templates (event/default.json, tournaments/*.json)
│       └── src/
│           ├── domain/           # Moved from current src/domain/ (sfv, schedule, standings, rounds, planner, regulations, privacy, types)
│           ├── schemas/          # Zod request/response & snapshot contracts
│           └── index.ts
├── apps/
│   ├── web/                      # Existing React + Vite + Plain CSS frontend (migrated from TournamentStore to API + Snapshot polling)
│   │   ├── src/
│   │   │   ├── api/              # Typed HTTP client (/api/**) + Snapshot fetcher (GCS URL + 10–15s polling)
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   └── i18n/             # German (DE) only in MVP (FR/EN removed to keep maintenance lean)
│   │   └── vite.config.ts
│   ├── mcp/                      # Standalone Read-Only Public MCP Server (mcp.pitcheetah.ch · Cloud Run + local stdio)
│   │   ├── Dockerfile            # Multi-stage alpine image (Node.js 24, zero DB/API secrets)
│   │   └── src/
│   │       ├── config.ts         # Env validation via Zod (SNAPSHOT_BASE_URL, PUBLIC_WEB_BASE_URL, TTL)
│   │       ├── snapshots.ts      # Safe-ID snapshot fetcher with 5 s TTL cache & single-flight dedup
│   │       ├── tools/            # 8 read-only public snapshot & SFV reference MCP tools
│   │       ├── server.ts         # Fastify + Streamable HTTP (/mcp) + /health
│   │       └── stdio.ts          # Local stdio MCP transport entrypoint
│   └── api/                      # Node.js 24 + TypeScript + Fastify backend (Cloud Run)
│       ├── Dockerfile            # Multi-stage alpine image (~45 MB, fast cold start)
│       └── src/
│           ├── server.ts         # Fastify bootstrap, Zod type provider, cookies, helmet, rate-limit
│           ├── config.ts         # Env validation via Zod
│           ├── db/               # Official MongoDB driver connection, collections & indexes
│           ├── auth/             # Unified Account auth (scrypt + __session cookie) + Shared Desk auth
│           ├── services/
│           │   ├── snapshots.ts  # Write-triggered privacy-stripped JSON publisher (GCS + local dev fallback)
│           │   ├── email.ts      # Brevo REST API client + German (DE) transactional email templates
│           │   ├── purge.ts      # +3-month automatic Event-data purge & manual player-list purge
│           │   └── activity.ts   # Event Activity Log (Ereignisliste) writer
│           └── routes/
│               ├── auth.ts
│               ├── trainer.ts    # Saved teams, master squads, team registration, player lists, receipt data
│               ├── organizer.ts  # Events, tournaments, day planner, registrations, groups/schedule, rules, overrides
│               ├── desk.ts       # Shared Desk login, Scorekeeper round/match mutations, Speaker read-only endpoints
│               └── internal.ts   # OIDC-protected Cloud Scheduler jobs (3-month Event-data purge)
└── specs/                        # All functional, UI, state-machine, MVP & architecture specs
```

---

## 4. Database Design (Firestore Enterprise — MongoDB Compatibility)

Using the official `mongodb` Node.js driver against **Firestore with MongoDB compatibility** (`europe-west6`), keeping documents clean, bounded, and privacy-separated:

Required MongoDB-compatible indexes are provisioned by the GitHub Actions deployment workflow before Cloud Run is updated. Firestore index builds are long-running operations and can take several minutes even for an empty database, so the API connects to the database at startup without trying to create indexes. The workflow creates missing indexes asynchronously and waits until all required indexes are ready before deployment.

| Collection | Purpose & Key Fields | Key Indexes |
|---|---|---|
| `users` | **Unified Account** (`_id`, `email` unique lowercase, `passwordHash`, `firstName`, `lastName`, `name` derived `"firstName lastName"`, `phone`, `defaultClubName`, optional disambiguating `defaultClubSfvClubNumber`, `emailVerified`, `platformAdmin`, `canCreateEvents`, `resetTokenHash`, `resetExpiresAt`, `savedTeams[]` with `masterPlayers[]`, `createdAt`, `updatedAt`) | `{ email: 1 }` (unique), `{ createdAt: -1, _id: 1 }`, `{ platformAdmin: 1, name: 1 }` |
| `account_deletion_requests` | **Account Deletion & Role Handover (`UC-33`)** (`_id`, `userId` unique, `status: PENDING_HANDOVERS`, `handovers[]`: `{ id, role, scopeType, scopeId, scopeName, successorEmail, status: PENDING \| ACCEPTED, acceptedByUserId?, acceptedAt?, tokenHash, expiresAt }`, `createdAt`, `updatedAt`) | `{ userId: 1 }` (unique), `{ "handovers.tokenHash": 1 }` |
| `events` | **Parent Event** (`_id`, `name`, `clubName`, `regionalAssociation`, `venue`, `description`, `contactEmail`, `contactEmailVerified`, `tournamentDays[]`, `startDate`, `endDate`, `dayStartTime`, `dayEndTime`, `defaultEntryFeeChf`, `published`, `registrationOpensAt`, `registrationClosesAt`, `organizerUserIds[]`, `organizerEmails[]`, `sharedDesk: { eventCode, passwordHash, tokenVersion }`, `regulations`, `playerListsPurgedAt`, `createdAt`, `updatedAt`) | `{ published: 1, startDate: 1 }`, `{ organizerUserIds: 1 }`, `{ "sharedDesk.eventCode": 1 }` (unique) |
| `organizer_invitations` | **Pending Co-Organizer Invitations** (`_id`, `eventId`, `email` lowercase, `tokenHash`, `invitedByUserId`, `status: PENDING \| ACCEPTED \| REVOKED`, `expiresAt`, `createdAt`, `acceptedAt`) | `{ eventId: 1, status: 1 }`, `{ tokenHash: 1 }` (unique) |
| `pilot_invitations` | **Pilot Event-Creation Invitations** (`_id`, `email` lowercase, `tokenHash`, `invitedByUserId`, `status: PENDING \| ACCEPTED \| REVOKED`, `expiresAt`, `createdAt`, `acceptedAt`) | `{ status: 1, createdAt: -1 }`, `{ tokenHash: 1 }` (unique), `{ email: 1, status: 1 }` |
| `platform_admin_audit` | **Platform Admin Audit Records** (`_id`, `actorUserId`, `action`, `targetUserId?`, `invitationId?`, `createdAt`; no player data) | `{ createdAt: -1 }`, `{ actorUserId: 1, createdAt: -1 }` |
| `email_verifications` | **Email Verification Tokens** (`_id`, `purpose: ACCOUNT \| EVENT_CONTACT \| TEAM_COACH`, `targetId`, `email` lowercase, `tokenHash`, `expiresAt`, `verifiedAt`, `createdAt`) | `{ tokenHash: 1 }` (unique), `{ purpose: 1, targetId: 1 }` |
| `tournaments` | **Age-Group Tournament** (`_id`, `eventId`, `customName`, `sfvCategory`, `strengthLevels[]`, `date`, `startTime`, `maxTeams`, `confirmedTeamsCount`, `groupCount`, `fieldCount`, `playersOnPitch`, `maxSquadSize`, `withReferee`, `entryFeeChf`, `playingMode`, `includeLowerPlacementGames`, `playTimeMinutes`, `pauseMinutes`, `tiebreakers[]`, `showScoresPublicly`, `playerListRequired`, `schedulePublished`, `registrationOpen`, `registrationStatus`, `activeRoundIndex`, `rules`, `groups[]`, `matches[]`, `updatedAt`) | `{ eventId: 1, date: 1, startTime: 1 }` |
| `registrations` | **Team Registration & Private Player List** (`_id`, `eventId`, `tournamentId`, `submitterUserId`, `clubName`, `teamName`, `trainerName`, `trainerEmail`, `trainerEmailVerified`, `trainerPhone`, `registeredByName`, `registeredByEmail`, `status`, `createdAt`, `players[]` *(strictly private: `firstName`, `lastName`, `dateOfBirth`, `jerseyNumber` — entire Event data deleted at +3 months)*) | `{ tournamentId: 1, status: 1 }`, `{ eventId: 1 }`, `{ submitterUserId: 1 }`, `{ trainerEmail: 1 }` |
| `activity_logs` | **Event Activity Log (*Ereignisliste*)** (`_id`, `eventId`, `tournamentId`, `type`, `detail`, `emailSentTo`, `actionLink`, `createdAt`) | `{ eventId: 1, createdAt: -1 }` |
| `event_surveys` | **Post-Tournament Trainer Survey (`UC-30`)** (`_id` = `eventId`, `eventId`, `status: DRAFT \| OPEN \| CLOSED`, `config` *(default question toggles + 0..3 custom questions)*, `sentAt`, `closesAt`, `closedAt`, `purgedAt`, `invitedCount`, `createdAt`, `updatedAt`) | `_id` (Event-scoped 1:1) |
| `survey_invitations` | **Single-Use Coach Survey Tokens (`UC-30`)** (`_id`, `eventId`, `tokenHash`, `recipientEmail`, `eligibleTournamentIds[]`, `submitted: boolean`; zero `submittedAt` to prevent timing correlation; deleted on manual purge & +3-month Event purge) | `{ tokenHash: 1 }` (unique), `{ eventId: 1, submitted: 1 }` |
| `survey_responses` | **Decoupled Anonymous Survey Responses (`UC-30`)** (`_id`, `eventId`, `tournamentIds[]`, `overallSatisfaction`, optional ratings, `returnNextYear`, optional comments, `customAnswers[]`, optional opt-in `followUpContact`; zero `invitationId`, `registrationId`, `userId`, `recipientEmail`, or submission timestamp; deleted on manual purge & +3-month Event purge) | `{ eventId: 1 }` |
| `event_shift_configs` | **Event Volunteer Shift Config (`UC-22`)** (`_id` = `eventId`, `eventId`, `shiftSignupOpen`, `shiftSignupToken`, `shiftSignupTokenHash`, `volunteersPurgedAt`, `createdAt`, `updatedAt`) | `{ shiftSignupTokenHash: 1 }` (unique) |
| `shift_tasks` | **Volunteer Shift Tasks / Aufgaben (`UC-22`)** (`_id`, `eventId`, `title`, optional `category`, `location`, `instructions`, optional `contact`, `assignmentMode`, `defaultArrivalOffsetMinutes`, `sortOrder`, `createdAt`, `updatedAt`) | `{ eventId: 1, sortOrder: 1 }` |
| `shifts` | **Volunteer Shifts / Schichten (`UC-22`)** (`_id`, `eventId`, `taskId`, `date`, `startTime`, `endTime`, `arrivalTime`, `headcountNeeded`, optional `tournamentId`, optional `note`, `createdAt`, `updatedAt`) | `{ eventId: 1, date: 1, startTime: 1 }`, `{ taskId: 1, date: 1, startTime: 1 }` |
| `shift_assignments` | **Volunteer Shift Assignments (`UC-23`–`UC-25`)** (`_id`, `eventId`, `taskId`, `shiftId`, `volunteerName`, `volunteerEmail` lowercase, optional `volunteerPhone`, optional `clubTeamAffiliation`, `source`, `status`, optional `expiresAt`, optional `verificationTokenHash`, optional `confirmedAt`, `createdAt`, `updatedAt`; deleted on manual volunteer purge, draft Event deletion & +3-month Event purge) | `{ eventId: 1, status: 1 }`, `{ shiftId: 1, status: 1 }`, `{ volunteerEmail: 1, status: 1 }`, `{ verificationTokenHash: 1 }` (sparse) |
| `volunteer_access_tokens` | **Per-Event Volunteer Personal Shift Tokens (`UC-23`–`UC-25`)** (`_id`, `eventId`, `email` lowercase, `token`, `tokenHash`, `createdAt`; reused across all shifts for the same email/Event; deleted on manual volunteer purge & +3-month Event purge) | `{ tokenHash: 1 }` (unique), `{ eventId: 1, email: 1 }` (unique) |
| `oauth_clients` | **OAuth 2.1 Public PKCE Clients (`Proposed v21`)** (`_id` = `clientId`, `clientName`, `redirectUris[]`, `grantTypes[]`, `responseTypes[]`, `tokenEndpointAuthMethod: "none"`, `createdAt`) | `_id` |
| `oauth_authorization_codes` | **Single-Use OAuth 2.1 Auth Codes (`Proposed v21`)** (`_id`, `codeHash` unique, `clientId`, `userId`, `redirectUri`, `codeChallenge`, `scopes[]`, `resource`, `expiresAt` (5-min TTL), `usedAt`, `createdAt`) | `{ codeHash: 1 }` (unique), `{ expiresAt: 1 }` |
| `oauth_grants` | **Revocable OAuth 2.1 User Grants & Rotating Refresh Tokens (`Proposed v21`)** (`_id` = `grantId`, `userId`, `clientId`, `clientName`, `scopes[]`, `resource`, `refreshTokenHash` unique, `previousRefreshTokenHashes[]` for reuse detection, `revokedAt`, `lastUsedAt`, `expiresAt` (30-day TTL), `createdAt`) | `{ userId: 1, revokedAt: 1 }`, `{ refreshTokenHash: 1 }` (unique) |

### Child Privacy Guarantee in Data Modeling
- Close roster writes before clearing an Event or disabling collection. Change the write revision on affected registrations, including empty rosters, so that writes authorized under the previous policy cannot complete afterward. Retry interrupted operations without exposing players.
- Private `players[]` (containing `dateOfBirth`) live **exclusively** in the `registrations` collection — never copied into `tournaments` or `events`.
- **Speaker API** (`GET /api/desk/tournaments/:id/rosters`) explicitly projects `{ jerseyNumber, firstName, lastName }` and **strips `dateOfBirth`** at the query/DTO layer.
- **Public Snapshot Publisher** never reads `players[]` at all.
- **+3-Month Event Purge** permanently deletes all data belonging to the completed Event, including registrations, player lists, schedules, results, and public snapshots. The purge must be idempotent and record a minimal non-personal completion marker for operations/audit where needed.

---

## 5. Static Public Result Snapshots (Zero-DB Spectator Reads)

### Snapshot Files in GCS Bucket (`pitcheetah-snapshots-<env>`)

| Object Path | Consumer Pages | Regenerated Whenever... |
|---|---|---|
| `snapshots/directory.json` | `UI-01` Public Directory | Any published Event is published/unpublished/edited, or any Tournament status/date/capacity changes |
| `snapshots/events/{eventId}.json` | `UI-02` Public Event Overview, `UI-04` *Turnierreglement* & PDF | Event details, description, regulations, registration window, or child tournament metadata/capacity/status changes |
| `snapshots/tournaments/{tournamentId}.json` | `UI-03` Public Tournament Detail & Live, `UI-05` Venue TV Display | API startup backfill for all published Events (generates and persists a `maxTeams` placeholder schedule first if missing), parent Event publication or registration window update, Tournament details/rules/registration state or team assignments changed, schedule generated/published, group assignment updated, match started/scored/finished, round advanced, tie resolved, forfeit recorded, or `showScoresPublicly` toggled |

### Snapshot Contract & Privacy Rules
- Removal succeeds only after storage confirms deletion or absence. Retain enough state to retry incomplete cleanup and refresh affected indexes even after a partial failure. Report errors to the caller and avoid counting failed deletions.
- **Write-Triggered Publication**: Inside the Fastify route handler (immediately after the MongoDB write succeeds), `publishTournamentSnapshot(tournamentId)` / `publishEventAndDirectorySnapshots(eventId)` computes the clean JSON using `@pitcheetah/shared` (`computeGroupStandings`, `computeFinalTournamentStandings`, etc.) and uploads it to GCS with:
  - `Content-Type: application/json; charset=utf-8`
  - `Cache-Control: public, max-age=5, stale-while-revalidate=10`
  - `Content-Encoding: gzip` *(optional — keeps each snapshot ~2–5 KB!)*
- **Server-Side Score Hiding**: When `tournament.showScoresPublicly === false`, `regularScore`, `penaltyScore`, `groupStandings`, and `finalStandings` are **omitted from the snapshot JSON itself** (not merely hidden in React CSS).
- **Local Development Fallback**: When `SNAPSHOT_STORAGE=local` (in dev), the API writes the exact same JSON files to a local folder served statically by Fastify at `/snapshots/*`, keeping dev and prod behavior identical.
- **Frontend Polling**: `UI-03` and `UI-05` poll `GET <SNAPSHOT_BASE_URL>/tournaments/{id}.json` every **12 seconds** (pausing automatically when `document.hidden === true` on mobile to save battery & bandwidth, resuming immediately on tab focus).

---

## 6. Authentication & Session Design (Firebase Hosting Compatible)

> **Critical Firebase Hosting Constraint**: Firebase Hosting rewrites to Cloud Run strip every cookie **except `__session`**.

- **Unified Account Session**:
  - Passwords hashed with Node.js built-in `crypto.scrypt` + random 16-byte salt (zero native C++ build dependencies).
  - Signed JWT (HMAC-SHA256 via `jose`, 7-day maximum lifetime) stored in cookie **`__session`** with `HttpOnly; Secure; SameSite=Lax; Path=/`.
  - Validate revocable account sessions on every authenticated route including organizer access to the desk. Logout revokes the current user session. Password reset atomically consumes the valid reset token, changes the password and invalidates all previous account sessions. Reject legacy sessions without revocation support on rollout. Store up to 32 active random session IDs per account. Creating a session must still match the password hash checked during authentication.
  - All `/api/**` responses include `Cache-Control: private, no-store` so Firebase Hosting never caches authenticated API responses.
- **Shared Desk Session**:
  - `POST /api/desk-sessions` validates `eventCode` + `password` against `events.sharedDesk`.
  - Issues a scoped Desk JWT (`{ typ: 'desk', eventId, tokenVersion }`) inside `__session`. Rotating the desk credentials (`PUT /api/organizer/events/{eventId}/desk-credentials`) increments `tokenVersion`, immediately invalidating all previous desk laptops.
- **CSRF Protection**:
  - `SameSite=Lax` + custom header check (`X-Requested-With: pitcheetah`) on all state-changing `POST/PUT/PATCH/DELETE` requests.

---

## 7. Core REST API Surface (MVP)

> **Full API Specification & Review Gate**: See [specs/api/README.md](./api/README.md) and [specs/api/openapi.yaml](./api/openapi.yaml) for the complete OpenAPI 3.1 contract (including Public Snapshot JSON schemas). The root OpenAPI file composes path items from `specs/api/paths/`, split into public snapshots, identity, private role workspaces, and operations. Every implementation phase starts with user review and approval of the corresponding API spec before backend code is written.

| Group | Key Endpoints *(Strictly Resource-Oriented REST)* | Auth |
|---|---|---|
| **Identity & Sessions** | `POST /api/users`, `GET/PATCH /api/users/me`, `GET /api/users/me/shifts`, `PATCH /api/users/me/shifts/{assignmentId}`, `POST /api/sessions`, `DELETE /api/sessions/current`, `POST /api/email-verification-requests`, `POST /api/email-verifications`, `POST /api/password-reset-requests`, `POST /api/password-resets`, Co-Organizer and Pilot Invitation preview/acceptance, Account Deletion & Handover (`/api/users/me/account-deletion-impact`, `/api/users/me/account-deletion-requests`, `/api/account-deletion-handover-acceptances`) | Public / Unified Session |
| **Pilot Platform Administration** | `/api/platform-admin/pilot-invitations`, `/api/platform-admin/users`, `GET /api/platform-admin/users/{userId}`, `/api/platform-admin/users/{userId}/platform-admin` | Platform Admin session only; paginated; excludes phone and player data |
| **Trainer Workspace** | `GET/POST/PATCH/DELETE /api/trainer/teams`, `POST/PATCH/DELETE /api/trainer/teams/{teamId}/players`, `POST /api/events/{eventId}/registrations`, `GET/PATCH /api/trainer/registrations/{registrationId}`, `POST /api/trainer/registrations/{registrationId}/cancellation`, `PUT /api/trainer/registrations/{registrationId}/players` *(CONFIRMED/PAID only)*, `GET /api/trainer/registrations/{registrationId}/receipt` | Verified Unified Session |
| **Organizer Events** | `GET/POST /api/organizer/events`, `GET/PATCH/DELETE /api/organizer/events/{eventId}` *(DELETE for `PRIVATE` drafts only)*, `PUT/DELETE /api/organizer/events/{eventId}/publication`, `POST /api/organizer/events/{eventId}/organizer-invitations`, `DELETE /api/organizer/events/{eventId}/organizer-invitations/{invitationId}`, `DELETE /api/organizer/events/{eventId}/organizers/{userId}`, `PUT /api/organizer/events/{eventId}/desk-credentials`, `GET /api/organizer/events/{eventId}/activities`, `DELETE /api/organizer/events/{eventId}/player-lists`, `GET/PUT/PATCH /api/organizer/events/{eventId}/survey`, `POST /api/organizer/events/{eventId}/survey/invitations`, `DELETE /api/organizer/events/{eventId}/survey/responses` | Verified Unified Session (Event Organizer) |
| **Feedback Survey** | `POST /api/survey-invitation-previews`, `POST /api/survey-responses` | Unauthenticated single-use token in JSON body (IP rate-limited) |
| **Organizer Shifts** | `GET/PATCH /api/organizer/events/{eventId}/shift-plan`, `PUT /api/organizer/events/{eventId}/shift-plan/signup-token`, `DELETE /api/organizer/events/{eventId}/shift-plan/volunteers`, `POST /api/organizer/events/{eventId}/shift-tasks`, `PATCH/DELETE /api/organizer/events/{eventId}/shift-tasks/{taskId}`, `POST /api/organizer/events/{eventId}/shifts`, `PATCH/DELETE /api/organizer/events/{eventId}/shifts/{shiftId}`, `POST /api/organizer/events/{eventId}/shifts/{shiftId}/assignments`, `DELETE /api/organizer/events/{eventId}/shift-assignments/{assignmentId}` | Verified Unified Session (Event Organizer) |
| **Volunteers** | `POST /api/volunteer-shift-boards`, `POST /api/volunteer-signups`, `POST /api/volunteer-signup-verifications`, `POST /api/volunteer-personal-shifts`, `POST /api/volunteer-personal-shifts/confirmations` | Unauthenticated token in JSON body (optional verified session on self-signup; IP rate-limited) |
| **Organizer Tournaments** | `POST /api/organizer/events/{eventId}/tournaments`, `PATCH/DELETE /api/organizer/tournaments/{tournamentId}`, `GET/POST /api/organizer/tournaments/{tournamentId}/registrations`, `PATCH /api/organizer/registrations/{registrationId}`, `PUT /api/organizer/registrations/{registrationId}/players`, `PUT /api/organizer/tournaments/{tournamentId}/schedule`, `PUT /api/organizer/tournaments/{tournamentId}/schedule/publication`, `PUT /api/organizer/tournaments/{tournamentId}/groups`, `PATCH /api/organizer/tournaments/{tournamentId}/groups/{groupId}`, `PATCH /api/organizer/tournaments/{tournamentId}/matches/{matchId}` | Unified Session (Event Organizer) |
| **Matchday Desk** | `POST /api/desk-sessions`, `DELETE /api/desk-sessions/current`, `GET /api/desk/event`, `GET /api/desk/tournaments/{tournamentId}`, `PATCH /api/desk/tournaments/{tournamentId}/rounds/{roundIndex}`, `PATCH /api/desk/tournaments/{tournamentId}/matches/{matchId}`, `GET /api/desk/tournaments/{tournamentId}/rosters` *(no DOB!)* | Shared Desk Session (or Event Organizer) |
| **Internal Jobs** | `POST /api/internal/player-list-purges` | Cloud Scheduler OIDC Token |

---

## 8. Transactional Emails via Brevo (MVP — German `DE`)

Called via native `fetch('https://api.brevo.com/v3/smtp/email', ...)` with `api-key` from Secret Manager (and logged to console / Mailpit in local dev):

1. **Konto bestätigen** (`UC-01` email verification)
2. **Passwort zurücksetzen** (`UC-01` self-service password reset)
3. **Pilot-Zugang-Einladung** (`UC-32` organizer pilot invitation link)
4. **Co-Organisator-Einladung** (`UC-05` invite link)
5. **Rollenübergabe bei Kontolöschung** (`UC-33` handover acceptance link)
6. **Anmeldung eingegangen / Warteliste** (`UC-08` confirmation to submitter & distinct coach)
7. **Anmeldestatus aktualisiert** (`UC-10` Confirmed / Promoted from Waitlist / Paid / Cancelled)
8. **Team-Abmeldung durch Trainer** (`UC-11` self-cancellation notification to Event Organizers)
9. **Turnier-Feedback-Umfrage** (`UC-30` one-shot Event-wide personalized single-use `/survey#token=...` link to deduplicated verified participating Team Coaches)
10. **Helfereinsatz & Schichten** (`UC-22`–`UC-25` Brevo emails with base64 `.ics` calendar attachments: direct assignment email with `/my-shifts#token=...`, guest 30-min self-signup verification email with `/shifts/verify#token=...`, confirmed self-signup email with combined `.ics` + `/my-shifts#token=...`, and optional shift update / removal / cancellation notices)

---

## 9. CI/CD Pipeline (GitHub Actions)

1. **`ci.yml` (on every Pull Request)**:
   - Node 24 + `npm ci`. Use patched, Node 24-compatible MongoDB and Zod releases and test tooling. Check the full lockfile and production dependencies for high and critical advisories.
   - Run `packages/shared` unit tests, `apps/api` integration tests (against GitHub Actions MongoDB service container), and `apps/web` Vitest + TypeScript + Vite build.
2. **`deploy.yml` (on push to `main`)**:
   - This is the only path that deploys application code. Production deployment is not run manually from a developer workstation.
   - Authenticate to GCP via **Workload Identity Federation (OIDC)** *(zero long-lived JSON keys)*, restricted to the production deployment workflow and environment on the `main` branch of this repository.
   - Build & push `apps/api` Docker image to Artifact Registry (`europe-west6`) → deploy to Cloud Run (`--region=europe-west6 --min=0 --max=2 --memory=512Mi`).
   - Build `apps/web` with production `VITE_SNAPSHOT_BASE_URL` → deploy to Firebase Hosting (`firebase deploy --only hosting`).

The Artifact Registry cleanup policy is provisioned separately from the application deploy workflow because its GitHub deploy identity only has image-writer access. Apply the tracked policy with an authorized provisioner when creating or changing the repository policy:

```bash
gcloud artifacts repositories set-cleanup-policies pitcheetah \
  --project=pitcheetah \
  --location=europe-west6 \
  --policy=infra/artifact-registry-cleanup-policy.json \
  --no-dry-run
```

Applying cleanup policies requires `artifactregistry.repositories.update`; Artifact Registry's service agent performs eligible deletions. Cleanup runs in the background and may take about one day to take effect.

---

## 10. Phased Implementation Plan

```mermaid
flowchart LR
    P1["Phase 1: Monorepo &<br/>Backend Foundation<br/>(Shared + Fastify + MongoDB + Auth)"]
    P2["Phase 2: Event Setup,<br/>Registrations & Brevo<br/>(Organizer + Trainer APIs)"]
    P3["Phase 3: Schedule, Matchday<br/>& GCS Snapshots<br/>(Desk + Polling + Purge Job)"]
    P4["Phase 4: Frontend Migration<br/>(Replace localStorage with<br/>API + Snapshot Polling)"]
    P5["Phase 5: GCP Provisioning,<br/>GitHub Actions & Pilot QA"]

    P1 --> P2 --> P3 --> P4 --> P5
```

| Phase | Deliverables | Verification Gate |
|---|---|---|
| **Phase 1 — Monorepo & Backend Core** | Convert repo to npm workspaces (`packages/shared`, `apps/web`, `apps/api`); move `src/domain/` into `packages/shared`; scaffold Fastify + MongoDB driver + `docker-compose.yml` + Unified Account Auth (`__session` cookie) + Brevo client (with dev mock) | Existing 60 frontend/domain tests still pass + new API auth integration tests pass against local MongoDB |
| **Phase 2 — Events, Tournaments & Registrations API** | Implement Organizer Event/Tournament/Day-Planner/Regulations/ActivityLog endpoints + Trainer Saved Teams/Master Squads/Registration/Player-List/Receipt endpoints + SFV age check & capacity guards | Full API integration test suite covering `UC-01` – `UC-12b` |
| **Phase 3 — Schedule, Matchday & Snapshot Engine** | Implement Group DnD/Schedule publish, Shared Desk login, round-locked Scorekeeper, Speaker roster projection (zero DOB!), Tiebreaker/Forfeit, Write-Triggered Snapshot publisher (GCS + local dev), and daily +3-month Event data purge endpoint | Integration tests verifying Snapshot JSON privacy (0 DOBs, score hiding respected) & round-lock invariants |
| **Phase 4 — Frontend Migration to Real Backend** | Replace `localStorage` `TournamentStore` with **TanStack Query (`@tanstack/react-query`)** + 12 s GCS Snapshot polling on `UI-01`–`UI-05` *(no Redux/Zustand global client store — filters/tabs live in URL `searchParams` / local `useState`, locale in `I18nContext`)*; unify Organizer & Trainer login UX; lock MVP scope (`DE`, zero guest tokens/Magic Links) | End-to-end smoke flow (Create Event → Add Tournament → Register Team → Publish Schedule → Score Matches → Live Public & TV Snapshot updates) |
| **Phase 5 — GCP Setup, CI/CD & Pilot Go-Live** | Provision GCP project (`europe-west6` Firestore Enterprise, GCS bucket with CORS, Cloud Run, Firebase Hosting, Cloud Scheduler, Secret Manager, Artifact Registry cleanup, Billing Alerts); add `.github/workflows/ci.yml` & `deploy.yml`; dry-run with pilot club | Live HTTPS deployment on custom domain, Brevo SPF/DKIM verified, load-test 500 concurrent snapshot polls with 0 DB reads |

## Frontend component architecture (apps/web)

Four layers organize React screens. Layout is a separate composition concern.
Arrows show allowed dependencies. The app root wires routing and providers.

```mermaid
flowchart TD
  Pages --> Features
  Pages --> Layout
  Pages --> Domain
  Pages --> UI
  Layout --> Features
  Layout --> Domain
  Layout --> UI
  Features --> Domain
  Features --> UI
  Domain --> UI
  Pages --> API
  Features --> API
  Layout --> API
  API --> Shared
  Domain --> Shared
  Features --> Shared
  Pages --> Shared
```

- Pages read route parameters, handle access, loading and error states and compose sections.
- Features own workflows, mutations and form drafts. Import another feature only through its root index.ts. Keep the dependency graph acyclic.
- Layout contains shells and global banners. A banner can open an auth feature.
- Domain views receive data and callbacks and may use localization and shared domain functions. The legacy TournamentFormFields view may import CreateTournamentInput as a type until extracted. Keep transport types out of new views.
- [UI primitives](ui/design-system.md) have no business dependencies. Shared domain logic belongs in packages/shared/src/domain.
- Use api/queries.ts for TanStack Query hooks and api/client.ts for HTTP. Keep query keys stable, invalidate or update affected data after mutations and centralize polling. Keep server entities in the query cache. Local drafts may diverge explicitly while editing.
- Put shareable navigation in URL parameters. Keep transient state local and model complex transitions with a reducer or focused hook. Compute derived values from inputs. Keep personal data out of URLs, logs and query keys.

### Change policy

| Production file | Target lines | Maximum |
| --- | ---: | ---: |
| Route page | 100 | 200 |
| UI primitive or custom hook | 150 | 250 |
| Layout, domain or feature component | 200 | 300 |

Count nonblank, noncomment lines with ESLint. Exclude tests and data files. Existing oversize files have individual ceilings. Lower each ceiling after shrinking a file and delete it once compliant. Split by responsibility. Characterize critical behavior before extraction and cover transitions, failures and privacy boundaries in regression tests.

### Organizer tournament management

TournamentManagePage owns route parameters, authentication and event lookup, and wraps `TournamentManage` in the persistent `OrganizerEventRail` layout (`components/layout`) so Organizers can switch directly between Event sections and individual Tournaments. The tournament-manage feature owns the header, selected inner horizontal tab, shared mutation feedback and six tab sections for registrations, private player lists, tournament format, group assignment & schedule preview, rules, and matchday control. Keep drafts across tab changes within a tournament and reset them when the tournament changes. Keep manual registration, coach editing and irreversible player-list purge in separate dialogs. Share the schedule projection between group assignment & schedule preview and matchday control. Preserve the existing API calls, query invalidation, capacity restrictions and confirmation steps.

### Tournament creation wizard

Keep event lookup, persistence and navigation to the day planner in AddTournamentWizardPage. The tournament-wizard feature owns a reducer for draft edits, template selection, navigation and successive creations. Derive the available steps from the template and valid group counts. Preserve manual names when going back to change strength levels. A copied tournament requires confirmation and starts without a date or kickoff. Keep scheduling previews separate from persisted data and use the same shared calculations for steps and inline review. Category and review screens must omit eligibility years.

### Organizer event workspace

EventWorkspacePage resolves access and derives the selected section from the URL. Unknown sections open the overview. Changing sections replaces only the tab parameter. Both `EventWorkspacePage` and `TournamentManagePage` share the persistent `OrganizerEventRail` (`components/layout`, composed over the agnostic `WorkspaceSidebarLayout` primitive in `components/ui`), displaying the `ANLASS` section links and a 1-click `TURNIERE (N)` switcher without duplicating the `PageHeader` banner. Keep the planner, overview action dashboard (pure projection model + KPI strip, phase-aware action queue, and compact tournament readiness matrix), activity log, regulations, survey, settings (`Einstellungen`), and access (`Zugänge`) in features/event-workspace. Fetch activities and survey data only while their section is active (overview fetches survey summary lazily only once all non-cancelled Tournaments are `FINISHED`). Preserve the log filter, unsaved settings/regulation edits, pending invite input, and temporary desk credentials across section changes. Reset local state, including temporary desk credentials, when the event changes. Keep publication gated by verified contact details and retain the existing registration checks on withdrawal.

The Event workspace registration queue combines per-Tournament registration queries, groups entries by Tournament, and supports batch confirmation of selected `PENDING` registrations. Keep capacity enforcement on the server per Tournament and present partial batch results without hiding rejected registrations.

The Event workspace also includes the **Feedback Survey** (`survey`) tab (`UC-30`) in `features/event-workspace` (fetched only while active), allowing Organizers to configure and preview the draft questionnaire anytime, trigger the one-shot dispatch once all non-cancelled Tournaments are `FINISHED`, close the survey early, view the aggregated debrief summary with per-tournament breakdown and follow-up contacts, download printable PDF and CSV debrief exports (generated via pure shared helpers in `packages/shared`), and manually purge survey data. The anonymous mobile respondent screen (`UI-07c`, route `/survey`) consumes the single-use `#token=...` fragment in memory via `EmailLinkBoundary`, submits it strictly in JSON request bodies, and lives in `features/survey` composed by a thin `SurveyPage`.

The Event workspace also includes the **Event Shift Plan** (`shifts`) tab (`UC-22`, `UC-23`, `UC-25`, `UI-16`) in `features/event-workspace/shifts` (fetched only while active), supporting the 2-level Task (*Aufgabe*) → Shift (*Schicht*) schedule, Time-Block Series generation, direct volunteer assignment, unlisted signup link sharing & token rotation, PDF wall/binder export & CSV *Helferpflicht* export (via pure shared helpers in `packages/shared`), and manual volunteer data purge. Volunteer-facing screens live in `features/volunteers` composed by thin route pages: `/shifts#token=...` (`UI-08` unlisted self-signup preserving bookmarkable `#token=` in URL while submitting token strictly in JSON request bodies), `/shifts/verify#token=...` (single-use guest verification token stripped in memory by `EmailLinkBoundary`), and `/my-shifts` (`UI-09`, supporting both bookmarkable `/my-shifts#token=...` zero-login access and signed-in verified account access via `GET /api/users/me/shifts`, with `.ics` download and 1-click shift acknowledgement).

### Trainer workspace and registration portal

The trainer routes own access checks, route selection and parallel queries. Keep saved teams, master squad editing and grouped registrations in features/trainer. Scope master squad edits to one team. Share player input controls and registration status presentation across both views. Keep allowed birth years on tournament player lists and regulations only.

Key portal drafts by account and registration. Keep unsaved changes through a background refresh of the same registration. Keep coach updates, master squad writes and tournament list replacement separate. Preserve the submitted draft after a failed save and allow retry. Cancelled registrations have no editor. Live and finished tournaments expose read-only player lists. Never include private roster fields in public projections.

The trainer registration list excludes registrations with status `CANCELLED` from active sections and active counts by default, and surfaces them via a dedicated **Cancelled (*Annulliert*)** tab (read-only; no editor).

### Event day planner

The event-workspace planner consumes draft items and emits tournament updates through callbacks. Keep persistence in DayPlannerTab. Shared planner functions own duration, fit, snapping and slot selection. The frontend translates pointer offsets into minutes and computes a common vertical scale for the ruler, day tracks and overflow previews.

Keep drag state separate from the edit dialog. Preview and drop must use the same pointer calculation, including the grab offset of an existing block. Preserve the 15-minute grid, lower bound at day start and upper bound at 23:30. Provide button alternatives for placement, nudging, editing and removal. Published items (and tournaments in a published Event) remain locked, including when a lock arrives during an edit. Exclude planner identifiers and lock flags from submitted form fields.

### Event creation form

Event creation (`/organizer/events/new`) requires an authenticated, email-verified Unified Account with Pilot Access (`canCreateEvents`). Unauthenticated users redirect to unified `/login?redirect=/organizer/events/new`. `EventWizardPage` composes the single-step `EventDetailsStep` form and `useEventWizard` owns the form draft and create-event mutation.

### Public directory and team registration

The directory reads the public snapshot and separates live, upcoming and past tournaments. Search, association, category, and strength-level filters apply to all sections. Registration availability and waitlist filters apply only to upcoming entries. For a verified account, project saved teams to category defaults and active registrations to identifiers and team names before rendering the board. Never pass roster data into directory views.

TeamRegistrationPage resolves the event, account and return URL. Preserve the tournament selection through authentication. Require a verified account, an open registration window and an available tournament before accepting a submission. Ignore invalid initial tournament identifiers and default to the first available option. Each team has an independent draft and can override the submitter as coach. Saved team selection copies only club, suffix and a matching category. Submit all rows together or keep the draft for correction. Retain the draft on failure and show the confirmation after success. Scope drafts to the account and event.

### Scorekeeper, Speaker, Venue TV & Client-Side Live Demo

Keep route selection and desk/snapshot access at the route boundary. Extract presentational views for Scorekeeper (`features/scorekeeper`), Speaker (`features/speaker`), and Venue TV (`features/tv`) so live routes and client-side demo routes render the exact same UI. Keep each match score card presentational and preserve the round completion gate before advancing. A score update failure must remain visible without losing the selected match edit state.

The client-side Live Demo (`features/demo`, routes `/demo`, `/demo/scorekeeper`, `/demo/speaker`, `/demo/tv`) runs strictly in browser memory with zero backend mutations and zero public snapshot writes. It supports a fixed sample tournament and read-only cloning of an organizer's own tournament configuration/schedule into memory (reusing `@pitcheetah/shared` schedule preview, round locking, and standings calculations). Demo state syncs across browser tabs via `BroadcastChannel` and `localStorage` and must never store real player rosters or personal data (synthetic fictional rosters are generated locally when `playerListRequired` is enabled).

### Regulations & Externalized Rule Templates

Tournament rule templates and the default Event-rules template live as declarative JSON files under `packages/shared/rule-templates/` (`event/default.json` and `tournaments/*.json`), validated at load time by shared Zod schemas. The API loads these templates via a dedicated template-loader service (supporting an optional `RULE_TEMPLATES_DIR` environment override so new templates can be added without modifying application code) and exposes them to authenticated Organizers via `GET /api/organizer/rule-templates`.

When building static public snapshots (`PublicEventSnapshot`, `PublicTournamentSnapshot`), the API resolves enabled Event rules and active Tournament rules (template + SFV category defaults + Organizer overrides + custom rules, omitting excluded rules) into clean, self-contained `PublicEventRegulations` and `PublicTournamentRules` lists with zero provenance metadata and zero runtime dependency on `/api/organizer/rule-templates` from public pages.

Keep event snapshot loading and not-found handling in the Regulations page. Extract the event overview and per-tournament rule lists into presentational feature components. Preserve the allowed birth-year summary on this regulations surface and retain the print action and external SFV source link.

### Group assignment board

Keep drag state and move/swap calculations in the board hook. The board renders assigned and unassigned teams and delegates changes through `onMoveTeam` and `onSwapTeams`. Preserve within-group ordering, cross-group swapping, unassigning, locked behavior, and same-club warnings.

## Session isolation and abuse controls

Replace the private query and mutation cache when the shared session changes. Cancel old requests, discard mounted private state across tabs and prevent late results from repopulating the next session. Session notifications carry no credentials or personal data. A verification-only refresh must preserve the active session.

Use atomic database claims bound to the current token, target, address, status and validity period. Recheck the destination address when applying verification. Apply shared, expiring quotas to account and desk authentication and user-triggered security emails. Store only keyed digests of quota keys. Limit forwarded address trust to configured ingress hops and return HTTP 429 with Retry-After.

## Production and development boundaries

Production requires Brevo configuration and a configured Cloud Scheduler OIDC audience and service account. The production purge accepts only that verified identity. Exclude credentials, raw URLs, email contents and provider error bodies from application logs. Account sign-in checks a dummy password hash when an address is unknown. Keep email link tokens in memory only, strip them from navigation history immediately and support previously issued links.

Firebase Hosting prevents framing, MIME sniffing, referrer disclosure and unneeded camera, microphone and location access. Validate a report-only Content Security Policy against web assets, fonts, snapshots and all display modes before enforcing it. Keep local MongoDB, Mailpit and the development API on loopback by default. Use separate local database credentials. Cloud Run listens on all container interfaces.

Run verification and builds without cloud identity permissions. Only the protected production deployment job can request OIDC credentials. Ship validated artifacts, pin actions to commit hashes and pin the deployment tools. Restrict cloud trust to the production workflow on the main branch of the intended repository and its production environment.

## MCP Server (`apps/mcp`)

Pitcheetah exposes a standalone Model Context Protocol server (`apps/mcp`, deployed to Cloud Run at `mcp.pitcheetah.ch` via Firebase Hosting multi-site `pitcheetah-mcp`, running under zero-privilege `mcp-runtime@pitcheetah.iam.gserviceaccount.com`):
- **Public surface (`POST /mcp`)**: Zero auth, zero DB reads — backed exclusively by public GCS snapshots and `@pitcheetah/shared` (including pure schedule planning).
- **Unified Account surface (`POST /account/mcp`, Proposed v21)**: OAuth 2.1 + PKCE (`S256`) Protected Resource forwarding scoped Bearer tokens (`trainer:read`, `trainer:register`, `organizer:read`, `organizer:draft`) to `apps/api` with child PII (`players[]`) stripped at the API boundary and `organizer:draft` restricted strictly to `PRIVATE` draft Events.

See [specs/mcp.md](./mcp.md) and [specs/api/paths/oauth.yaml](./api/paths/oauth.yaml) for full details.
