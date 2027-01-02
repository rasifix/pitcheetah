# Area B — Team Registration & Mandatory Player Lists (`UC-07` – `UC-12b`)

> **Release Status**: **MVP** *(aligned with [mvp-scope.md](../mvp-scope.md))*  
> **MVP Scope Notes**:
> - A **Unified Pitcheetah Account is mandatory** for Team Coaches / Trainers to register and manage teams *(anonymous guest management tokens and passwordless Magic Links are dropped to reduce complexity)*.
> - Trainer self-cancellation is available in MVP.

---

## `UC-07`: Browse Public Tournament Directory

- **Primary Actor**: Team Coach / Trainer, Spectator
- **Preconditions**: One or more Events are **Published** (`UC-02`). Private (unpublished) Events are strictly hidden from all non-organizers.
- **Trigger**: Visitor opens the public platform site.
- **Main Success Scenario**:
  1. System displays the public directory *(German `DE` only in Pilot MVP)* of upcoming **published** Events and their age-group Tournaments, including dates, SFV categories, strength levels, interactive Swiss Regional Association map filter, and registration availability *(Opens `<date> <time>` / Open Spots / Waitlist / Closed / Live)*.
  2. Visitor selects a Tournament to inspect its details, public *Turnierreglement* (`UC-04`), or proceed to team registration (`UC-08`, once open) / live view (`UC-26`).
- **Postconditions**: Visitor finds relevant published tournaments with zero login required.

---

## `UC-08`: Team Self-Registration (Authenticated Trainer Account, with Waitlist)

- **Primary Actor**: Team Coach / Trainer
- **Preconditions**: Parent Event is **Published**, current date/time is at or after `registrationOpensAt` and before `registrationClosesAt` (`UC-02`), Tournament registration is open, and Trainer is signed into an **email-verified Unified Pitcheetah Account** (`UC-01`) *(prompted to sign in or create & verify an account before submitting)*.
- **Trigger**: Trainer wants to register one or more teams for an Event's tournament(s).
- **Main Success Scenario**:
  1. Trainer opens the registration flow for an Event/Tournament; if not yet signed in, Trainer signs in or creates their **Unified Pitcheetah Account** (`UC-01`).
  2. Contact details (**Name**, **Email**, **Phone Number** — all required) are prefilled from the Trainer's account as the default **Team Responsible (Coach)**.
  3. Submitting person adds **one or multiple teams** *(can pick directly from their saved teams in `UI-07b`, or enter Club Name **required** + optional Team Suffix such as `orange`, `schwarz`, `a` — full team name is always `Club Name` or `Club Name + Suffix`)* across one or several age-group tournaments. By default, the submitting person is assigned as each team's **Team Responsible (Coach)**; for any team, this can be overridden with that team's own coach (**Name**, **Email**, **Phone Number** — e.g., when a youth coordinator / *KiFu-Verantwortlicher* registers 3 teams with 3 different coaches).
  4. System checks remaining confirmed capacity (`CONFIRMED` + `PAID` vs. `maxTeams`) for each selected Tournament:
     - If spots remain (`confirmedCount < maxTeams`): registration status is **always** set to **`PENDING` (*Ausstehend*)** so the Organizer can confirm or move teams to the waitlist.
     - If the tournament is already full (`confirmedCount >= maxTeams`): registration status is **automatically set to `WAITLISTED` (*Warteliste*)** *(clearly communicated before/upon submission)*.
  5. System links the registration(s) to the Trainer's account and sends action-triggered emails:
     - Confirmation email to the submitting Trainer linking to the Coach Workspace (`UI-07b`).
     - For any team where the assigned **Team Responsible (Coach) email** differs from the submitting Trainer's verified email: marks `trainerEmailVerified = false` and sends a verification/assignment email to that coach; opening and confirming the link verifies that email (`trainerEmailVerified = true`).
- **Postconditions**: Team registration(s) appear in the Organizer's review queue (`UC-10`) and in the Trainer's account dashboard (`UI-07b`), where the trainer can manage mandatory player lists later (`UC-11`).
- **Business Rules**:
  - Trainers do not need to submit a player list at registration time.
  - One person *(e.g., a coach or KiFu coordinator)* can register multiple teams in the same tournament or across multiple tournaments of an Event.
  - **Every registered team MUST have a Team Responsible (Coach) with Name, Email, and Phone Number.** By default this is the submitting person, and it can be customized per team at registration time or updated later in the Coach Workspace (`UC-11`).

---

## `UC-09`: Manually Add Team

- **Primary Actor**: Event Organizer
- **Preconditions**: Tournament exists (`UC-03`).
- **Trigger**: Organizer wants to add a host club team or an offline (phone/email) registration directly.
- **Main Success Scenario**:
  1. Organizer enters club name *(required)*, optional team suffix *(e.g., `orange`, `schwarz` — full team name is `Club Name + Suffix`)*, **Team Responsible (Coach)** contact details *(name, email, phone number)*, and initial status *(Pending, Confirmed, Paid, or Waitlisted)*.
  2. System enforces the hard capacity limit (`CONFIRMED` + `PAID` ≤ `maxTeams`): if the tournament is already full, a newly added team cannot be set to `Confirmed`/`Paid` and is placed on `Waitlisted` (or `Pending`) instead.
  3. System adds the team to the Tournament and updates remaining capacity.
- **Postconditions**: Team is part of the Tournament roster.

---

## `UC-10`: Review Registrations, Manage Waitlist & Track Payment Status

- **Primary Actor**: Event Organizer
- **Secondary Actors**: Team Coach / Trainer (email recipient)
- **Preconditions**: One or more team registrations exist (`UC-08`, `UC-09`).
- **Trigger**: Organizer reviews incoming registrations, confirms participation, records offline entry-fee payment, or processes a cancellation request.
- **Main Success Scenario**:
  1. Organizer views active registrations grouped by status (**Pending (*Ausstehend*)**, **Confirmed (*Bestätigt*)**, **Paid (*Bezahlt*)**, **Waitlisted (*Warteliste*)**) alongside tournament capacity (`Confirmed + Paid` vs. max teams), plus a dedicated **Cancelled (*Annulliert*)** tab (excluded from active lists/counts by default) and `No-Show` visibility.
  2. Organizer advances registrations through the lifecycle *(strictly enforcing `CONFIRMED + PAID <= maxTeams`)*:
     - **Confirm** a pending registration (`PENDING → CONFIRMED`) or **Promote** a waitlisted team (`WAITLISTED → CONFIRMED`) — **blocked when tournament is full**.
     - **Move to Waitlist** from `PENDING` (`PENDING → WAITLISTED`) or from `CONFIRMED` before kickoff (`CONFIRMED → WAITLISTED`, freeing a spot).
     - **Mark Paid** once the offline entry fee is received (`CONFIRMED → PAID`, no online payment processing or invoicing), or **Undo Paid** (`PAID → CONFIRMED`) if marked accidentally.
     - **Cancel** a registration (`→ CANCELLED`), including post-confirmation cancellations requested directly by a trainer (observing the Event's cancellation policy). Cancelling a `PAID` team automatically sets `refundRequired = true` (`refundProcessed = false`).
     - **Track Offline Refunds**: For any `CANCELLED` registration flagged with `refundRequired = true` (from Organizer cancellation, Trainer self-cancellation with `< 100%` fee, or Tournament/Event cancellation), mark the offline refund as processed (`refundProcessed = true`, logged as `REFUND_PROCESSED`) or reopen it if marked accidentally.
  3. Whenever a registration's status changes, the system sends an action-triggered notification email to the trainer (linking to their Coach Workspace).
- **Extensions / Alternative Flows**:
  - **2a. Confirmed/Paid team cancels before kickoff**: Organizer cancels the registration (`→ CANCELLED`), freeing the slot, and promotes the next team from the Waitlist.
- **Postconditions**: Confirmed/paid team list and registration states are up to date.

### Event-wide batch confirmation

- Organizers can open one Event-level review queue that combines registrations across all its Tournaments, ordered by submission time and grouped by Tournament.
- The queue supports selecting multiple `PENDING` registrations and confirming them in one batch. Waitlisted registrations are not included in this action; they remain subject to per-Tournament promotion and capacity decisions.
- Each selected team is checked against its own Tournament's remaining capacity. The batch is best-effort: eligible teams are confirmed and notified, while teams rejected because capacity was reached or their state changed are returned separately with a reason. One rejection does not block other selected teams.
- The Organizer sees success and rejection counts and can refresh the queue to continue reviewing new submissions.

---

## `UC-11`: Manage Registration & Mandatory Player List

- **Primary Actor**: Team Coach / Trainer
- **Preconditions**:
  - Trainer is signed into their **Unified Pitcheetah Account** (`UC-01`) matching the registration's Submitter or **verified** Team Coach email (`trainerEmailVerified === true`).
  - For player lists: Registration status is **`CONFIRMED`** or **`PAID`**, Tournament has **player list mandatory** (`UC-03`), and Tournament has not started yet. If status is `PENDING`/`WAITLISTED`, player list entry is locked until confirmed; if the Organizer chose **no player list**, no player input UI is shown and player submissions are rejected.
- **Trigger**: Trainer opens their Coach Workspace (`UI-07b` / `UI-07`) to check status, update the team coach, or enter/update their mandatory squad roster.
- **Main Success Scenario**:
  1. Trainer views active registered teams (`Ausstehend` / `Warteliste` / `Bestätigt` / `Bezahlt`) and their assigned **Team Responsible (Coach)**; **`Annulliert` (`CANCELLED`)** registrations are excluded by default from active sections/counts and accessible via a dedicated **Cancelled (*Annulliert*)** tab (read-only).
  2. **Update Team Responsible (Coach)**: Trainer / club coordinator can edit a team's assigned coach (**Name**, **Email**, **Phone Number**) anytime before tournament kickoff *(for non-cancelled, non-no-show registrations)* *(e.g., when a KiFu coordinator initially registered multiple teams under their own name and later assigns each team's individual coach)*.
  3. **Self-Cancellation**: Before tournament start, the verified responsible coach may cancel. Pending/waitlisted teams and cancellations before the Event's registration deadline (`registrationClosesAt`, or when tournament date is unscheduled) cost `0%`. After `registrationClosesAt`, Confirmed/Paid cancellations cost `50%` up to `14` days before the tournament date and `100%` from `13` days before until kickoff (unexcused no-shows incur an additional CHF 100.– offline fine). Confirm the policy for Confirmed/Paid registrations, persist the recorded charge on the registration (setting `refundRequired = true` when a `PAID` team cancels with `< 100%` charge), free the slot, and notify the Event Organizers.
  4. **Player List** *(only when mandatory for the Tournament AND registration is `CONFIRMED` or `PAID`)*: Trainer selects players from their saved **Master Squad (*Stammkader*)** or adds/removes players (**First Name**, **Last Name**, **Date of Birth**, **Jersey Number**) up until tournament start.
  5. System saves changes privately under the team registration.
- **Extensions / Alternative Flows**:
  - **1a. Passwordless Magic-Link Overview *(Dropped / Not in MVP)***: Superseded by the mandatory Unified Pitcheetah Account (`UC-01`).
  - **3a. Multiple teams**: If the trainer registered multiple teams, they can switch between their teams in their Coach Workspace and manage each team separately.
  - **3b. Tournament already started**: Trainer roster edits are locked; any last-minute roster corrections must be handled by the Organizer.
  - **3c. No player list requested for tournament**: Player list section is completely omitted (cannot be entered).
- **Postconditions**: Registration state and/or private player list are updated cleanly.
- **Saved Trainer Squad Deletion**: When a Trainer deletes a saved Master Squad, all player data in that squad is deleted immediately. Deleting the Trainer's account also deletes all of that account's saved Master Squad data.

---

## `UC-12`: Review Private Player Lists for Age Verification

- **Primary Actor**: Event Organizer
- **Preconditions**: Tournament has `playerListRequired = true` and one or more confirmed/paid trainers submitted player lists (`UC-11`).
- **Trigger**: Organizer verifies player eligibility before or on matchday.
- **Main Success Scenario**:
  1. Organizer opens a Tournament's private player list view.
  2. Organizer reviews each team's players *(First Name, Last Name, Date of Birth, Jersey Number)* to verify player ages against the Tournament's age group.
- **Postconditions**: Organizer has verified squad eligibility while preserving minor privacy.
- **Privacy Constraints**:
  - Player names, birthdates, and personal details are **strictly private to Event Organizers**.
  - Player lists are **never** exposed on public pages (`UC-26`) or TV displays (`UC-27`).
  - The Speaker can always view player names & jersey numbers whenever a tournament collects player lists, while **Date of Birth is never shown to the Speaker**.
  - **Automatic Retention Purge**: All data belonging to an Event, including registrations and player lists, is **automatically and permanently purged 3 months after the Event's completion**. Organizers can trigger an immediate manual purge of player lists after the Event.

---

## `UC-12b`: Download Post-Tournament Receipt (*Quittung*)

- **Primary Actor**: Visiting Team Trainer *(authenticated via Unified Pitcheetah Account in `UI-07` / `UI-07b`)*
- **Goal**: Download a clean payment and participation receipt (*Quittung*) after a completed tournament for club treasurer (*Kassier*) reimbursement.
- **Preconditions**:
  - The Tournament has completed (`registrationStatus === 'FINISHED'`, not cancelled).
  - The team's registration is marked `PAID` *(never issued for `PENDING`, `WAITLISTED`, unpaid `CONFIRMED`, `CANCELLED`, or `NO_SHOW` teams)*.
  - The Tournament has a positive entry fee (`entryFeeChf > 0`).
- **Main Flow**:
  1. After the tournament finishes, the trainer sees a **"Receipt (PDF)"** (*Quittung*) action on their Team Management view (`UI-07`) and Coach Workspace (`UI-07b`).
  2. Trainer clicks **"Download Receipt (PDF)"** to download a valid single-page PDF immediately, or opens the dedicated **Receipt View** to inspect, download as PDF, or print it cleanly.
  3. The generated *Quittung* includes: Receipt Number, Issue Date, Organizing Club & Contact Email, Event Name & Venue, SFV Category, Tournament Date, Team Name & Club, Responsible Coach, Entry Fee (`CHF`), and Paid Confirmation.
- **Privacy Guarantee**:
  - Receipts **never** contain player names, jersey numbers, or dates of birth.
- **Alternative Flow (Before Tournament Ends)**:
  - While the tournament has not finished yet (even if already `PAID`), the receipt download is not yet unlocked; a subtle note informs the trainer that the receipt will become available once the tournament has finished.

- **Multiple registrations under one trainer account**: Each submitted team remains linked to its own tournament ID and is addressed independently in the trainer workspace. Category and status are resolved from that registration's linked tournament.
