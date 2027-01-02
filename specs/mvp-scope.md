# MVP Scope & Release Roadmap — Pitcheetah

> **Status**: Agreed Baseline (Pilot MVP)  
> **Primary MVP Goal**: Run a complete, real-world end-to-end youth football tournament weekend with **1–3 Swiss pilot clubs** — from Event & Tournament setup through Team Registration, Schedule Publication, Live Matchday Scoring, and Venue TV Display.

---

## 1. Release Phasing Overview

```mermaid
flowchart LR
    MVP["MVP — Pilot Release<br/>(1–3 Swiss Clubs, DE)<br/>Areas A, B, C, D, F + G Pilot Access Slice<br/>Unified Account · Invitations · Auto-Polling"]
    R2["Release 2 — Swiss Public Beta<br/>DE + FR + EN<br/>Post-Tournament Feedback Survey (Trainers)<br/>WebSocket/SSE Live Push · Platform Moderation"]
    R3["Release 3+ — Full Club Operations<br/>Event-Wide Shift & Volunteer Planning (E)<br/>Volunteer Feedback Track · Schedule Emails & Extras"]

    MVP --> R2 --> R3
```

---

## 2. Key Architectural Simplifications for MVP

To keep the MVP lean, reliable on matchday, and fast to build without compromising the core user experience:

1. **Unified Pitcheetah Account (Mandatory & Email-Verified for Organizers & Trainers)**
   - One account per person (email + password, **mandatory email verification**). Any signed-in verified user can **register & manage teams as a Coach/Trainer** (including reusable saved teams & master squads). Creating new Events during the Pilot MVP additionally requires accepted **Pilot Access** (`canCreateEvents`, granted via Platform Admin invitation, `UC-32`); Co-Organizers gain Event access via Event invitation (`UC-05`).
   - **All Email Addresses Verified**: Account emails, invited Co-Organizers, Pilot invitees, distinct Event `contactEmail` addresses (required before publishing), and distinct assigned Team Coach emails are verified via Brevo email links. For **Co-Organizer and Pilot invitations**, opening and redeeming the invitation link counts as email verification; if the invitee has no account yet, they are **required to create one** before gaining access.
   - **Trainer Account is mandatory for team registration** in MVP. This eliminates anonymous guest registration tokens, separate passwordless Magic-Link flows (`/my-registrations`), and duplicate guest-vs-account management portals.
   - **Account Deletion & Role Handover (`UC-33`, `UI-24`)**: Users can request account deletion via their Profile / Account settings. Deletion runs immediately when no active non-finished/non-cancelled Event Organizer or Trainer roles require handover (empty `PRIVATE` draft Events owned solely by the user are auto-deleted); otherwise deletion completes automatically once all nominated verified successors accept.
   - **Spectators, parents, players, and Venue TV** remain **100% zero-login**.
   - **Matchday Desk (Scorekeeper & Speaker)** uses the **Event-scoped Shared Desk Login** (Event Code + Desk Password) for the club laptop.
2. **German (`DE`) Only for Pilot Launch**
   - Full UI copy, SFV terminology, regulations, PDFs, and transactional email templates are maintained strictly in **German (`DE`)** for the pilot MVP (`FR` and `EN` translation files are intentionally omitted until Release 2).
3. **Auto-Polling for Live Views (10–15 s)**
   - Public Live Tournament pages (`UI-03`), Speaker Console (`UI-12`), and Venue TV Display (`UI-05`) refresh via lightweight **HTTP auto-polling (every 10–15 seconds)** rather than WebSockets/SSE — resilient against intermittent indoor hall Wi-Fi drops.
4. **Action-Triggered Core Emails Only**
   - Standard transactional emails only: account verification, password reset, pilot access invitation, co-organizer invitation, account deletion handover invitation, registration received, registration status updates (confirmed / waitlisted / cancelled), trainer self-cancellation notification to organizers, and Event/Tournament cancellation & refund notice to affected coaches.

---

## 3. Scope Matrix by Functional Area

### Area A — Event & Tournament Setup (`UC-01` – `UC-06`)

| Feature | MVP | Deferred Release | Notes |
|---|:---:|:---:|---|
| Unified Account sign-up, login, verification & password reset (`UC-01`) | **Yes** | — | Single account covers both Organizer & Trainer roles |
| Create, edit & delete private/published Event (`UC-02`) | **Yes** | — | Includes discrete multiple Tournament Days (`tournamentDays`), multi-line public Event Description, unpublish (at 0 regs), and permanent deletion of `PRIVATE` draft Events |
| Scheduled registration opening & deadline (Publish now vs. fixed Date + Time; extendable `registrationClosesAt`) | **Yes** | — | — |
| Guided 1-question-per-step Tournament Wizard with live placeholder schedule preview (`UC-03`) | **Yes** | — | All official SFV categories & strength levels (*Stärkeklassen*) |
| Drag & Drop Day Planner (`EventSchedulePlanner`) | **Yes** | — | Proportional tournament blocks, daily time window, overlap/overflow checks |
| Time guideline warnings (min. 50 min playing time / max. 3h presence time) | **Yes** | — | — |
| Guided *Turnierreglement* with SFV rule presets & printable PDF view (`UC-04`, `UI-04`) | **Yes** | — | Indoor Futsal, Indoor Hall, SFV Outdoor 2026/27, *Kinderfussball* |
| Invite & manage Co-Organizers (`UC-05`) | **Yes** | — | Equal permissions per Event |
| Event-scoped Shared Desk Login (`UC-06`) | **Yes** | — | Event Code + rotatable Desk Password |
| Event Activity Log (*Ereignisliste*) | **Yes** | — | Chronological filterable audit log in Organizer Workspace |
| Formal Event / Tournament Cancellation with mass email & refund tracking (`UC-02` 4c, `UC-10`) | **Yes** | — | Individual Tournament or cascading Event cancellation with optional reason, automatic `PAID` refund flags, coach notification emails, public cancelled banners & +3-month retention purge |
| Post-Tournament Feedback Survey for Trainers (`UC-30`) | No | **Release 2** | One-shot Event-wide survey for verified assigned Team Coaches once all non-cancelled Tournaments finish, with anonymous decoupled responses, per-tournament breakdown, and PDF/CSV debrief export *(optional Volunteer track → Release 3+)* |

### Area B — Public Directory, Team Registration & Player Lists (`UC-07` – `UC-12`)

| Feature | MVP | Deferred Release | Notes |
|---|:---:|:---:|---|
| Public Tournament Directory (`UI-01`): Live Spotlight, Upcoming & Past sections, text search, multi-select SFV Category filter | **Yes** | — | Auto-defaults category filter to signed-in Trainer's teams |
| Interactive Swiss Regional Association Map Filter (13 SFV associations) | **Yes** | — | Multi-select toggle + live tournament counts |
| Upcoming Directory filters (*Registration open only*, *Include waitlist*) | **Yes** | — | — |
| Team Registration with Waitlist & multi-team submission (`UC-08`) | **Yes** | — | Requires signed-in Unified Account; supports distinct Team Coach per team |
| Trainer Workspace: saved teams & reusable master squads (`UI-07b`) | **Yes** | — | 1-click registration & player selection from master squad |
| Manually add team by Organizer (`UC-09`) | **Yes** | — | — |
| Organizer registration review, Waitlist management & manual *Paid* flag (`UC-10`) | **Yes** | — | Enforces `maxTeams` capacity guard |
| Printable Payment Receipt (PDF) for Trainer once marked *Paid* | **Yes** | — | — |
| Configurable Player List policy per Tournament (Mandatory vs. None) + automatic SFV birth-year verification (`UC-11`, `UC-12`) | **Yes** | — | DOB strictly private to Organizer & submitting Coach |
| Automatic purge of all Event data (+3 months after Event completion) & manual player-list purge button | **Yes** | — | — |
| Anonymous Guest Registration (private token link without account) & Passwordless Magic-Link Overview (`/my-registrations`) | No | **Dropped / Not needed** | Replaced by mandatory Unified Account |
| Trainer self-cancellation before kickoff (`UC-11`) | **Yes** | — | Standardized 0%/50%/100% charge schedule; notifies Event Organizers by email |

### Area C — Groups & Match Schedule (`UC-13` – `UC-15`)

| Feature | MVP | Deferred Release | Notes |
|---|:---:|:---:|---|
| Auto-generate Groups & Match Schedule across all 4 playing modes (`UC-13`) | **Yes** | — | Group Only, Group + Direct Placement, Group + Knockout, Group + Knockout + Placement |
| Drag & Drop Group Assignment Board (`UC-14`) | **Yes** | — | Includes direct cross-group team swap, intra-group reorder, and same-club warning |
| Publish Schedule, public Live Link & printable QR Code (`UC-15`) | **Yes** | — | — |
| Automatic email to all teams upon schedule publication | No | **Release 2** | OK shares link / QR code directly during pilot |

### Area D — Matchday Operations (`UC-16` – `UC-21`)

| Feature | MVP | Deferred Release | Notes |
|---|:---:|:---:|---|
| Shared Tournament Desk Login (`UC-16`) | **Yes** | — | Separate Event Code + Desk Password for club laptop |
| Round-locked Scorekeeper Console (`UC-17`, `UI-11`) & Knockout/Placement Penalty Shootouts (`UC-18`) | **Yes** | — | Strict round progression prevents accidental edits to past rounds |
| Organizer Result Override (all rounds) | **Yes** | — | — |
| Manual Resolution of Unbreakable Group Ties (`UC-19`) | **Yes** | — | Unlocks knockout/placement brackets |
| Team No-Show / Match Forfeit per *Turnierreglement* (`UC-20`) | **Yes** | — | Applies configured default forfeit score |
| Dedicated Speaker / Announcer Console (`UC-21`, `UI-12`) | **Yes** | — | Read-only Live / Up Next / Finished zones + roster drawer (jersey # & names only, never DOB) |

### Area E — Event-Wide Shift Planning & Volunteers (`UC-22` – `UC-25`)

| Feature | MVP | Deferred Release | Notes |
|---|:---:|:---:|---|
| 2-level Shift Task (*Aufgabe*) & Shift (*Schicht*) plan, direct assignment, unlisted parent self-signup, `.ics` & PDF/CSV exports (`UI-08`, `UI-09`, `UI-16`) | No | **Release 3+** | Explicitly deferred beyond initial tournament pilot |

### Area F — Public Live & Venue TV Views (`UC-26` – `UC-27`)

| Feature | MVP | Deferred Release | Notes |
|---|:---:|:---:|---|
| Public Event Overview (`UI-02`) with Event Description & Tournament list | **Yes** | — | Zero login |
| Public Mobile Live Tournament Page (`UI-03`) | **Yes** | — | *Filter by my team* + Next Match card, Matches & Standings (*Schlussrangliste* + Group Tables), optional hidden scores for *Kinderfussball* |
| Venue TV Display (`UI-05`) | **Yes** | — | 16:9 full-screen board, auto-rotating Matches / Standings, corner QR code, fixed organizer-only URL |
| Real-time push updates (WebSockets / SSE) | No | **Release 2** | Replaced by 10–15 s auto-polling in MVP |

### Area G — Platform Administration & Account Governance (`UC-28` – `UC-29`, `UC-32` – `UC-33`)

| Feature | MVP | Deferred Release | Notes |
|---|:---:|:---:|---|
| Pilot access invitations, user/event-role directory, and Platform Admin appointment (`UC-32`, `UI-21`, `UI-22`) | **Yes — Pilot Access Slice** | — | Pilot organizers require email-bound invitations; Platform Admin is an additional global role; bootstrap is a one-time operator action |
| Account deletion & active-role handover (`UC-33`, `UI-24`) | **Yes** | — | Excludes `CANCELLED` & `FINISHED` tournaments (and `CANCELLED` registrations); auto-deletes sole-organizer empty `PRIVATE` draft Events |
| Event moderation, organizer suspension, and account recovery (`UC-28`–`UC-29`, `UI-23`) | No | **Release 2** | Separate from Pilot Access Slice |

---

## 4. Cross-Cutting MVP Decisions

| Topic | MVP Decision | Deferred |
|---|---|---|
| **Languages** | German (`DE`) only — single `DE` dictionary (UI, SFV labels, PDFs, emails) | French (`FR`) & English (`EN`) in Release 2 |
| **Live Refresh** | Auto-polling every 10–15 seconds | WebSockets / SSE in Release 2 |
| **Transactional Emails** | Account verification, Password reset, Pilot Access invite, Co-Organizer invite, Account deletion handover invite, Registration received, Status changed (Confirmed / Waitlisted / Cancelled), Trainer self-cancellation notification to organizers, Event/Tournament cancellation & refund notice | Schedule-published broadcast email, Volunteer shift emails, Post-tournament feedback survey invite (`UC-30`) |
| **Explicit Permanent v1 Non-Goals** | Unchanged from [vision.md](./vision.md): no online payments/invoicing, no multi-week leagues, no in-app chat, no scheduled reminder emails, no parallel/overlapping tournaments inside one Event, no manual single-match swapping, no matchday mass time-shifting, no Club Admin hierarchy, no TV sponsor overlays | — |
