# Use Cases Index — Pitcheetah

> **Status**: Aligned with [MVP Scope & Release Roadmap](../mvp-scope.md)  
> **Scope**: Complete functional use case catalog across all 7 domain areas (technology-agnostic). Every area and use case is explicitly tagged with its target release (`MVP`, `Pilot Access Slice`, `Release 2`, or `Release 3+`).

## Functional Areas

| Area | Document | Use Cases | Target Release |
|---|---|---|---|
| **A. Event & Tournament Setup** | [01-event-and-tournament-setup.md](./01-event-and-tournament-setup.md) | `UC-01` – `UC-06`, `UC-30` | **MVP** *(Event/Tournament cancellation & `UC-30` Trainer Feedback Survey → Release 2; optional Volunteer survey track → Release 3+)* |
| **B. Team Registration & Player Lists** | [02-team-registration-and-player-lists.md](./02-team-registration-and-player-lists.md) | `UC-07` – `UC-12b` | **MVP** *(Unified Account mandatory)* |
| **C. Groups & Match Schedule** | [03-groups-and-schedule.md](./03-groups-and-schedule.md) | `UC-13` – `UC-15` | **MVP** *(Schedule-published broadcast email deferred to Release 2)* |
| **D. Matchday Operations** | [04-matchday-operations.md](./04-matchday-operations.md) | `UC-16` – `UC-21` | **MVP** |
| **E. Shift Planning & Volunteers** | [05-shift-planning-and-volunteers.md](./05-shift-planning-and-volunteers.md) | `UC-22` – `UC-25` | **Deferred — Release 3+** |
| **F. Public & TV Views** | [06-public-and-tv-views.md](./06-public-and-tv-views.md) | `UC-26` – `UC-27` | **MVP** *(Auto-polling 10–15 s; WebSockets/SSE deferred to Release 2)* |
| **G. Platform Administration & Account Governance** | [07-platform-administration.md](./07-platform-administration.md) | `UC-28` – `UC-29`, `UC-32` – `UC-33` | **MVP: Pilot Access (`UC-32`) & Account Deletion (`UC-33`); moderation/support deferred (`UC-28`–`UC-29`)** |

## Complete Catalog Summary

| ID | Use Case | Primary Actor(s) | Target Release |
|---|---|---|---|
| `UC-01` | Unified Account Registration & Sign-In *(Organizer & Trainer)* | Event Organizer, Team Coach / Trainer | **MVP** |
| `UC-02` | Create & Manage Event *(Cancellation & refund cascade → Release 2)* | Event Organizer | **MVP** |
| `UC-03` | Create & Configure Age-Group Tournament | Event Organizer | **MVP** |
| `UC-04` | Build Guided *Turnierreglement* (Tournament Regulations) *(DE in MVP; FR/EN → Release 2)* | Event Organizer | **MVP** |
| `UC-05` | Invite & Manage Co-Organizers | Event Organizer | **MVP** |
| `UC-06` | Manage Event-Scoped Shared Desk Login | Event Organizer | **MVP** |
| `UC-07` | Browse Public Tournament Directory | Team Coach / Trainer, Spectator | **MVP** |
| `UC-08` | Team Self-Registration *(Authenticated Unified Account, with Waitlist)* | Team Coach / Trainer | **MVP** |
| `UC-09` | Manually Add Team | Event Organizer | **MVP** |
| `UC-10` | Review Registrations, Manage Waitlist & Track Entry Fee Flag | Event Organizer | **MVP** |
| `UC-11` | Manage Registration & Mandatory Player List | Team Coach / Trainer | **MVP** |
| `UC-12` | Review Private Player Lists for Age Verification & 3-Month Event Data Purge | Event Organizer | **MVP** |
| `UC-12b` | Download Post-Tournament Receipt (*Quittung*, PDF) | Team Coach / Trainer | **MVP** |
| `UC-13` | Auto-Generate Groups & Match Schedule | Event Organizer | **MVP** |
| `UC-14` | Manually Move Teams Between Groups (Drag & Drop) | Event Organizer | **MVP** |
| `UC-15` | Publish Schedule & Share QR Code / Links | Event Organizer | **MVP** |
| `UC-16` | Sign In to Shared Tournament Desk | Scorekeeper, Speaker | **MVP** |
| `UC-17` | Enter & Update Live Match Results | Scorekeeper, Event Organizer | **MVP** |
| `UC-18` | Record Knockout / Placement Penalty Shootout Result | Scorekeeper, Event Organizer | **MVP** |
| `UC-19` | Manually Resolve Unbreakable Group Tie | Event Organizer | **MVP** |
| `UC-20` | Mark Team No-Show / Forfeit | Event Organizer | **MVP** |
| `UC-21` | Operate Speaker / Announcer Console (Read-Only) | Speaker | **MVP** |
| `UC-22` | Create & Manage Event-Wide Shift Plan | Event Organizer | **Deferred — Release 3+** |
| `UC-23` | Directly Assign Volunteer / Referee to Shift | Event Organizer | **Deferred — Release 3+** |
| `UC-24` | Parent / Volunteer Self-Signup for Open Shift | Volunteer / Support Staff | **Deferred — Release 3+** |
| `UC-25` | View Personal Shift Details & Organizer Reassignment | Volunteer / Support Staff, Event Organizer | **Deferred — Release 3+** |
| `UC-26` | View Live Public Tournament Page (No Login) | Spectator / Parent / Player, Trainer | **MVP** |
| `UC-27` | Display Venue TV View (No Login) | Spectator / Parent / Player | **MVP** |
| `UC-28` | Oversee & Moderate Platform Events and Organizers | Platform Administrator | **Deferred — Release 2** |
| `UC-29` | Support Locked-Out Organizers | Platform Administrator | **Deferred — Release 2** |
| `UC-30` | Post-Tournament Feedback Survey *(Trainers; Volunteer track → Release 3+)* | Event Organizer, Team Coach / Trainer | **Deferred — Release 2** |
| `UC-32` | Manage Pilot Access, Users & Platform Administrators | Platform Administrator | **MVP (Pilot Access Slice)** |
| `UC-33` | Request Account Deletion & Transfer Active Event Roles | Account Owner, Successor | **MVP** |

## Cross-Cutting Action-Triggered Email Matrix

> Scheduled reminder emails are out of scope for v1. All emails below are triggered immediately by user actions *(German `DE` templates in MVP; `FR` & `EN` added in Release 2)*.

| Triggering Use Case | Recipient | Purpose & Content | Target Release |
|---|---|---|---|
| `UC-01` | Unified Account User *(Organizer / Trainer)* | Account email verification & self-service password reset | **MVP** |
| `UC-05` | Invited Co-Organizer | Invitation link to join the Event as an Event Organizer | **MVP** |
| `UC-32` | Invited Pilot Organizer | Pilot Access invitation link granting Event creation (`canCreateEvents`) | **MVP** |
| `UC-33` | Nominated Successor | Account deletion role-handover acceptance link | **MVP** |
| `UC-08` | Team Coach / Trainer | Registration confirmation (`PENDING` or `WAITLISTED`) linking to Coach Workspace | **MVP** |
| `UC-10` | Team Coach / Trainer | Registration status change (`CONFIRMED`, Promoted from `WAITLISTED`, `PAID`, or `CANCELLED`) | **MVP** |
| `UC-11` | Event Organizers | Notification when a Trainer self-cancels a team registration (including applicable cancellation fee tier) | **MVP** |
| `UC-02` | All Affected Team Coaches | Event/Tournament cancellation & refund notice | **Deferred — Release 2** |
| `UC-15` | All Confirmed Team Coaches | Automatic broadcast email when match schedule is published | **Deferred — Release 2** |
| `UC-29` | Event Organizer | Admin-triggered account recovery email | **Deferred — Release 2** |
| `UC-23` | Volunteer / Support Staff | Direct shift assignment details + `.ics` calendar attachment + private personal link to acknowledge (`UI-09`) | **Deferred — Release 3+** |
| `UC-24` | Volunteer / Support Staff | Guest self-signup email verification link (30-min hold) & shift confirmation with `.ics` attachment + private personal link (`UI-09`) | **Deferred — Release 3+** |
| `UC-22` / `UC-25` | Affected Volunteer(s) | Optional Organizer-confirmed email when a shift's time/arrival/location is edited, a shift is deleted, or a volunteer is removed | **Deferred — Release 3+** |
| `UC-30` | Participating Verified Team Coaches (`trainerEmail`, deduplicated) | One-shot Event-wide post-tournament feedback survey single-use link (`UI-07c`) *(optional Volunteer track → Release 3+)* | **Deferred — Release 2** |
