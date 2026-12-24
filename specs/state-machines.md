# State Machines & Permission Matrices — Pitcheetah

> **Status**: Specification v2 (Aligned with [MVP Scope & Release Roadmap](./mvp-scope.md))  
> **Scope**: Exact definition of all lifecycle states, allowed transitions (including guards, refund consequences, and side effects), and role permissions for **Events**, **Tournaments**, and **Team Registrations**.  
> Trainer cancellation of one registration is in MVP. Event and tournament cancellation remain deferred.
> **Diagram Format**: Mermaid `stateDiagram-v2` *(rendered natively on GitHub, VS Code, and standard Markdown viewers)*.

---

## 1. Event Lifecycle (`TournamentEvent`)

An Event groups a tournament weekend (1..N sequential Tournaments) and controls **public visibility**, the **registration opening window**, **cancellation**, and **private player-list retention/purging**.

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> PRIVATE : Organizer creates Event (UC-02)

    PRIVATE --> PUBLISHED_PRE_REG : Publish\n[registrationOpensAt > now]
    PRIVATE --> PUBLISHED_REG_OPEN : Publish\n[registrationOpensAt <= now ("Now")]
    PRIVATE --> CANCELLED : Cancel Event\n[Organizer]

    PUBLISHED_PRE_REG --> PRIVATE : Unpublish (Revert to Private)\n[totalRegistrations == 0]
    PUBLISHED_PRE_REG --> PUBLISHED_REG_OPEN : Opening time reached [now >= registrationOpensAt]\nOR Organizer sets "Now"
    PUBLISHED_PRE_REG --> CANCELLED : Cancel Event\n[Organizer -> cascades to all Tournaments]

    PUBLISHED_REG_OPEN --> PRIVATE : Unpublish (Revert to Private)\n[totalRegistrations == 0]
    PUBLISHED_REG_OPEN --> PUBLISHED_PRE_REG : Reschedule opening time\n[totalRegistrations == 0]
    PUBLISHED_REG_OPEN --> CANCELLED : Cancel Event\n[Organizer -> cascades + refunds + emails]
    PUBLISHED_REG_OPEN --> COMPLETED : Event concluded\n[all Tournaments FINISHED/CANCELLED or today > endDate]

    COMPLETED --> ARCHIVED_PURGED : Event data purged\n[automatic completion + 3 months]
    CANCELLED --> ARCHIVED_PURGED : Event data purged\n[automatic completion + 3 months]

    ARCHIVED_PURGED --> [*]
```

### States in Detail

| State | Definition / Condition | Public Visibility |
|---|---|---|
| **`PRIVATE`** *(Draft)* | `published === false && !cancelled` *(initial state of every newly created Event)* | **Hidden** from the public directory and direct URLs (returns Not Found for non-organizers). |
| **`PUBLISHED_PRE_REG`** *(Published, Registration Scheduled)* | `published === true && !cancelled && now < registrationOpensAt` | **Visible** in directory & direct links including Tournaments & *Turnierreglement*; registration displays *"Registration opens on `<date> <time>`"* and stays locked. |
| **`PUBLISHED_REG_OPEN`** *(Published, Registration Open)* | `published === true && !cancelled && now >= registrationOpensAt` | **Visible**; frictionless team self-registration (`UC-08`) is enabled for all open Tournaments. |
| **`CANCELLED`** *(Deferred — Release 2)* | `cancelled === true` *(with optional cancellation reason)* | If previously published: **Visible with a prominent `CANCELLED` banner & reason**; all registrations blocked, all non-finished Tournaments cancelled cascadingly, all `PAID` teams flagged for **refund**, cancellation emails sent to all team coaches. |
| **`COMPLETED`** | Event end date passed / all Tournaments `FINISHED` or `CANCELLED`, Event data still retained (`!eventDataPurgedAt`) | **Visible** (finished Tournaments open directly on **Final Standings**); registration closed. |
| **`ARCHIVED_PURGED`** *(Event Data Purged)* | `eventDataPurgedAt != null` *(automatically 3 months after Event completion; a cancelled Tournament's own data is purged 3 months after its cancellation)* | Purged Event/Tournament data and snapshots are permanently deleted and no longer publicly visible. |

### Key Event Guards
- **Unpublish Guard (`PUBLISHED → PRIVATE`)**: **Allowed ONLY while `totalRegistrations === 0` across the entire Event.** Once at least one team has registered in any Tournament, the Event can no longer be silently reverted to `PRIVATE` — it must be explicitly **Cancelled (`→ CANCELLED`)** if it cannot take place.
- **Event Cancellation (`→ CANCELLED`) *(Deferred — Release 2)***: Automatically cascades to all non-finished Tournaments (`Tournament → CANCELLED`), cancels all active team registrations, marks every previously `PAID` registration with **`refundRequired = true`**, and emails all affected team coaches.

### Permission Matrix — Event States

| Action | `PRIVATE` | `PUBLISHED_PRE_REG` | `PUBLISHED_REG_OPEN` | `CANCELLED` | `COMPLETED` | `ARCHIVED_PURGED` |
|---|---|---|---|---|---|---|
| **View Event in public directory & via link** | Organizer only | Public (All) | Public (All) | Public *(if published, with Cancelled banner)* | Public (All) | Public (All) |
| **Edit Event details, daily window & regulations** | Organizer | Organizer | Organizer | No | Limited | Read-only |
| **Create Tournaments / use Day Planner / edit format** | Organizer | Organizer *(unpublished)* | Organizer *(unpublished)* | No | No | No |
| **Publish Event (`→ PUBLISHED`)** | Organizer | — | — | No | No | No |
| **Unpublish Event (`→ PRIVATE`)** | — | Organizer ***(only if 0 teams registered!)*** | Organizer ***(only if 0 teams registered!)*** | No | No | No |
| **Cancel Event (`→ CANCELLED`) *(Deferred — Release 2)*** | Organizer | Organizer | Organizer | — | No | No |
| **Mark refunds as processed for `PAID` teams *(Deferred — Release 2)*** | — | — | Organizer | **Organizer** | Organizer | Organizer |
| **Self-register teams (`UC-08`)** | No | No | **Trainer** | **No** | No | No |
| **View / manually purge private player lists (`UC-12`)** | Organizer | Organizer | Organizer | Organizer | Organizer | **Purged** |

---

## 2. Tournament Lifecycle (`Tournament` within an Event)

Individual Tournaments inside an Event can be planned, published, played — or individually cancelled *(e.g., if too few teams registered for a category)*.

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> UNSCHEDULED_DRAFT : Organizer creates Tournament\n(start time open, UI-14b)

    UNSCHEDULED_DRAFT --> SCHEDULED_DRAFT : Placed onto a Day/Time slot\nin Day Planner (Drag & Drop)
    SCHEDULED_DRAFT --> UNSCHEDULED_DRAFT : Removed from Day Planner\n[schedulePublished == false]

    UNSCHEDULED_DRAFT --> CANCELLED : Cancel Tournament\n[Organizer / Event Cancellation]
    SCHEDULED_DRAFT --> CANCELLED : Cancel Tournament\n[Organizer / Event Cancellation]
    SCHEDULE_PUBLISHED --> CANCELLED : Cancel Tournament\n[Organizer / Event Cancellation]
    LIVE --> CANCELLED : Abort / Cancel Tournament\n[Organizer / Event Cancellation]

    SCHEDULED_DRAFT --> SCHEDULE_PUBLISHED : Publish Schedule (UC-15)\n[Groups & matches generated]
    SCHEDULE_PUBLISHED --> LIVE : First round started (UC-17)\n[Scorekeeper / Organizer]
    LIVE --> FINISHED : All matches FINISHED or FORFEITED\n[Final Standings complete]

    FINISHED --> [*]
    CANCELLED --> [*]
```

### Permission Matrix — Tournament States

| Action | `UNSCHEDULED_DRAFT` | `SCHEDULED_DRAFT` | `SCHEDULE_PUBLISHED` | `LIVE` | `FINISHED` | `CANCELLED` |
|---|---|---|---|---|---|---|
| **Edit Tournament format & Day Planner slot** | Organizer | Organizer | **Locked** | **Locked** | **Locked** | **Locked** |
| **Group Assignment DnD (assign / reorder / swap)** | Organizer | Organizer | Organizer *(until kickoff)* | **Locked** | **Locked** | **Locked** |
| **Cancel Tournament (`→ CANCELLED`) *(Deferred — Release 2)*** | Organizer | Organizer | Organizer | Organizer *(abort)* | No | — |
| **Trainer: edit team coach & player list** | Trainer *(if Event published)* | Trainer | Trainer *(until kickoff)* | **Locked** | **Locked** | **Read-only** *(cancellation + refund notice)* |
| **Scorekeeper: start rounds, enter scores & close rounds (`UC-17`)** | No | No | Scorekeeper *(start)* | Scorekeeper *(active round only)* | **Locked** | **Locked** |
| **Organizer: manage refund statuses *(Deferred — Release 2)*** | Organizer | Organizer | Organizer | Organizer | Organizer | **Organizer** |
| **Public visibility** | Hidden *(if Event private)* | Registration card | Match schedule | Live view (`LIVE`) | **Final Standings** | **`CANCELLED` banner + reason** |

- **Cancelled Tournament Retention**: A cancelled Tournament and all data scoped to it are permanently purged 3 months after the cancellation timestamp, even if other Tournaments in the Event remain active. This cancelled Tournament does not require an Organizer or Trainer role handover during account deletion.

---

## 3. Team Registration Lifecycle (`TeamRegistration`)

Every team registration follows strict capacity, payment, and cancellation invariants:

> **Core Invariants**:
> 1. **Hard Capacity Limit**: `count(CONFIRMED) + count(PAID) <= tournament.maxTeams` holds **at all times**.
> 2. **No Waitlist Downgrade for `PAID` Teams**: A team that has already paid (`PAID`) **cannot** be moved back to `WAITLISTED` *(because money has already been transferred)*.
> 3. **Cancellation Allowed Before Kickoff**: Both `CONFIRMED` and `PAID` teams may be cancelled before tournament kickoff by the **Organizer** (**MVP**). Trainer self-cancellation is available in MVP under the published tournament cancellation policy.

### State Diagram

```mermaid
stateDiagram-v2
    state "Submission (UC-08 / UC-09)" as entry <<choice>>

    [*] --> entry : Team registration submitted\n(Team Coach: Name, Email, Phone required)

    entry --> PENDING : [confirmedCount < maxTeams]\n(Default for all fresh registrations)
    entry --> WAITLISTED : [confirmedCount >= maxTeams]\n(Tournament full -> automatic Waitlist)

    PENDING --> CONFIRMED : Organizer: Confirm\n[confirmedCount < maxTeams]
    PENDING --> WAITLISTED : Organizer: Move to Waitlist
    PENDING --> CANCELLED : Trainer: Self-Cancel\nOR Organizer / Tournament Cancellation

    WAITLISTED --> CONFIRMED : Organizer: Promote\n[confirmedCount < maxTeams]
    WAITLISTED --> CANCELLED : Trainer: Self-Cancel\nOR Organizer / Tournament Cancellation

    CONFIRMED --> PAID : Organizer: Mark Paid
    CONFIRMED --> WAITLISTED : Organizer: Move to Waitlist\n[!hasStarted] (frees confirmed slot!)
    CONFIRMED --> CANCELLED : Trainer: Cancel [!hasStarted, policy accepted -> email Organizer]\nOR Organizer / Tournament Cancellation [!hasStarted]
    CONFIRMED --> NO_SHOW : Organizer: Mark No-Show\n(Matchday -> Forfeit UC-20)

    PAID --> CANCELLED : Trainer: Cancel [!hasStarted, policy accepted -> email Organizer, refundRequired]\nOR Organizer / Tournament Cancellation [!hasStarted, refundRequired]
    PAID --> NO_SHOW : Organizer: Mark No-Show\n(Matchday -> Forfeit UC-20)

    CANCELLED --> [*]
    NO_SHOW --> [*]
```

### Transition Table (Actor, Guard & Side Effects)

| From | To | Allowed Actors | Guard / Precondition | Side Effects |
|---|---|---|---|---|
| `[*]` | **`PENDING`** | Trainer (`UC-08`), Organizer (`UC-09`) | `confirmedCount < maxTeams` & Event/Tournament not cancelled | Confirmation email sent to submitter (+ distinct team coach if overridden) linking to Unified Account workspace. Does **not** consume confirmed capacity. |
| `[*]` | **`WAITLISTED`** | System (`UC-08`), Organizer (`UC-09`) | On `UC-08`: automatic when `confirmedCount >= maxTeams`. | Waitlist confirmation email linking to Unified Account workspace. |
| `PENDING` | **`CONFIRMED`** | **Organizer only** | **`confirmedCount < maxTeams`** & `!tournament.cancelled` | Team becomes active participant (`confirmedTeamsCount + 1`), appears on Group Assignment Board, status email to coach. |
| `PENDING` | **`WAITLISTED`** | **Organizer only** | `!tournament.cancelled` | Status email to team coach. |
| `PENDING` | **`CANCELLED`** | **Organizer** *(MVP)* · **Trainer** | `!hasStarted` | Confirmation email to coach. |
| `WAITLISTED` | **`CONFIRMED`** | **Organizer only** *(Promote)* | **`confirmedCount < maxTeams`** & `!tournament.cancelled` | Team becomes active participant (`confirmedTeamsCount + 1`), appears on Group Assignment Board, status email. |
| `WAITLISTED` | **`CANCELLED`** | **Organizer** *(MVP)* · **Trainer** | `!hasStarted` | Confirmation email to coach. |
| `CONFIRMED` | **`PAID`** | **Organizer only** | `!tournament.cancelled` | Remains active participant (`confirmedTeamsCount` unchanged), status email. |
| `CONFIRMED` | **`WAITLISTED`** | **Organizer only** | **`!hasStarted`** & `!tournament.cancelled` | Team removed from active teams & unstarted groups (`confirmedTeamsCount - 1`), **slot immediately freed**, status email. |
| `CONFIRMED` | **`CANCELLED`** | **Organizer** *(MVP)* · **Trainer *(with policy checkbox)*** | **`!hasStarted`** | Team removed from active teams & unstarted groups (`confirmedTeamsCount - 1`), **slot immediately freed**; notification email to coach *(and to Organizer on trainer self-cancel)*. |
| `PAID` | **`CANCELLED`** | **Organizer** *(MVP)* · **Trainer *(with policy checkbox)*** | **`!hasStarted`** | Team removed from active teams & unstarted groups (`confirmedTeamsCount - 1`), **slot immediately freed**; *(Release 2)* sets **`refundRequired = true`** and notifies Organizer/coach. |
| `PAID` | **`WAITLISTED`** | **FORBIDDEN** | — | *Disallowed because the entry fee has already been paid.* |
| `CONFIRMED` / `PAID` | **`NO_SHOW`** | **Organizer only** | Matchday (`UC-20`) | All scheduled/live matches of the team are automatically scored as **Forfeit** using the Tournament Regulations' forfeit score. |

### Permission Matrix — Team Registration States

| Action | `PENDING` | `WAITLISTED` | `CONFIRMED` | `PAID` | `CANCELLED` | `NO_SHOW` |
|---|---|---|---|---|---|---|
| **Counts toward `confirmedTeamsCount` & shown on Group Board** | No | No | **Yes** | **Yes** | No | Remains in schedule *(Forfeit)* |
| Trainer cancellation | Allowed | Allowed | Policy acceptance | Policy acceptance | Already cancelled | Blocked |
| **Trainer: Edit Team Coach & Player List** | **Allowed** *(until kickoff)* | **Allowed** *(until kickoff)* | **Allowed** *(until kickoff)* | **Allowed** *(until kickoff)* | No | No |
| **Organizer: Edit Team Coach & Player List** | **Allowed** | **Allowed** | **Allowed** | **Allowed** | Limited | Limited |
| **Organizer: Confirm / Promote (`→ CONFIRMED`)** | **Allowed** *(if `< maxTeams`)* | **Allowed** *(if `< maxTeams`)* | — | — | No | No |
| **Organizer: Move to Waitlist (`→ WAITLISTED`)** | **Allowed** | — | **Allowed** *(before kickoff)* | **FORBIDDEN** | No | No |
| **Organizer: Mark Paid (`→ PAID`)** | No *(confirm first)* | No *(promote first)* | **Allowed** | — | No | No |
| **Organizer: Cancel (`→ CANCELLED`)** | **Allowed** | **Allowed** | **Allowed** *(before kickoff)* | **Allowed** *(before kickoff → `refundRequired`)* | — | No |
| **Organizer: Mark Refund Processed *(Deferred — Release 2)*** | — | — | — | — | **Allowed** *(if `refundRequired`)* | — |
| **Organizer: Mark No-Show / Forfeit (`→ NO_SHOW`)** | No | No | **Allowed** *(Matchday)* | **Allowed** *(Matchday)* | No | — |

---

## 4. System-Wide Cross-Cutting Invariants

1. **No Silent Unpublishing with Registered Teams**: Once at least one team has registered in an Event, `PUBLISHED → PRIVATE` is blocked; cancelling the Event must happen explicitly via `→ CANCELLED` with automated coach notifications.
2. **No Paid Teams on Waitlist**: `PAID → WAITLISTED` is strictly prohibited. All financial unwinds flow explicitly through `CANCELLED` + `refundRequired` / `refundProcessed`.
3. **Post-Kickoff Lock**: Once the first match starts (`hasStarted === true`), trainers can no longer edit player lists, change the responsible coach, or self-cancel; matchday absences are handled via `NO_SHOW` / Forfeit by the Organizer.
4. **Child Privacy Invariant**: Player Dates of Birth are never exposed to Public pages, TV Displays, or the Speaker Console. All Event data, including player lists, is permanently purged 3 months after Event completion (player lists may be manually purged sooner by an Organizer).
5. **Mandatory Team Responsible Coach**: Every `TeamRegistration` in every state must carry a valid Team Responsible Coach with **Name, Email, and Phone Number**.
