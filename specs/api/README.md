# API & Snapshot Specification — Pitcheetah

## Approved v23 changes — Event & Individual Tournament Cancellation and Refund Tracking (`UC-02` 4c, `UC-10`)

- Adds two cookie-authenticated (`sessionCookie` only; `oauthBearer` rejected with `403 INSUFFICIENT_SCOPE`), noun-only Organizer cancellation endpoints:
  - **`POST /api/organizer/tournaments/{tournamentId}/cancellation`**: Cancels an individual non-`FINISHED`, non-`CANCELLED` Tournament (allowed in `UNSCHEDULED_DRAFT`, `SCHEDULED_DRAFT`, `SCHEDULE_PUBLISHED`, and `LIVE` abort; blocked with `409 INVALID_STATE_TRANSITION` if already `CANCELLED`, `FINISHED`, or parent Event is `CANCELLED`). Accepts optional `{ reason }` (max 500 chars), cascades all active registrations (`PENDING`, `WAITLISTED`, `CONFIRMED`, `PAID`) to `CANCELLED` (`0%` charge, `cancelledBy = 'TOURNAMENT_CANCELLED'`), sets `refundRequired = true` (`refundProcessed = false`) for every previously `PAID` registration, sends one consolidated Brevo cancellation notice per affected coach email (including optional reason and refund notice for `PAID` teams), logs `TOURNAMENT_CANCELLED`, and refreshes public snapshots when the Event is published.
  - **`POST /api/organizer/events/{eventId}/cancellation`**: Cancels an entire non-`CANCELLED`, non-`COMPLETED` Event (blocked with `409 INVALID_STATE_TRANSITION` if already `CANCELLED` or if every non-cancelled Tournament is `FINISHED`). Accepts optional `{ reason }` (max 500 chars), cascades to all non-`FINISHED`, non-`CANCELLED` Tournaments and their active registrations (`0%` charge, `cancelledBy = 'EVENT_CANCELLED'`, setting `refundRequired = true` for previously `PAID` teams), leaves already-`FINISHED` Tournaments intact, sends one consolidated Brevo cancellation notice per unique affected coach email across the Event, logs `EVENT_CANCELLED`, and refreshes public snapshots when published.
- Extends **`PATCH /api/organizer/registrations/{registrationId}`** with optional `refundProcessed` (`boolean`) so Organizers can mark offline refunds as completed (`refundProcessed: true`, recording `refundProcessedAt` and logging `REFUND_PROCESSED`) or reopen them (`refundProcessed: false`) on any `CANCELLED` registration with `refundRequired === true` — permitted even after the Tournament or Event is `CANCELLED` or `FINISHED`.
- Sets `refundRequired = true` (`refundProcessed = false`) automatically whenever a `PAID` registration is cancelled by an Organizer (`PATCH .../registrations/{id}` → `CANCELLED`), by Tournament/Event cancellation, or by Trainer self-cancellation (`POST .../trainer/registrations/{id}/cancellation`) when `chargePercent < 100`.
- Extends `TeamRegistration` with optional `cancelledBy` (`TRAINER | ORGANIZER | TOURNAMENT_CANCELLED | EVENT_CANCELLED`), `cancellationReason`, `refundRequired`, `refundProcessed`, and `refundProcessedAt`; extends `OrganizerEventSummary`, `OrganizerEventDetail`, `OrganizerTournament`, `TrainerRegistrationEntry` (`event` & `tournament`), and public snapshots (`PublicDirectorySnapshot.items[]`, `PublicEventSnapshot`, `PublicTournamentSummary`, `PublicTournamentSnapshot.event`) with optional `cancelled`, `cancelledAt`, and `cancellationReason` (strictly keeping closed allowlists and zero player/private data).
- Guards all write endpoints against cancelled Events (`409 INVALID_STATE_TRANSITION`) except refund tracking (`refundProcessed`) and manual player-list purge (`DELETE .../player-lists`), excludes cancelled Events from Account Deletion handover requirements (`UC-33`), and updates the scheduled retention purge (`POST /api/internal/player-list-purges`) to purge cancelled Events +3 months after `cancelledAt` (or `endDate`, whichever is earlier).

## Approved v22 changes — Format Overview, Confirmed Participants & Post-Kickoff Standings

- Enriches `PublicTournamentSummary` with generic format & timing metadata (`groupCount`, `playingMode`, `includeLowerPlacementGames`, `totalDurationMinutes`, `estimatedEndTime`, `minMatchesPerTeam`, `minPlayTimeMinutes`) computed via `@pitcheetah/shared`.
- Splits `PublicTournamentSnapshot` cleanly on `schedulePublished`:
  - **Before `schedulePublished === true`:** `teams[]` contains only approved/confirmed teams (`CONFIRMED`, `PAID`, `NO_SHOW`) as a flat list (`groupId: ""`) with real `name` & `clubName`; `groups: []`, `matches: []`, and standings are omitted so unofficial matchups are never published prematurely.
  - **Once `schedulePublished === true`:** `teams[]`, `groups[]`, and `matches[]` publish the official schedule with real team names (`Team N` only for any unfilled slot).
  - **Post-kickoff standings:** `groupStandings` and `finalStandings` are included only when `schedulePublished === true`, `showScoresPublicly === true`, AND at least one match has started (`status !== 'SCHEDULED'`).
- Drops the requirement to pre-generate placeholder schedules before Event publication (`PUT /api/organizer/events/{eventId}/publication` now requires verified `contactEmail`, at least one Tournament, and `registrationClosesAt > registrationOpensAt`) and removes startup placeholder backfill.
- `PENDING`, `WAITLISTED`, `CANCELLED` registrations and all `players[]` remain strictly private.

## Approved v21 changes — OAuth 2.1 Authorization Server & Scoped Unified Account MCP

- Adds a lean, built-in **OAuth 2.1 + PKCE (`S256`) Authorization Server** inside `apps/api` under [`paths/oauth.yaml`](./paths/oauth.yaml) (`GET /.well-known/oauth-authorization-server`, `POST /api/oauth/register`, `POST /api/oauth/authorization-previews`, `POST /api/oauth/authorizations`, `POST /api/oauth/token`, `POST /api/oauth/revoke`, and `GET/DELETE /api/users/me/oauth-grants*`) so external MCP / AI clients connect to `https://mcp.pitcheetah.ch/account/mcp` using the user's existing Unified Pitcheetah Account — zero external IdP cost and 100% `europe-west6` (Zurich) data residency.
- Defines **4 explicit OAuth scopes** (`trainer:read`, `trainer:register`, `organizer:read`, `organizer:draft`) with strict API-boundary allowlisting:
  - `oauthBearer` tokens (15-min signed JWT access tokens + 30-day rotating refresh tokens with reuse detection, revocable per grant, on password reset, and on account deletion) are accepted **only** on explicitly allowlisted endpoints (`GET /api/users/me`, `GET /api/trainer/teams`, `GET /api/trainer/registrations*`, `POST /api/events/{eventId}/registrations`, `GET /api/organizer/rule-templates`, `GET/POST/PATCH /api/organizer/events*`, `POST /api/organizer/events/{eventId}/tournaments`, `PATCH /api/organizer/tournaments/{tournamentId}`, `PUT /api/organizer/tournaments/{tournamentId}/schedule`).
  - All other endpoints (Platform Admin, Matchday Desk, player-list endpoints, Event publication/deletion, Trainer cancellation, Organizer registration management, shifts/surveys, account deletion) reject `oauthBearer` with `403 INSUFFICIENT_SCOPE`.
  - `organizer:draft` mutations additionally require `user.canCreateEvents === true` (on Event creation) and **`event.published === false` (`PRIVATE` draft)** — mutating any published Event with `organizer:draft` returns `403 DRAFT_ONLY_SCOPE`.
- **Hard Child Privacy Guarantee (`nDSG`)**: Whenever authenticated via `oauthBearer`, `apps/api` strips `TrainerTeam.players` and `TeamRegistration.players` to `[]` at the API boundary (populating optional `playerCount` for squad-size visibility), ensuring children's names and dates of birth **never** leave `europe-west6` to external LLM providers.
- Adds `INSUFFICIENT_SCOPE` and `DRAFT_ONLY_SCOPE` error codes (`403`) and requires a Firebase Hosting rewrite for `/.well-known/oauth-authorization-server` → `pitcheetah-api`.

## Proposed v20 changes — Event-Wide Shift Planning & Volunteers (`UC-22` – `UC-25`)

- Adds Organizer shift plan management under `/api/organizer/events/{eventId}/shift-plan*`, `/shift-tasks*`, `/shifts*`, and `/shift-assignments/*` (2-level `ShiftTask` → `Shift` hierarchy, time-block series creation, direct assignment `ASSIGNED` with `.ics` attachment + `UI-09` link, change/removal email notifications, rotatable unlisted signup token, and manual immediate volunteer data purge). Available even while the Event is still `PRIVATE` (draft).
- Adds token-in-body volunteer endpoints under `/api/volunteer-shift-boards`, `/api/volunteer-signups`, `/api/volunteer-signup-verifications`, and `/api/volunteer-personal-shifts*` (carried via URL fragments `/shifts#token=...`, `/shifts/verify#token=...`, and `/my-shifts#token=...`; never exposed in HTTP URLs or public snapshots).
- Enforces **strict volunteer privacy & no self-cancellation**: `UI-08` (`POST /api/volunteer-shift-boards`) exposes ONLY `OPEN_SELF_SIGNUP` tasks and anonymous remaining spot counts (never other volunteers' names/emails/phones); `UI-09` (`POST /api/volunteer-personal-shifts`) is strictly read-only with one-click `ASSIGNED → CONFIRMED` acknowledgement and `.ics` download (no online self-cancel).
- Supports both **zero-account guests** (30-minute `PENDING_VERIFICATION` hold + Brevo verification email, automatically freed upon expiry without cron dependency) and **signed-in verified Pitcheetah accounts** (immediate `CONFIRMED` on matching email + account-wide shift view via `GET /api/users/me/shifts` & `PATCH /api/users/me/shifts/{assignmentId}`).
- Adds optional `shiftSummary` (`ShiftCoverageSummary`) to `OrganizerEventSummary` and `OrganizerEventDetail`, and includes all volunteer shift collections (`event_shift_configs`, `shift_tasks`, `shifts`, `shift_assignments`, `volunteer_access_tokens`) in both the +3-month automatic Event purge (`POST /api/internal/player-list-purges`) and `PRIVATE` draft Event deletion. Volunteer assignments never block Account Deletion (`UC-33`).

## Approved v19 changes — Post-Tournament Trainer Feedback Survey (`UC-30`)

- Adds Organizer survey configuration, one-shot invitation dispatch, manual early close, aggregated debrief summary (with per-tournament breakdown & CSV/PDF export data), and manual immediate purge under `/api/organizer/events/{eventId}/survey*`.
- Adds anonymous single-use respondent endpoints (`POST /api/survey-invitation-previews` and `POST /api/survey-responses`) accepting tokens strictly in JSON request bodies (carried via URL fragment `/survey#token=...` in Brevo emails and stripped in memory by `EmailLinkBoundary`).
- Enforces **true anonymity by architecture**: `SurveyResponse` stores zero `invitationId`, `registrationId`, `userId`, `recipientEmail`, or correlated submission timestamps; `SurveyInvitation` stores only `submitted: boolean` (no `submittedAt`) and is atomically claimed once.
- Derives 14-day auto-close (`closesAt = sentAt + 14 days`) on reads and submissions without relying on cron timing, and includes `event_surveys`, `survey_invitations`, and `survey_responses` in both the +3-month automatic Event purge (`POST /api/internal/player-list-purges`) and draft Event deletion.

## Approved v18 security changes

- Production purge requests require Google OIDC with a valid signature, issuer, expiry, configured audience and verified scheduler service account. Reject static credentials with 401. Only development and test may accept a shared secret.
- Account login performs password verification for both unknown accounts and wrong passwords and returns the same 401. Signup and recovery response contracts are unchanged.
- Production requires configured Brevo credentials. Exclude sensitive request details and provider responses from logs. New verification, reset and invitation links carry tokens in URL fragments. The web app consumes them in memory and removes them from the URL, including older query links. API token submissions remain in JSON bodies.

## Approved v17 security changes

- Account and desk session changes invalidate private browser state across tabs.
- Verification and Co-Organizer invitation claims are single-use and bound to the current address. Replacement and revocation invalidate outstanding links.
- Published Events keep the last verified contact through edits and rebuilds. Confirmation refreshes snapshots. If a legacy Event has no verified contact, omit the public field and return 409 for a receipt until verification.
- Shared authentication and security email quotas apply across instances. Rate limits return 429 RATE_LIMITED with Retry-After in seconds.
- Concluded Event days are locked (409). Purges retire obsolete handovers without deleting accounts and allow a fresh request if no pending assignments remain.

The shared fixed windows allow 60 authentication attempts per source IP per minute, 10 per account, signup address or desk code per minute, 5 reset requests per address per 15 minutes and 10 verification, invitation or handover messages per recipient per 15 minutes. Reset requests count even for unknown addresses. The per-instance IP ceiling remains configurable via `RATE_LIMIT_MAX`. Direct connections ignore forwarded addresses. Deployment sets `TRUST_PROXY_HOPS=1` for the nearest ingress proxy. Confirm that hop against the production routing configuration and apply the `rate_limits.expiresAt` index before rollout.

## Approved v16 security changes

- Account deletion uses verified account and coach addresses for all email-derived access. Unverified accounts can still delete their own profiles.
- Logout revokes the current account session. Password reset revokes every existing account session, including organizer access to the desk. Rollout requires a fresh sign-in for legacy account cookies.
- Disabling player collection with existing rosters returns `409`. An Event purge closes roster writes permanently. Disabled or purged lists return empty arrays.
- Unpublishing and scheduled purges report storage failures with a 5xx response and preserve retryability. Public snapshot fields are unchanged.

> **Previous baseline**: Approved API contract v15 — Consolidates built-in Tournament Rule Templates to 3 (`sfv-indoor-futsal`, `indoor-hall`, `sfv-outdoor`; removing `kinderfussball` and normalizing legacy `kinderfussball` records to `sfv-indoor-futsal`) and adds optional `excluded` (`boolean`) to `TemplateCategoryDefault` on `GET /api/organizer/rule-templates`. Previous v14 changes: standardized trainer self-cancellation fee schedule (`0%` until `registrationClosesAt`, `50%` after deadline until `14` days before the tournament, `100%` thereafter; plus CHF 100.– offline no-show fine) and `event.registrationClosesAt` on `TrainerRegistrationEntry`. Previous v13 changes: externalized JSON rule templates (`GET /api/organizer/rule-templates`), flexible ordered Event-level rule entries (`EventRegulations.entries[]` + `cancellationAddendum`), template-based Tournament rules with hybrid overrides (`TournamentRules`), and unified public snapshot projections.
> **Machine-Readable Contract**: [openapi.yaml](./openapi.yaml) (OpenAPI 3.1.0)
> **Workflow Rule**: Backend implementation for each phase begins **only after** the corresponding API specification is reviewed and approved.

---

## 1. Two Distinct Traffic Surfaces

| Surface | Base URL (Prod) | Backed By | Auth | Purpose |
|---|---|---|---|---|
| **Static Public Snapshots** | `https://storage.googleapis.com/<bucket>/snapshots/*` | Google Cloud Storage (`europe-west6`) | **None (Public Read)** | 100% of spectator, parent & Venue TV reads (`UI-01`, `UI-02`, `UI-03`, `UI-04`, `UI-05`). **Zero Cloud Run / Firestore hits.** |
| **Dynamic REST API** | `/api/*` *(Firebase Hosting rewrite → Cloud Run `europe-west6`)* | Fastify (Node 22 + TS) + Firestore Enterprise (MongoDB) | `__session` Cookie (Unified Account or Shared Desk) / OIDC | Writes, authenticated Trainer/Organizer portals, Matchday Desk, and daily privacy purge. |

Public directory, Event, regulations, tournament, result, and TV pages request only the three static snapshot resources above. Their reads use `credentials: omit`; no public page query calls a database-backed Event or Tournament read endpoint. The snapshot contract defines closed allowlists for public Event regulations, Tournament rules, teams, groups, matches, and match slots. Event publication requires verified `contactEmail`, at least one Tournament, and a registration deadline later than the opening time; pre-generating placeholder schedules is not required. At `registrationClosesAt`, registration submission is rejected Event-wide and the Event remains publicly visible; Organizers may still update or extend `registrationClosesAt` via `PUT /api/organizer/events/{eventId}/publication` as long as the Event has not concluded, which automatically reopens registration and refreshes the public snapshots. The closed state is derived from the timestamps on reads and registration requests; it does not need a scheduled job. An incomplete Event stays private and publication returns `409 INVALID_STATE_TRANSITION`. The Tournament snapshot exists for every tournament in a published Event with its generic format/timing summary and resolved `PublicTournamentRules`. Before `schedulePublished === true`, `teams[]` lists only approved/confirmed teams (`CONFIRMED`, `PAID`, `NO_SHOW`) with real names and `groupId: ""`, while `groups: []`, `matches: []`, and standings are omitted. Once `schedulePublished === true`, official groups and matchups are published; `groupStandings` and `finalStandings` appear once `showScoresPublicly === true` and at least one match has started. It includes TournamentRules, `registrationOpensAt`, and `registrationClosesAt` in the public Event data. The snapshot is refreshed at API startup for every already-published Event, when the Event is published or its registration window changes, when Tournament details or rules change, when registration status or team assignments change, and when schedules, matches, or scores change; it is removed when its Event is unpublished or the Tournament is deleted.

The production web build must set `VITE_SNAPSHOT_BASE_URL` to the direct GCS object prefix `https://storage.googleapis.com/<bucket>/snapshots`. Its `/snapshots` default is for local development only; when the API runs with `SNAPSHOT_STORAGE=gcs`, it does not serve the local snapshot routes. This setting keeps public reads off Cloud Run and Firestore.

---

## 2. OpenAPI File Layout

`openapi.yaml` is the canonical OpenAPI entry point. It owns API metadata, tags, the composed path index, and the shared schema catalog. Path items live in separate files and are referenced from that entry point:

| File | Surface |
|---|---|
| [`paths/public/snapshots.yaml`](./paths/public/snapshots.yaml) | Public, unauthenticated, privacy-stripped snapshot reads |
| [`paths/identity.yaml`](./paths/identity.yaml) | Registration, sign-in, verification, password reset, and account self-service |
| [`paths/oauth.yaml`](./paths/oauth.yaml) | OAuth 2.1 + PKCE Authorization Server discovery, DCR, consent, token, revocation & user grant management (`Proposed v21`) |
| [`paths/survey.yaml`](./paths/survey.yaml) | Anonymous single-use token post-tournament feedback survey preview & submission (`UC-30`) |
| [`paths/volunteers.yaml`](./paths/volunteers.yaml) | Unlisted volunteer shift self-signup, 30-min guest email verification & read-only personal shift view (`UC-24`, `UC-25`) |
| [`paths/private/trainer.yaml`](./paths/private/trainer.yaml) | Trainer accounts, squads, team registration, and receipts |
| [`paths/private/organizer/events.yaml`](./paths/private/organizer/events.yaml) | Event settings, publication, co-organizers, and Event registrations |
| [`paths/private/organizer/shifts.yaml`](./paths/private/organizer/shifts.yaml) | Event-wide volunteer shift plan, tasks, shifts, direct assignments & manual purge (`UC-22`, `UC-23`, `UC-25`) |
| [`paths/private/organizer/tournaments.yaml`](./paths/private/organizer/tournaments.yaml) | Tournament registrations, rules, schedules, groups, and matches |
| [`paths/private/platform-admin.yaml`](./paths/private/platform-admin.yaml) | Pilot invitations, user directory, and Platform Admin roles |
| [`paths/private/matchday-desk.yaml`](./paths/private/matchday-desk.yaml) | Shared Desk sessions, scorekeeping, and Speaker roster reads |
| [`paths/operations.yaml`](./paths/operations.yaml) | Health and OIDC-protected scheduled jobs |

Identity endpoints are kept separate because account creation and recovery are callable before sign-in, while `/api/users/me` and deletion operations require a session. They are not public snapshot data. Private role files correspond to the server-enforced Trainer, Event Organizer, Platform Admin, and Shared Desk access boundaries. Shared schemas stay in `openapi.yaml` so cross-surface DTO references have one canonical definition.

## 3. REST Design Principles Applied

1. **Resource-Oriented Nouns Only (Zero Verbs in URIs)**:
   - Every path segment is a **noun** — actions are expressed exclusively through HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) and resource states *(e.g., `POST /api/sessions` instead of `/login`, `PUT .../publication` & `DELETE .../publication` instead of `/publish` & `/unpublish`, `DELETE .../player-lists` instead of `/purge-players`, `PATCH .../rounds/{roundIndex}` instead of `/rounds/start` & `/rounds/advance`)*.
2. **Consistent Naming**:
   - **Plural nouns** for collections (`/users`, `/sessions`, `/events`, `/tournaments`, `/registrations`, `/teams`, `/players`, `/groups`, `/matches`, `/rounds`, `/activities`, `/rosters`).
   - **Singular nouns** only for true 1:1 singleton sub-resources (`/publication`, `/schedule`, `/desk-credentials`, `/receipt`, `/event`, `/health`).
   - **kebab-case** for multi-word path segments (`/desk-sessions`, `/email-verifications`, `/password-reset-requests`, `/password-resets`, `/player-lists`, `/player-list-purges`).
3. **Standard HTTP Method & Status Semantics**:
   - `GET` → `200 OK` (safe & idempotent; `ETag` / `304 Not Modified` supported natively by GCS on static snapshots).
   - `POST` → `201 Created` (with `Location` header pointing to the created resource) or `202 Accepted` (for neutral async requests such as password reset requests).
   - `PUT` → `200 OK` (idempotent full replacement or singleton upsert).
   - `PATCH` → `200 OK` (partial attribute update via JSON Merge Patch).
   - `DELETE` → `204 No Content` (idempotent deletion).
4. **Consistent Collection Envelopes**:
   - All list endpoints return `{ "items": [...] }` so cursor pagination can be added non-breakingly in Release 2.
5. **Security & Firebase Hosting Compatibility**:
   - **Cookie Name**: **`__session`** (`HttpOnly; Secure; SameSite=Lax; Path=/`) — mandatory cookie name preserved by Firebase Hosting Cloud Run rewrites.
   - **No Caching on Dynamic API**: Every `/api/*` response sends `Cache-Control: private, no-store`.
   - **CSRF Protection**: State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) on cookie-authenticated endpoints require header `X-Requested-With: pitcheetah`.
   - **Secret Tokens Never in URLs**: Verification and password-reset tokens travel strictly in the JSON request body (never in URL path/query logs).

---

## 4. Standard Error Envelope & Codes

Every `4xx` / `5xx` response uses a uniform JSON error object:

```json
{
  "error": {
    "code": "TOURNAMENT_FULL",
    "message": "Turnier ist voll (8/8 bestätigt).",
    "details": {
      "confirmedTeamsCount": 8,
      "maxTeams": 8
    }
  }
}
```

| HTTP | `error.code` | Meaning |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Request body / params / query failed Zod validation (`details.issues[]`) |
| `401` | `UNAUTHORIZED` | Missing, expired, or revoked `__session` cookie |
| `401` | `INVALID_CREDENTIALS` | Wrong email/password or Event Code / Desk Password |
| `403` | `FORBIDDEN` | Authenticated user lacks permission for this Event or registration |
| `403` | `EMAIL_NOT_VERIFIED` | Account email (or Event `contactEmail` on publish) is not yet verified |
| `403` | `PILOT_ACCESS_REQUIRED` | A verified account has not accepted a pilot invitation allowing Event creation |
| `403` | `INSUFFICIENT_SCOPE` | OAuth 2.1 Bearer token lacks the required scope or calls an endpoint disallowed for OAuth clients |
| `403` | `DRAFT_ONLY_SCOPE` | OAuth 2.1 `organizer:draft` mutation attempted against a published Event (`published === true`) |
| `404` | `NOT_FOUND` | Resource does not exist (or private Event hidden from non-organizers) |
| `409` | `INVITATION_EMAIL_MISMATCH` | Signed-in account email does not match the Co-Organizer or Pilot invitation's email |
| `409` | `INVITATION_EXPIRED_OR_USED` | Co-Organizer or Pilot invitation token has expired, been revoked, or already been accepted |
| `409` | `EMAIL_ALREADY_EXISTS` | Account email already registered |
| `409` | `INVITATION_ALREADY_PENDING` | A live Co-Organizer or Pilot invitation already exists for this email address |
| `409` | `TOURNAMENT_FULL` | Hard capacity invariant (`CONFIRMED + PAID >= maxTeams`) blocks confirm, promote, or manual confirmed/paid addition |
| `409` | `INVALID_STATE_TRANSITION` | Violates [state-machines.md](../state-machines.md) (e.g., `PAID → WAITLISTED`, unpublish with registered teams, delete published Event, edit published schedule format, player list write on non-`CONFIRMED`/`PAID` registration, result modification before Tournament start or No-Show/forfeit before schedule publication) |
| `409` | `ROUND_LOCKED` | Scorekeeper attempted to edit a match from a previous completed round or wrong round cursor |
| `409` | `PENALTY_SCORE_REQUIRED` | Drawn knockout/placement match requires decisive unequal penalty shootout score |
| `409` | `KICKOFF_LOCKED` | Trainer attempted to edit coach, cancel, or edit player list after tournament kickoff |
| `409` | `PLAYER_LIST_DISABLED` | Tournament has `playerListRequired = false` |
| `409` | `RECEIPT_UNAVAILABLE` | Receipt only available for `FINISHED` tournaments with `PAID` registration and `entryFeeChf > 0` |
| `409` | `SURVEY_ALREADY_SUBMITTED` | Single-use post-tournament feedback survey link was already redeemed |
| `409` | `SURVEY_CLOSED` | Post-tournament feedback survey has closed (manually or after the 14-day window) |
| `409` | `SHIFT_FULL` | Selected volunteer shift has no remaining open capacity |
| `409` | `SHIFT_CAPACITY_CONFLICT` | Attempted to reduce shift `headcountNeeded` below current active assignment count |
| `409` | `SHIFT_TIME_OVERLAP` | Submitted volunteer email has overlapping shift times (within selection or existing assignments) and `allowOverlaps` was not confirmed |
| `409` | `SHIFT_VERIFICATION_EXPIRED` | Guest volunteer's 30-minute `PENDING_VERIFICATION` hold expired and slot was released |
| `409` | `LAST_PLATFORM_ADMIN` | Account deletion blocked because the user is the last active Platform Admin |
| `429` | `RATE_LIMITED` | Too many auth/login attempts |
| `502` | `EMAIL_SEND_FAILED` | Transactional email (e.g., pilot invitation or handover notice) could not be delivered; pending action rolled back/revoked |

---

## 5. Mandatory Email Verification Rules (All Emails Verified)

Every email address in Pitcheetah must be verified:
1. **Unified User Account (`users.email`)**: Self-registered accounts start with `emailVerified = false` and receive a Brevo verification email (`POST /api/email-verifications` to confirm; `POST /api/email-verification-requests` to resend). All Organizer/Trainer write endpoints return `403 EMAIL_NOT_VERIFIED` until verified.
2. **Co-Organizer Invitations (`UC-05`)**:
   - Inviting an email (`POST /api/organizer/events/{eventId}/organizer-invitations`) creates a **`PENDING` invitation** (no Event access yet) and sends a Brevo invitation email.
   - Opening the link lets the frontend call `POST /api/organizer-invitation-previews` (`{ token }`) to check `accountExists`.
   - **No account yet (`accountExists = false`)**: User **must** create a Unified Account via `POST /api/users` passing `invitationToken`. Opening and redeeming the invitation email **counts as email verification** → `emailVerified = true` immediately, and the user joins the Event as an Organizer.
   - **Account already exists (`accountExists = true`)**: User signs in (`POST /api/sessions`) and submits `POST /api/organizer-invitation-acceptances` (`{ token }`) → marks `emailVerified = true` (if not already) and joins the Event as an Organizer.
3. **Event Contact Email (`events.contactEmail`)**: Auto-verified if equal to a verified Event Organizer's email; otherwise sends a Brevo verification link (`contactEmailVerified = false`) and blocks `PUT /api/organizer/events/{eventId}/publication` (`403 EMAIL_NOT_VERIFIED`) until verified.
4. **Distinct Team Coach Email (`registrations.trainerEmail`)**: Auto-verified when matching the submitting Trainer's verified account email; when overridden to a different email (or updated later), triggers a Brevo verification email (`trainerEmailVerified = false` → `true` once confirmed via `POST /api/email-verifications`). Assigned-coach workspace access requires `trainerEmailVerified = true`.

---

## 6. Child Privacy Enforcement at the API Boundary

| Surface / Endpoint | Player Names & Jersey # | Player Date of Birth | Organizer / Coach Contact |
|---|:---:|:---:|:---:|
| **Public Snapshots** (`/snapshots/*`) | **Never** | **Never** | Event `contactEmail` on Event/Regulations snapshot only (never on Directory) |
| **Speaker Rosters** (`GET /api/desk/tournaments/{tournamentId}/rosters`) | **Yes** *(only if `playerListRequired = true`)* | **Never** *(stripped at DB projection + DTO)* | **Never** |
| **Trainer Endpoints** (`/api/trainer/*`) | Own teams only | Own teams only | Own registrations only |
| **Organizer Endpoints** (`/api/organizer/*`) | Event teams only *(removed by +3-month Event purge)* | Event teams only *(removed by +3-month Event purge)* | Event teams only |
| **Receipt** (`GET /api/trainer/registrations/{registrationId}/receipt`) | **Never** | **Never** | Club & Coach name only |
| **Unlisted Shift Signup (`UI-08`)** (`POST /api/volunteer-shift-boards`) | **Never** | **Never** | Event contact & optional Shift Contact (*Ressortleiter*) only; **zero other volunteers' PII** |
| **Personal Shift View (`UI-09`)** (`POST /api/volunteer-personal-shifts`, `GET /api/users/me/shifts`) | **Never** | **Never** | Own name & shift details + Shift Contact / Event contact only |
| **OAuth 2.1 / Account MCP** (`oauthBearer` on allowlisted Trainer & Organizer endpoints) | **Never** *(`players[]` stripped to `[]`, `playerCount` only)* | **Never** | Own account / own registrations / own co-managed Events only |

---

## 7. REST Endpoints by Implementation Phase (Review Checklist)

### Phase 1 — System & Unified Account Identity
| Method | Resource URI | Purpose |
|---|---|---|
| `GET` | `/api/health` | Liveness & MongoDB connectivity check |
| `POST` | `/api/users` | Create Unified Pitcheetah Account (`UC-01`, requires `firstName`, `lastName`, `email`, and NIST-aligned `password` 15–128 chars incl. spaces, no trivial/personal/HIBP-breached passwords; optional Standard-Verein includes `defaultClubName` and disambiguating `defaultClubSfvClubNumber`; optional `invitationToken` verifies email & accepts Co-Organizer invite atomically) |
| `GET` | `/api/users/me` | Get authenticated user profile |
| `PATCH` | `/api/users/me` | Update own profile (`firstName`, `lastName`, `phone`, `defaultClubName`, optional disambiguating `defaultClubSfvClubNumber`) |
| `POST` | `/api/sessions` | Sign in with email + password (sets `__session` cookie) |
| `DELETE` | `/api/sessions/current` | Sign out (clears `__session` cookie) |
| `POST` | `/api/email-verification-requests` | Resend verification email (`ACCOUNT`, `EVENT_CONTACT`, or `TEAM_COACH`; `202 Accepted`) |
| `POST` | `/api/email-verifications` | Confirm email verification token (token in body; supports account, Event contact, and distinct coach emails) |
| `POST` | `/api/password-reset-requests` | Request Brevo password reset email (`202 Accepted` neutral response) |
| `POST` | `/api/password-resets` | Complete password reset with token + NIST-aligned new password (15–128 chars, trivial/personal/HIBP-checked; in request body) |
| `POST` | `/api/organizer-invitation-previews` | Inspect Co-Organizer invitation token (`{ token }` → `{ email, eventName, clubName, accountExists, expiresAt }`) |
| `POST` | `/api/organizer-invitation-acceptances` | Signed-in existing user accepts Co-Organizer invitation (`{ token }` → verifies email & joins Event) |

### Pilot Access Slice — Platform Admin & Organizer Invitations (`UC-32`)

All `/api/platform-admin/*` endpoints require an authenticated, email-verified user with the global `PLATFORM_ADMIN` role. Admin endpoints return no phone numbers or player data. Role changes and invitation operations are audit logged.

| Method | Resource URI | Purpose |
|---|---|---|
| `POST` | `/api/users` | New account may pass `pilotInvitationToken` (mutually exclusive with Co-Organizer `invitationToken`); acceptance verifies the invited email and grants `canCreateEvents=true`, without existing Event access or Platform Admin status |
| `POST` | `/api/pilot-invitation-previews` | Inspect a pilot invitation token without consuming it; returns invited email, expiry, and account existence |
| `POST` | `/api/pilot-invitation-acceptances` | Existing signed-in user accepts an email-matched pilot invitation and gets Event-creation permission |
| `GET` | `/api/platform-admin/pilot-invitations` | Paginated invitation list, optionally filtered by status |
| `POST` | `/api/platform-admin/pilot-invitations` | Send email-bound, single-use pilot invitation; default expiry 14 days, configurable 1–30 days |
| `DELETE` | `/api/platform-admin/pilot-invitations/{invitationId}` | Revoke pending invitation |
| `GET` | `/api/platform-admin/users` | Paginated account list sorted by name, filterable by name/email and default club; includes default club and organizer/registered-team counts, global and Event-scoped roles; no player data or phone numbers |
| `GET` | `/api/platform-admin/users/{userId}` | Single account detail including default club and organizer/registered-team counts, global and Event-scoped roles; no player data or phone numbers |
| `PUT` | `/api/platform-admin/users/{userId}/platform-admin` | Appoint verified existing account as a global Platform Admin without changing Event roles |

`GET /api/users/me` includes `platformAdmin` and `canCreateEvents`. `POST /api/organizer/events` requires `canCreateEvents=true`; Event membership remains a separate Event-scoped role. Trainer role for a user/Event is derived from registration submitter identity or a verified registration coach email matching the account. The user/role directory never includes player names or dates of birth.

**Initial Platform Admin bootstrap is deliberately out-of-band:** the designated operator creates and verifies a normal account; an authorized operator runs a one-time IAM-protected, auditable bootstrap command/job to grant the global role. There is no public bootstrap endpoint.

#### User review decisions

1. ✅ User approved implementation of the drafted API contract and pilot access model.
2. ✅ Bootstrap uses the recommended one-time GCP-IAM-protected job for the first Platform Admin.
3. ✅ Pilot invitations are email-bound and single-use with a 14-day default expiry, configurable from 1 to 30 days.
4. ✅ Accepting an invitation grants only Event-creation permission (`canCreateEvents`), not Platform Admin status or access to existing Events.
5. ✅ Platform Admin is a separate global role and does not expose private Event data by itself.
6. ✅ Trainer role derives from registration submitter identity or a verified registration coach email matching the account.

### Phase 2 — Trainer Workspace, Organizer Events & Registrations
| Method | Resource URI | Purpose |
|---|---|---|
| `GET` | `/api/trainer/teams` | List user's saved teams & master squads (`UI-07b`) |
| `POST` | `/api/trainer/teams` | Create reusable saved team |
| `PATCH` | `/api/trainer/teams/{teamId}` | Update saved team metadata |
| `DELETE` | `/api/trainer/teams/{teamId}` | Delete saved team |
| `POST` | `/api/trainer/teams/{teamId}/players` | Add player to master squad (*Stammkader*) |
| `PATCH` | `/api/trainer/teams/{teamId}/players/{playerId}` | Edit player in master squad |
| `DELETE` | `/api/trainer/teams/{teamId}/players/{playerId}` | Remove player from master squad |
| `POST` | `/api/events/{eventId}/registrations` | Submit 1..N team registrations (`UC-08`, auto `PENDING` / `WAITLISTED`, Brevo email) |
| `GET` | `/api/trainer/registrations` | List all registrations where user is Submitter or verified assigned Coach (`UI-07b`; includes `CANCELLED` for the dedicated Cancelled tab, excluded from active views by default) |
| `GET` | `/api/trainer/registrations/{registrationId}` | Single team registration detail (`UI-07`) |
| `PATCH` | `/api/trainer/registrations/{registrationId}` | Update Team Responsible Coach before kickoff on non-cancelled registrations (`UC-11`) |
| `POST` | `/api/trainer/registrations/{registrationId}/cancellation` | Self-cancel own registration before kickoff under the 0%/50%/100% policy (`policyAccepted`); calculates `chargePercent` & `cancellationFeeChf`, transitions to `CANCELLED`, and emails Event Organizer (`UC-11`) |
| `PUT` | `/api/trainer/registrations/{registrationId}/players` | Replace the player list before kickoff for `CONFIRMED` or `PAID` registrations only (`PlayerListItemInput` with optional `id`). Other statuses return `409 INVALID_STATE_TRANSITION` (`UC-11`) |
| `GET` | `/api/trainer/registrations/{registrationId}/receipt` | Post-tournament payment receipt (*Quittung*, `UC-12b`) |
| `GET` | `/api/organizer/rule-templates` | List externalized Event & Tournament rule templates loaded from JSON files (`UC-03`, `UC-04`, `UI-14b`, `UI-15`, `UI-20`) |
| `GET` | `/api/organizer/events` | List Events co-managed by current user (`UI-13`) |
| `POST` | `/api/organizer/events` | Create new Private Event (`UC-02`, `UI-14a`, requires `canCreateEvents = true`) |
| `GET` | `/api/organizer/events/{eventId}` | Full private Event Workspace detail (`UI-15`) |
| `PATCH` | `/api/organizer/events/{eventId}` | Update Event basics, description, `defaultEntryFeeChf` (`0..200`, `null` clears it), `tournamentDays`, daily window, association, or regulations |
| `DELETE` | `/api/organizer/events/{eventId}` | Permanently delete an unpublished `PRIVATE` draft Event and its draft Tournaments (`409 INVALID_STATE_TRANSITION` if published; `UC-02`) |
| `PUT` | `/api/organizer/events/{eventId}/publication` | Publish Event or update/extend `registrationOpensAt` and `registrationClosesAt` (`UC-02`, requires `contactEmailVerified = true`; deadline may be extended even after passing while Event has not concluded; writes snapshots) |
| `DELETE` | `/api/organizer/events/{eventId}/publication` | Revert Event to Private (`409` if `totalRegistrations > 0`, removes from snapshots) |
| `POST` | `/api/organizer/events/{eventId}/organizer-invitations` | Create `PENDING` Co-Organizer invitation & send Brevo invite email (`UC-05`) |
| `DELETE` | `/api/organizer/events/{eventId}/organizer-invitations/{invitationId}` | Revoke pending Co-Organizer invitation (`204`) |
| `DELETE` | `/api/organizer/events/{eventId}/organizers/{userId}` | Remove accepted Co-Organizer (`409` if last organizer) |
| `PUT` | `/api/organizer/events/{eventId}/desk-credentials` | Rotate Shared Desk password & invalidate active desk sessions (`UC-06`) |
| `GET` | `/api/organizer/events/{eventId}/activities` | Event Activity Log (*Ereignisliste*, filterable by `category`) |
| `PATCH` | `/api/organizer/events/{eventId}/registrations` | Best-effort batch confirmation of selected `PENDING` registrations across the Event; capacity checked per Tournament, with updated and rejected items returned separately (`UC-10`) |
| `DELETE` | `/api/organizer/events/{eventId}/player-lists` | Manual immediate permanent purge of all player lists for Event (`UC-12`) |
| `POST` | `/api/organizer/events/{eventId}/tournaments` | Create Age-Group Tournament (`UC-03`, `UI-14b`, `PRIVATE` Event only) |
| `PATCH` | `/api/organizer/tournaments/{tournamentId}` | Update Tournament config (`entryFeeChf` `0..200`, `null` clears it), Day Planner slot, visibility, or rules (`sfvCategory` is fixed after creation; structural format editable even after Event publication while `schedulePublished === false` & unstarted; auto-regenerates draft schedule & refreshes snapshots when Event is published) |
| `DELETE` | `/api/organizer/tournaments/{tournamentId}` | Delete unpublished draft Tournament (`409` if published or registrations exist) |
| `GET` | `/api/organizer/tournaments/{tournamentId}/registrations` | List registrations & private player lists (`UI-17`, `UI-18`; UI excludes `CANCELLED` by default into the Cancelled tab) |
| `POST` | `/api/organizer/tournaments/{tournamentId}/registrations` | Manually add team (`UC-09`, requires coach name/email/phone; capacity-guarded) |
| `PATCH` | `/api/organizer/registrations/{registrationId}` | Update registration `status` (`UC-10`, incl. `PAID → CONFIRMED` undo before kickoff and `NO_SHOW` → auto-forfeit `UC-20`) or coach fields |
| `PUT` | `/api/organizer/registrations/{registrationId}/players` | Organizer edits private player list (`UC-12`, `PlayerListItemInput` with optional `id`, incl. matchday corrections) |

### Phase 3 — Groups, Schedule, Matchday Desk, Public Snapshots & Daily Purge
| Method | Resource URI | Purpose |
|---|---|---|
| `PUT` | `/api/organizer/tournaments/{tournamentId}/schedule` | Auto-generate/regenerate balanced groups & draft match schedule (`UC-13`) |
| `PUT` | `/api/organizer/tournaments/{tournamentId}/groups` | Persist Drag & Drop group assignments, swaps & reorders (`UC-14`) |
| `PATCH` | `/api/organizer/tournaments/{tournamentId}/groups/{groupId}` | Set `manualRankOrder` to resolve unbreakable group tie (`UC-19`) |
| `PUT` | `/api/organizer/tournaments/{tournamentId}/schedule/publication` | Publish Tournament schedule & trigger public snapshots (`UC-15`) |
| `PATCH` | `/api/organizer/tournaments/{tournamentId}/matches/{matchId}` | Organizer match override (status/scores/penalties across any round once Tournament has started, incl. after `FINISHED`; single-match forfeit `UC-20` allowed once `schedulePublished === true`) |
| `POST` | `/api/desk-sessions` | Sign in with Event Code + Desk Password (`UC-16`, sets Desk `__session` cookie) |
| `DELETE` | `/api/desk-sessions/current` | Clear Shared Desk session |
| `GET` | `/api/desk/event` | Desk Event Hub listing published tournaments (`UI-10`) |
| `GET` | `/api/desk/tournaments/{tournamentId}` | Live tournament state for Scorekeeper/Speaker (`UI-11`, `UI-12` — zero DOBs) |
| `PATCH` | `/api/desk/tournaments/{tournamentId}/rounds/{roundIndex}` | Transition active Round (`{ "status": "LIVE" }` starts all matches; `{ "status": "COMPLETED" }` closes round & advances cursor; `UC-17`) |
| `PATCH` | `/api/desk/tournaments/{tournamentId}/matches/{matchId}` | Scorekeeper match update (`regularScore`, `penaltyScore`, `status`; strictly round-locked to started matches in the active round while Tournament is `LIVE`; `UC-17`, `UC-18`) |
| `GET` | `/api/desk/tournaments/{tournamentId}/rosters` | Speaker read-only team rosters (`jerseyNumber`, `firstName`, `lastName` only — zero DOB; `UC-21`) |
| `GET` | `/snapshots/directory.json` | Static GCS Public Directory Snapshot (`UI-01`) |
| `GET` | `/snapshots/events/{eventId}.json` | Static GCS Public Event & Regulations Snapshot (`UI-02`, `UI-04`) |
| `GET` | `/snapshots/tournaments/{tournamentId}.json` | Static GCS Tournament Detail, Live & TV Snapshot (`UI-03`, `UI-05`); available for every Tournament in a published Event |
| `POST` | `/api/internal/player-list-purges` | Cloud Scheduler OIDC job executing daily +3-month full Event data purge (`UC-12`) |

### Account Deletion & Role Handover (`UC-33`, MVP — v10 Review)

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/account-deletion-impact` | List Organizer/Trainer role scopes that need a confirmed successor; roles tied only to `CANCELLED` or `FINISHED` Tournaments, `CANCELLED` registrations, or empty sole-organizer `PRIVATE` draft Events (0 Tournaments) are excluded. |
| `POST` | `/api/users/me/account-deletion-requests` | Submit a deletion request and nominate a verified existing account for each required role scope. The account remains active while handovers are pending. |
| `GET` | `/api/users/me/account-deletion-requests` | Read the current pending deletion request. |
| `DELETE` | `/api/users/me/account-deletion-requests` | Cancel a pending request before deletion is completed. |
| `PATCH` | `/api/users/me/account-deletion-requests/{requestId}/handovers/{handoverId}` | Replace a successor while the account remains active. |
| `POST` | `/api/account-deletion-handover-acceptances` | Authenticated nominated successor accepts one role handover. Final acceptance completes account deactivation, deletion, and auto-deletion of any empty sole-organizer `PRIVATE` draft Events atomically. |

No account deactivation or deletion occurs while required handovers are pending. Each nominated successor receives an email notice and must sign in with the matching verified account to accept. If no handover is required, deletion completes immediately after confirmation (auto-deleting any empty sole-organizer `PRIVATE` draft Events with 0 Tournaments). `CANCELLED` and `FINISHED` Tournaments and `CANCELLED` registrations require no Organizer or Trainer handover. Data for completed Events (and individually cancelled Tournaments) is purged 3 months after completion/cancellation.

### Post-Tournament Trainer Feedback Survey (`UC-30`, v19 Review)

| Method | Resource URI | Purpose |
|---|---|---|
| `GET` | `/api/organizer/events/{eventId}/survey` | Get survey configuration (defaults to `DRAFT` before first save), live send-eligibility counts, lifecycle status/timestamps, and aggregated debrief summary (overall + per-tournament breakdown, follow-up contacts, and decoupled anonymous response rows for CSV/PDF export) (`UI-15`) |
| `PUT` | `/api/organizer/events/{eventId}/survey` | Save/update `DRAFT` survey configuration (toggleable defaults with `overallSatisfaction` always enabled + 0..3 custom `RATING_1_5`/`TEXT` questions); locked once `OPEN` or `CLOSED` (`409`) |
| `POST` | `/api/organizer/events/{eventId}/survey/invitations` | One-shot send (`DRAFT → OPEN`): requires published Event, all non-cancelled Tournaments `FINISHED`, and `>= 1` verified assigned Team Coach (`CONFIRMED`/`PAID`, excluding `NO_SHOW`/`CANCELLED`); deduplicates by email, dispatches Brevo emails with `/survey#token=...`, locks schema, sets `closesAt = sentAt + 14 days` |
| `PATCH` | `/api/organizer/events/{eventId}/survey` | Manually close an `OPEN` survey early (`{ "status": "CLOSED" }`) |
| `DELETE` | `/api/organizer/events/{eventId}/survey/responses` | Manually and permanently purge all `SurveyInvitation` and `SurveyResponse` documents for the Event (also closes survey if still `OPEN`; idempotent `204`) |
| `POST` | `/api/survey-invitation-previews` | Unauthenticated, IP-rate-limited token inspection (`{ token }` in JSON body); returns `{ state: 'OPEN' \| 'ALREADY_SUBMITTED' \| 'CLOSED', event, closesAt?, eligibleTournaments?, config? }` without exposing recipient email or consuming the token (`UI-07c`) |
| `POST` | `/api/survey-responses` | Unauthenticated, IP-rate-limited anonymous response submission (`{ token, ... }` in JSON body); atomically marks `SurveyInvitation.submitted = true` and writes a decoupled `SurveyResponse` with zero link to invitation, registration, user, email, or timestamp (`201`) |

All survey invitations and responses are permanently deleted during the +3-month automatic Event purge (`POST /api/internal/player-list-purges`) and can also be manually purged sooner by an Event Organizer.

### Event-Wide Shift Planning & Volunteers (`UC-22` – `UC-25`, v20 Review)

| Method | Resource URI | Purpose |
|---|---|---|
| `GET` | `/api/organizer/events/{eventId}/shift-plan` | Retrieve full Event shift plan (`config`, `tasks[]`, `shifts[]` with active `assignments[]`, `summary` coverage counts); lazily initializes `shiftSignupToken` and cleans up expired 30-min guest holds (`UI-16`) |
| `PATCH` | `/api/organizer/events/{eventId}/shift-plan` | Toggle `shiftSignupOpen` open/closed (blocked if `volunteersPurgedAt` is set) |
| `PUT` | `/api/organizer/events/{eventId}/shift-plan/signup-token` | Rotate unlisted `shiftSignupToken` without affecting existing assignments or `UI-09` links (`UC-22` ext. 4a) |
| `DELETE` | `/api/organizer/events/{eventId}/shift-plan/volunteers` | Permanently purge all Event volunteer assignment data immediately and block future volunteer signups/assignments (`UC-22` ext. 5a) |
| `POST` | `/api/organizer/events/{eventId}/shift-tasks` | Create a `ShiftTask` (*Aufgabe*) with role, optional category, location/instructions, optional Shift Contact (*Ressortleiter*), assignment mode, and default arrival offset (`UC-22`) |
| `PATCH` | `/api/organizer/events/{eventId}/shift-tasks/{taskId}` | Update a `ShiftTask` and optionally email affected `ASSIGNED`/`CONFIRMED` volunteers (`UC-22` ext. 2a) |
| `DELETE` | `/api/organizer/events/{eventId}/shift-tasks/{taskId}` | Delete a `ShiftTask` and its child shifts/assignments, optionally emailing affected volunteers |
| `POST` | `/api/organizer/events/{eventId}/shifts` | Create 1..24 `Shift`s (*Schichten*) under a task (single shift or time-block series) (`UC-22`) |
| `PATCH` | `/api/organizer/events/{eventId}/shifts/{shiftId}` | Update shift timing/capacity/note/tournament link (guards active capacity) and optionally email affected volunteers with updated `.ics` |
| `DELETE` | `/api/organizer/events/{eventId}/shifts/{shiftId}` | Delete a shift and its assignments, optionally emailing affected volunteers |
| `POST` | `/api/organizer/events/{eventId}/shifts/{shiftId}/assignments` | Organizer directly assigns volunteer (`ASSIGNED`, never expires); sends Brevo email with `.ics` attachment + `UI-09` personal link (`UC-23`) |
| `DELETE` | `/api/organizer/events/{eventId}/shift-assignments/{assignmentId}` | Organizer removes volunteer assignment (freeing slot) and optionally emails removed volunteer (`UC-25`) |
| `POST` | `/api/volunteer-shift-boards` | Unauthenticated (optional session) unlisted shift board lookup (`{ token }` in JSON body); returns ONLY `OPEN_SELF_SIGNUP` tasks and anonymous remaining spot counts (`UI-08`) |
| `POST` | `/api/volunteer-signups` | Self-signup for 1..12 open shifts (`UC-24`, `UI-08`); immediate `CONFIRMED` for matching verified session, or 30-min `PENDING_VERIFICATION` hold + Brevo verification email for guests; detects time overlaps (`409 SHIFT_TIME_OVERLAP` unless `allowOverlaps: true`) |
| `POST` | `/api/volunteer-signup-verifications` | Redeem guest 30-min verification token (`{ token }` in JSON body); transitions `PENDING_VERIFICATION -> CONFIRMED`, emails combined `.ics` + `UI-09` link (`UC-24`) |
| `POST` | `/api/volunteer-personal-shifts` | Read-only personal shift view via bookmarkable `personalAccessToken` (`{ token }` in JSON body; `UI-09`, `UC-25`) |
| `POST` | `/api/volunteer-personal-shifts/confirmations` | One-click acknowledge on `UI-09` (`ASSIGNED -> CONFIRMED`) via `personalAccessToken` + `assignmentId` (`UC-25`) |
| `GET` | `/api/users/me/shifts` | Authenticated verified user's active volunteer shifts across all non-purged Events (`UC-23`–`UC-25`) |
| `PATCH` | `/api/users/me/shifts/{assignmentId}` | Authenticated verified user acknowledges an `ASSIGNED` shift (`{ status: "CONFIRMED" }`) (`UC-25`) |

All volunteer shift data (`event_shift_configs`, `shift_tasks`, `shifts`, `shift_assignments`, `volunteer_access_tokens`) is permanently deleted during the +3-month automatic Event purge (`POST /api/internal/player-list-purges`) and upon `PRIVATE` draft Event deletion. Volunteer assignment data may also be purged early by an Event Organizer.

---

## 8. Deferred Endpoints (Explicitly NOT in MVP OpenAPI)

- Event / Tournament Cancellation (`PUT /api/organizer/events/{eventId}/cancellation`, `PUT /api/organizer/tournaments/{tournamentId}/cancellation`) & Refund tracking → **Release 2**
- Platform event moderation and account recovery (`/api/platform-admin/*` moderation resources) → **Release 2**; Pilot Access Slice endpoints are specified above.
- Anonymous Guest Management Tokens & Magic Links → **Dropped (superseded by Unified Account)**
