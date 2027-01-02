# State Machines & Permission Matrices — Pitcheetah

> **Status**: Specification v2 (Aligned with [MVP Scope & Release Roadmap](./mvp-scope.md))  
> **Scope**: Exact definition of all lifecycle states, allowed transitions (including guards, refund consequences, and side effects), and role permissions for **Events**, **Tournaments**, and **Team Registrations**.
> Trainer self-cancellation of one registration as well as Organizer Event/Tournament cancellation and offline refund tracking are in MVP.
> **Diagram Format**: Mermaid `stateDiagram-v2` *(rendered natively on GitHub, VS Code, and standard Markdown viewers)*.

---

## 1. Event Lifecycle (`TournamentEvent`)

An Event groups a tournament weekend (1..N sequential Tournaments) and controls **public visibility**, the **registration window**, **deletion/cancellation**, and **3-month Event-data retention/purging**.

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> PRIVATE : Organizer creates Event (UC-02)

    PRIVATE --> [*] : Delete Private Draft Event\n[Organizer]
    PRIVATE --> PUBLISHED_PRE_REG : Publish\n[at least one Tournament; all schedules generated; registrationOpensAt > now; registrationClosesAt > registrationOpensAt]
    PRIVATE --> PUBLISHED_REG_OPEN : Publish\n[at least one Tournament; all schedules generated; registrationOpensAt <= now < registrationClosesAt]
    PRIVATE --> PUBLISHED_REG_CLOSED : Publish\n[at least one Tournament; all schedules generated; registrationOpensAt < registrationClosesAt <= now]
    PRIVATE --> CANCELLED : Cancel Event\n[Organizer]

    PUBLISHED_PRE_REG --> PRIVATE : Unpublish (Revert to Private)\n[totalRegistrations == 0]
    PUBLISHED_PRE_REG --> PUBLISHED_REG_OPEN : Opening time reached [now >= registrationOpensAt && now < registrationClosesAt]\nOR Organizer sets "Now"
    PUBLISHED_PRE_REG --> PUBLISHED_REG_CLOSED : Deadline reached [now >= registrationClosesAt]
    PUBLISHED_REG_OPEN --> PUBLISHED_REG_CLOSED : Deadline reached [now >= registrationClosesAt]
    PUBLISHED_REG_CLOSED --> PUBLISHED_REG_OPEN : Extend registrationClosesAt\n[Organizer sets future deadline before Event concludes]
    PUBLISHED_PRE_REG --> CANCELLED : Cancel Event\n[Organizer -> cascades to all Tournaments]

    PUBLISHED_REG_OPEN --> PRIVATE : Unpublish (Revert to Private)\n[totalRegistrations == 0]
    PUBLISHED_REG_OPEN --> CANCELLED : Cancel Event\n[Organizer -> cascades + refunds + emails]
    PUBLISHED_REG_OPEN --> COMPLETED : Event concluded\n[all Tournaments FINISHED/CANCELLED or today > endDate]
    PUBLISHED_REG_CLOSED --> PRIVATE : Unpublish (Revert to Private)\n[totalRegistrations == 0]
    PUBLISHED_REG_CLOSED --> CANCELLED : Cancel Event\n[Organizer -> cascades + refunds + emails]
    PUBLISHED_REG_CLOSED --> COMPLETED : Event concluded\n[all Tournaments FINISHED/CANCELLED or today > endDate]

    COMPLETED --> ARCHIVED_PURGED : Event data purged\n[automatic completion + 3 months]
    CANCELLED --> ARCHIVED_PURGED : Event data purged\n[automatic completion + 3 months]

    ARCHIVED_PURGED --> [*]
```

### States in Detail

| State | Definition / Condition | Public Visibility |
|---|---|---|
| **`PRIVATE`** *(Draft)* | `published === false && !cancelled` *(initial state of every newly created Event; may be permanently deleted)* | **Hidden** from the public directory and direct URLs (returns Not Found for non-organizers). |
| **`PUBLISHED_PRE_REG`** *(Published, Registration Scheduled)* | `published === true && !cancelled && now < registrationOpensAt` | **Visible** in directory & direct links including Tournaments & *Turnierreglement*; registration displays opening and deadline times and stays locked. |
| **`PUBLISHED_REG_OPEN`** *(Published, Registration Open)* | `published === true && !cancelled && registrationOpensAt <= now < registrationClosesAt` | **Visible**; frictionless team self-registration (`UC-08`) is enabled for all open Tournaments. |
| **`PUBLISHED_REG_CLOSED`** *(Published, Registration Closed)* | `published === true && !cancelled && now >= registrationClosesAt` | **Visible**; new team registrations are blocked across every Tournament in the Event *(Organizer may extend `registrationClosesAt` to reopen)*. |
| **`CANCELLED`** | `cancelled === true` *(with optional cancellation reason)* | If previously published: **Visible with a prominent `CANCELLED` banner & reason**; all registrations blocked, all non-finished Tournaments cancelled cascadingly, all `PAID` teams flagged for **refund**, cancellation emails sent to all team coaches. |
| **`COMPLETED`** | Event end date passed / all Tournaments `FINISHED` or `CANCELLED`, Event data still retained (within 3-month retention window) | **Visible** (finished Tournaments open directly on **Final Standings**); registration closed. |
| **`ARCHIVED_PURGED`** *(Event Data Purged)* | Automatically 3 months after Event completion *(a cancelled Tournament's own data is purged 3 months after its cancellation)* | Purged Event/Tournament data and snapshots are **permanently deleted and no longer publicly or privately accessible**. |

### Key Event Guards
- **Delete Private Draft Guard**: An Organizer may permanently delete an Event **only while `published === false`** (`PRIVATE`). Deleting a `PRIVATE` Event removes its Tournaments, any manual draft registrations, invitations, activity logs, and verification tokens.
- **Publication Guard**: An Event can be published only when it contains at least one Tournament and every Tournament has generated matches (`matches.length > 0`). If either condition fails, publication is rejected with `409 INVALID_STATE_TRANSITION`; the Event remains private. `schedulePublished` may remain false, which allows registration to remain open while the generated schedule is visible on the public Tournament detail page.
- **Registration Window & Deadline Extension**: `registrationClosesAt` is required when publishing and must be later than `registrationOpensAt`. The state transition is derived from the timestamps; no scheduled job is required. `registrationOpensAt` may only be modified while `now < registrationOpensAt` (`PUBLISHED_PRE_REG`). `registrationClosesAt` may be updated — including **extended into the future after it has passed** (`PUBLISHED_REG_CLOSED → PUBLISHED_REG_OPEN`) — as long as the Event has not concluded (`!COMPLETED`) and `registrationClosesAt > registrationOpensAt`. At `now >= registrationClosesAt`, registration submission is rejected for every Tournament in the Event, even if an individual Tournament's registration toggle is open. The deadline does not cancel, remove, or alter existing registrations.
- **Unpublish Guard (`PUBLISHED → PRIVATE`)**: **Allowed ONLY while `totalRegistrations === 0` across the entire Event.** Once at least one team has registered in any Tournament, the Event can no longer be silently reverted to `PRIVATE` — it must be explicitly **Cancelled (`→ CANCELLED`)** if it cannot take place.
- **Event Cancellation (`→ CANCELLED`)**: Automatically cascades to all non-finished Tournaments (`Tournament → CANCELLED`), cancels all active team registrations (`PENDING`, `WAITLISTED`, `CONFIRMED`, `PAID` → `CANCELLED`, `0%` cancellation fee), marks every previously `PAID` registration with **`refundRequired = true`** (`refundProcessed = false`), and sends one consolidated cancellation email per affected team coach. Already-`FINISHED` Tournaments remain `FINISHED`. The cancelled Event is purged automatically 3 months after `cancelledAt` (or `endDate`, whichever is earlier).

### Permission Matrix — Event States

| Action | `PRIVATE` | `PUBLISHED_PRE_REG` | `PUBLISHED_REG_OPEN` | `PUBLISHED_REG_CLOSED` | `CANCELLED` | `COMPLETED` | `ARCHIVED_PURGED` |
|---|---|---|---|---|---|---|---|
| **View Event in public directory & via link** | Organizer only | Public (All) | Public (All) | Public (All) | Public *(if published, with Cancelled banner)* | Public (All) | **Deleted (404)** |
| **Edit Event details, daily window & regulations** | Organizer | Organizer | Organizer | Organizer | No | Limited | **Deleted** |
| **Create / delete Tournaments** | Organizer | **No** *(Event already published)* | **No** *(Event already published)* | **No** *(Event already published)* | No | No | **Deleted** |
| **Edit Tournament structural format & Day Planner slot** | Organizer | Organizer *(while `!schedulePublished && !hasStarted`; regenerates draft schedule & snapshots)* | Organizer *(while `!schedulePublished && !hasStarted`; regenerates draft schedule & snapshots)* | Organizer *(while `!schedulePublished && !hasStarted`; regenerates draft schedule & snapshots)* | No | No | **Deleted** |
| **Delete Event (`PRIVATE → [*]`)** | **Organizer** | No | No | No | No | No | **Deleted** |
| **Publish Event (`→ PUBLISHED`)** | Organizer | — | — | — | No | No | **Deleted** |
| **Extend `registrationClosesAt`** | — | Organizer | Organizer | **Organizer** *(reopens)* | No | No | **Deleted** |
| **Unpublish Event (`→ PRIVATE`)** | — | Organizer ***(only if 0 teams registered!)*** | Organizer ***(only if 0 teams registered!)*** | Organizer ***(only if 0 teams registered!)*** | No | No | **Deleted** |
| **Cancel Event (`→ CANCELLED`)** | Organizer | Organizer | Organizer | Organizer | — | No | **Deleted** |
| **Mark refunds as processed for `PAID` teams** | — | — | Organizer | Organizer | **Organizer** | Organizer | **Deleted** |
| **Self-register teams (`UC-08`)** | No | No | **Trainer** | **No** | **No** | No | **Deleted** |
| **View / manually purge private player lists (`UC-12`)** | Organizer | Organizer | Organizer | Organizer | Organizer | Organizer | **Deleted / Purged** |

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
| **Cancel Tournament (`→ CANCELLED`)** | Organizer | Organizer | Organizer | Organizer *(abort)* | No | — |
| **Trainer: edit team coach & player list** | Trainer *(if Event published)* | Trainer | Trainer *(until kickoff)* | **Locked** | **Locked** | **Read-only** *(cancellation + refund notice)* |
| **Scorekeeper: start rounds, enter scores & close rounds (`UC-17`)** | No | No | Scorekeeper *(start Round 1 only; scores locked until started)* | Scorekeeper *(active round, started matches only)* | **Locked** | **Locked** |
| **Organizer: modify match results & statuses (`UI-20`)** | No | No | **Locked** *(until started)* | **Organizer** *(any round)* | **Organizer** *(post-tournament corrections)* | **Locked** |
| **Organizer: team No-Show & single-match Forfeit (`UC-20`)** | No | No | **Organizer** *(matchday forfeit allowed)* | **Organizer** | **Organizer** *(single-match forfeit)* | **Locked** |
| **Organizer: manage refund statuses** | Organizer | Organizer | Organizer | Organizer | Organizer | **Organizer** |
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

    PAID --> CONFIRMED : Organizer: Undo Paid\n[!tournament.cancelled]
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
| `PAID` | **`CONFIRMED`** | **Organizer only** *(Undo Paid)* | `!tournament.cancelled` | Reverts an accidental payment mark; remains active participant (`confirmedTeamsCount` unchanged). |
| `CONFIRMED` | **`WAITLISTED`** | **Organizer only** | **`!hasStarted`** & `!tournament.cancelled` | Team removed from active teams & unstarted groups (`confirmedTeamsCount - 1`), **slot immediately freed**, status email. |
| `CONFIRMED` | **`CANCELLED`** | **Organizer** *(MVP)* · **Trainer *(with policy checkbox)*** | **`!hasStarted`** | Team removed from active teams & unstarted groups (`confirmedTeamsCount - 1`), **slot immediately freed**; notification email to coach *(and to Organizer on trainer self-cancel)*. |
| `PAID` | **`CANCELLED`** | **Organizer** *(MVP)* · **Trainer *(with policy checkbox)*** | **`!hasStarted`** | Team removed from active teams & unstarted groups (`confirmedTeamsCount - 1`), **slot immediately freed**; sets **`refundRequired = true`** (except Trainer self-cancellation with `100%` charge) and notifies Organizer/coach. |
| `PAID` | **`WAITLISTED`** | **FORBIDDEN** | — | *Disallowed because the entry fee has already been paid.* |
| `CONFIRMED` / `PAID` | **`NO_SHOW`** | **Organizer only** | Matchday (`UC-20`) | All scheduled/live matches of the team are automatically scored as **Forfeit** using the Tournament Regulations' forfeit score. |

### Permission Matrix — Team Registration States

| Action | `PENDING` | `WAITLISTED` | `CONFIRMED` | `PAID` | `CANCELLED` | `NO_SHOW` |
|---|---|---|---|---|---|---|
| **Counts toward `confirmedTeamsCount` & shown on Group Board** | No | No | **Yes** | **Yes** | No | Remains in schedule *(Forfeit)* |
| Trainer cancellation | Allowed | Allowed | Policy acceptance | Policy acceptance | Already cancelled | Blocked |
| **Trainer: Edit Team Coach** | **Allowed** *(until kickoff)* | **Allowed** *(until kickoff)* | **Allowed** *(until kickoff)* | **Allowed** *(until kickoff)* | No | No |
| **Trainer: Edit Player List** | **No** *(confirm first)* | **No** *(promote first)* | **Allowed** *(until kickoff, if mandatory)* | **Allowed** *(until kickoff, if mandatory)* | No | No |
| **Organizer: Edit Team Coach & Player List** | **Allowed** *(coach only)* | **Allowed** *(coach only)* | **Allowed** | **Allowed** | Limited | Limited |
| **Organizer: Confirm / Promote (`→ CONFIRMED`)** | **Allowed** *(if `< maxTeams`)* | **Allowed** *(if `< maxTeams`)* | — | **Allowed** *(undo paid)* | No | No |
| **Organizer: Move to Waitlist (`→ WAITLISTED`)** | **Allowed** | — | **Allowed** *(before kickoff)* | **FORBIDDEN** | No | No |
| **Organizer: Mark Paid (`→ PAID`)** | No *(confirm first)* | No *(promote first)* | **Allowed** | — | No | No |
| **Organizer: Cancel (`→ CANCELLED`)** | **Allowed** | **Allowed** | **Allowed** *(before kickoff)* | **Allowed** *(before kickoff → `refundRequired`)* | — | No |
| **Organizer: Mark Refund Processed** | — | — | — | — | **Allowed** *(if `refundRequired`)* | — |
| **Organizer: Mark No-Show / Forfeit (`→ NO_SHOW`)** | No | No | **Allowed** *(Matchday)* | **Allowed** *(Matchday)* | No | — |

---

## 4. Volunteer Shift Assignment State Machine *(Deferred — Release 3+)*

```mermaid
stateDiagram-v2
    [*] --> PENDING_VERIFICATION : Guest self-signup (UC-24)\n[30-min hold, slot reserved]
    [*] --> CONFIRMED : Signed-in verified user self-signup (UC-24)\n[immediate, slot reserved]
    [*] --> ASSIGNED : Organizer direct assignment (UC-23)\n[no expiry, slot reserved]

    PENDING_VERIFICATION --> CONFIRMED : Volunteer clicks email\nverification link [before expiresAt]
    PENDING_VERIFICATION --> [*] : Hold expires after 30 min\n(slot automatically freed)
    PENDING_VERIFICATION --> [*] : Organizer removes / deletes shift

    ASSIGNED --> CONFIRMED : Volunteer clicks acknowledge\nlink on UI-09
    ASSIGNED --> [*] : Organizer removes / reassigns / deletes shift

    CONFIRMED --> [*] : Organizer removes / reassigns / deletes shift
```

### Transition Table & Capacity Rules (`ShiftAssignment`)

| From | To | Allowed Actors | Guard / Precondition | Side Effects |
|---|---|---|---|---|
| `[*]` | **`PENDING_VERIFICATION`** | Guest Volunteer (`UC-24`) | `shiftSignupOpen`, task is `OPEN_SELF_SIGNUP`, active holds + assigned + confirmed `< headcountNeeded` | Temporarily reserves slot for **30 minutes** (`expiresAt = now + 30m`); sends Brevo email verification link. |
| `[*]` | **`CONFIRMED`** | Signed-in verified Pitcheetah User (`UC-24`) | `shiftSignupOpen`, task is `OPEN_SELF_SIGNUP`, capacity available | Immediately locks slot; sends confirmation email with `.ics` attachment + private personal shift link (`UI-09`) and surfaces shift in user's account. |
| `[*]` | **`ASSIGNED`** | **Event Organizer only** (`UC-23`) | Capacity available | Immediately locks slot (**never expires**); sends assignment email with `.ics` attachment + private personal link (`UI-09`) to acknowledge. |
| `PENDING_VERIFICATION` | **`CONFIRMED`** | Guest Volunteer (`UC-24`) | Valid unused verification token & `now <= expiresAt` | Converts temporary hold to permanent slot; sends confirmation / unlocks `UI-09` (with `.ics` download). |
| `PENDING_VERIFICATION` | `[*]` *(Expired)* | System | `now > expiresAt` | Releases slot immediately for other volunteers. |
| `ASSIGNED` | **`CONFIRMED`** | Volunteer (`UC-25`) | Valid `personalAccessToken` (or matching verified Pitcheetah account) | Marks shift as acknowledged for Organizer visibility in `UI-16`. |
| `PENDING_VERIFICATION` / `ASSIGNED` / `CONFIRMED` | `[*]` *(Removed)* | **Event Organizer only** (`UC-25`) | Organizer confirms removal or shift deletion | Frees slot; prompts Organizer to notify affected volunteer(s) by email *(checked by default)*. Volunteer self-cancellation is **strictly forbidden**. |

---

## 5. Post-Tournament Feedback Survey State Machine *(Deferred — Release 2)*

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Organizer configures & previews survey\n(allowed anytime before send)
    DRAFT --> OPEN : Organizer clicks 'Send Survey' (one-shot)\n[all non-cancelled Tournaments are FINISHED\n& >= 1 eligible coach]
    OPEN --> CLOSED : Auto-closes 14 days after sentAt\nOR Organizer closes manually early
    CLOSED --> [*] : Purged at +3 months with Event\n(or manual Organizer purge)
```

### Transition Rules (`EventSurvey` — `UC-30`)

| From | To | Allowed Actors | Guard / Precondition | Side Effects |
|---|---|---|---|---|
| `[*]` | **`DRAFT`** | Event Organizer | Event exists | Saves toggleable default questions + 0..3 custom questions (`RATING_1_5` or `TEXT`); live mobile preview available anytime. |
| `DRAFT` | **`OPEN`** | Event Organizer | **All non-cancelled Tournaments are `FINISHED`** & `>= 1` eligible verified assigned Team Coach (`CONFIRMED`/`PAID`, non-`NO_SHOW`) | Strictly **one-shot send**: generates 1 single-use `SurveyInvitation` per unique coach email, emails personalized links via Brevo, locks question schema, sets `closesAt = sentAt + 14 days`. No reminder or re-send action exists. |
| `OPEN` | **`CLOSED`** | System / Event Organizer | `now >= closesAt` OR Organizer manually closes | Blocks further submissions; aggregated debrief summary & PDF/CSV exports remain accessible until Event retention purge (or manual purge). |

---

## 6. System-Wide Cross-Cutting Invariants

1. **No Silent Unpublishing with Registered Teams**: Once at least one team has registered in an Event, `PUBLISHED → PRIVATE` is blocked; cancelling the Event must happen explicitly via `→ CANCELLED` with automated coach notifications.
2. **No Paid Teams on Waitlist**: `PAID → WAITLISTED` is strictly prohibited. All financial unwinds flow explicitly through `CANCELLED` + `refundRequired` / `refundProcessed`.
3. **Post-Kickoff Lock**: Once the first match starts (`hasStarted === true`), trainers can no longer edit player lists, change the responsible coach, or self-cancel; matchday absences are handled via `NO_SHOW` / Forfeit by the Organizer.
4. **Child Privacy Invariant**: Player Dates of Birth are never exposed to Public pages, TV Displays, or the Speaker Console. All Event data, including player lists *(Release 2 survey data and Release 3+ volunteer shift data)*, is permanently purged 3 months after Event completion (player lists, survey responses, and volunteer data may be manually purged sooner by an Organizer).
5. **Mandatory Team Responsible Coach**: Every `TeamRegistration` in every state must carry a valid Team Responsible Coach with **Name, Email, and Phone Number**.
6. **Volunteer Privacy & No Self-Cancel *(Deferred — Release 3+)***: Unlisted open-shift pages (`UI-08`) display only anonymous slot counts (never other volunteers' names). Volunteers cannot cancel or withdraw online; only Event Organizers can remove or reassign volunteer slots.
7. **Decoupled Survey Anonymity *(Deferred — Release 2+)***: `SurveyResponse` records never store `invitationId`, `registrationId`, `userId`, or `email`; anonymity is preserved by architecture unless the respondent explicitly fills in the optional follow-up contact field.
