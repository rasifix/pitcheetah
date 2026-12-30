# UI Specifications — Trainer & Volunteer Portals (`UI-06` – `UI-09`)

> **Release Status** *(aligned with [mvp-scope.md](../mvp-scope.md))*:
> - **Trainer Flows (`UI-06`, `UI-07`, `UI-07b`)**: **MVP** — requires a **mandatory Unified Pitcheetah Account** *(anonymous guest registration tokens `/manage/:token` and passwordless Magic Links `/my-registrations` are dropped for MVP; trainer self-cancellation is in MVP)*.
> - **Volunteer Flows (`UI-08`, `UI-09`)**: **Deferred — Release 3+** *(out of scope for Pilot MVP)*.

---

## `UI-06`: Team Self-Registration (Authenticated Trainer Account)

- **Linked Use Cases**: `UC-08`
- **Primary Device**: Mobile & Desktop
- **Access**: Requires signed-in **Unified Pitcheetah Account** *(if not signed in, presents an inline Sign-In / Create Account gate before submitting, then returns directly to the registration form)*.
- **Purpose**: Let a visiting trainer register one or multiple teams into an Event's tournaments quickly using their account profile and saved teams.

### Layout & Elements
1. **Header**: Event Name, Organizing Club, Dates. Submitter Name, Email, Phone, and default Club Name are prefilled automatically from the signed-in Unified Account; saved Trainer Teams (`UI-07b`) can be selected in one click; if the Trainer already has active team(s) registered in this Event, a clear notice lists them with a direct management link to avoid accidental duplicate registrations.
2. **Step/Section 1 — Submitting Person (Default Team Responsible / Coach)**:
   - Full Name *(required, prefilled from account)*
   - Email *(required, prefilled from account — receives registration confirmation & status updates)*
   - **Phone Number *(required, prefilled from account)***
3. **Step/Section 2 — Select Tournament(s), Teams & Per-Team Coach**:
   - List of the Event's open Tournaments showing SFV Category & Strength Level(s), Date/Start Time, Entry Fee *(informational)*, and availability badge:
     - `Open (X spots left)`
     - `Full — Waitlist Open` *(clearly highlighted so trainer knows they are joining the waitlist)*
     - `Closed` *(disabled)*
   - **"Add Team"** repeater allowing a coach or youth coordinator (*KiFu-Verantwortlicher*) to register **multiple teams** in one submission *(e.g., `FC Muster a`, `FC Muster b`, `FC Muster c`)*:
     - Tournament selector
     - Quick-pick from saved teams (`UI-07b`) or manual entry: Club Name *(required; Swiss club directory autocomplete with manual entry allowed; auto-filled from first team for convenience)* + Team Suffix *(optional, e.g., `orange`, `schwarz`, `a` — full team name is always `Club Name` + optional `Suffix`, e.g., `FC Muster orange`)*
     - **Per-Team Responsible (Coach) Toggle**: Checked by default (*"Same as submitting person"*). When unchecked, reveals required **Coach Name**, **Coach Email**, and **Coach Phone Number** inputs for that specific team.
4. **Regulations Acknowledgment & Submit**:
   - Link to read *Turnierreglement* (`UI-04`) + Submit Registration button.
5. **Confirmation Screen**:
   - Shows each registered team's status (`Pending Confirmation` or `Waitlisted`).
   - Clear message: *"Confirmation sent to `trainer@club.ch`. You can manage your teams and player lists anytime in your Coach Workspace before kickoff."*
   - Direct button to open the registered team in `UI-07` / `UI-07b` immediately.

---

## `UI-07`: Team Registration Management, Player List & Receipt View

- **Linked Use Cases**: `UC-08`, `UC-11`, `UC-12b`
- **Primary Device**: Mobile & Desktop
- **Access**: Authenticated **Unified Pitcheetah Account** *(opened from the Coach Workspace `UI-07b` or confirmation email deep link; anonymous `/manage/:token` links and passwordless Magic-Link `/my-registrations` are **dropped / not in MVP**)*.
- **Purpose**: Let a signed-in trainer check registration/payment statuses, update team coaches, manage mandatory player lists from their Master Squad, and download post-tournament payment receipts (*Quittung*).

### Layout & Elements
1. **Header (`PageHeader`, full-width light green `banner` variant aligned to `lg` container width, matching `UI-07b`)**:
   - **Eyebrow Breadcrumb**: Clickable **`My Registrations` (*Meine Anmeldungen*)** link to `/trainer/registrations` followed by `/` and the **Event Name** on the same compact breadcrumb line (no separate top back-link row pushing the title down).
   - **Title & Subtitle**: **Team Name** as the page title, with **SFV Category, Date, and Start Time** in the subtitle.
   - **Status & Actions**: **Registration Status badge** (`Pending (Ausstehend)` | `Waitlisted (Warteliste)` | `Confirmed (Bestätigt)` | `Paid (Bezahlt)` | `Cancelled (Annulliert)`) at the top-right of the header banner, with actions below it for **Public Live Schedule / Standings (`UI-03`)** (once published) and **`Cancel` (*Annullieren*)** (for non-cancelled registrations before kickoff).
2. **Receipt & Cancellation Confirmation**:
   - **Post-Tournament Receipt (*Quittung*)** *(MVP — available once the Tournament is `FINISHED`, the team is `PAID`, and `entryFeeChf > 0`)*:
     - Shows **"Download Receipt (PDF)"** and **"View / Print Receipt"** actions for club treasurer reimbursement.
     - While `PAID` before tournament completion, displays a subtle hint that the receipt becomes available after the tournament finishes.
     - Receipts strictly omit all player data / dates of birth.
   - **Cancel Registration Dialog** *(triggered from **`Annullieren`** in the header banner)* opens a team-specific confirmation dialog showing the cancellation policy, applicable percentage (`0%` / `50%` / `100%`), and amount in CHF. Requires explicit acceptance for `CONFIRMED` and `PAID` teams, keeps the dialog open on failure, and displays a confirmation alert on success.
3. **Team Responsible (Coach) Card** *(editable until tournament kickoff for non-cancelled registrations; read-only once `CANCELLED` or after kickoff)*:
   - Displays **Coach Name**, **Coach Email**, and **Coach Phone Number** read-only by default (while keeping unverified-coach verification resend actions accessible) with an explicit **`Edit` (*Bearbeiten*)** button to enter edit mode (dirty-gated **`Save` (*Speichern*)** and **`Cancel` (*Abbrechen*)**, returning to read-only with a success notification on save).
4. **Mandatory Player List Section** *(shown **ONLY** if the Organizer configured player lists as mandatory for this Tournament; completely hidden and non-editable if no player list is requested)*:
   - **Status Gate (`CONFIRMED` & `PAID` Only)**: Submitting or editing the player list is permitted **only** while the registration status is `CONFIRMED` or `PAID` (and before tournament kickoff). While a registration is `PENDING` or `WAITLISTED`, this section displays a clear read-only notice explaining that the player list unlocks once the Organizer confirms the team. For `CANCELLED` registrations, the player list is read-only / locked.
   - Privacy reassurance banner: *"Player details are strictly private to the tournament organizer and all Event data is automatically deleted 3 months after Event completion."*
   - Mandatory status indicator: warns clearly while `0` players have been submitted (for `CONFIRMED`/`PAID` teams), and shows squad size (`e.g., 7 / 9 max players`).
   - **Read-Only by Default & Explicit Edit Mode**: Displays the submitted players read-only by default (with SFV birth-year check indicators, squad size counter, and any duplicate jersey warning). Before kickoff (for `CONFIRMED`/`PAID` teams), clicking **`Edit` (*Bearbeiten*)** enters edit mode, revealing:
     - **Master Squad Picker**: **"Pick from My Squad (*Stammkader*)"** panel where the trainer selects one of their saved teams *(auto-matched to the tournament's SFV category when available)* and checks/unchecks players from their prepared master player pool *(e.g. picking 9 matchday players from a 20-player squad)* with live SFV birth-year indicators and `maxSquadSize` counter.
     - **Inline Add Player Form** *(same inline subtle card as Master Squad `UI-07b` and Organizer Player Lists `UI-18`)*: Lets the trainer add new players inline (`First Name`, `Last Name`, `Date of Birth`, `Jersey Number`) with an optional toggle to also save newly added players back to the selected team's master squad.
     - **Duplicate Jersey Number Warning**: Displays a clear warning banner whenever two or more players in the roster share the same jersey number.
     - **Tournament Player List Table** *(same inline row-editing pattern as Master Squad `UI-07b` and Organizer Player Lists `UI-18`)*: Read-first rows with right-aligned **`Edit` (*Bearbeiten*)** / **`Remove` (*Entfernen*)** actions; clicking per-row **Edit** spotlights that single row for inline editing of jersey number, first/last name, and date of birth with dirty-gated **Save** and **Cancel**.
     - Explicit **`Cancel` (*Abbrechen*)** (discards unsaved changes) and dirty-gated **`Save` (*Speichern*)** controls, returning to read-only view with a success notification on save (keeping edit mode and draft on error).
4. **Locked State (After Tournament Kickoff)**:
   - Player list switches to read-only with notice: *"The tournament has started. Please contact the organizer for any roster changes."*

---

## `UI-07b`: Coach Workspace — Saved Teams, Master Squads & Registrations (`/trainer`, `/trainer/teams`, `/trainer/registrations`)

- **Linked Use Cases**: `UC-01`, `UC-08`, `UC-11`, `UC-12b`
- **Primary Device**: Mobile & Desktop
- **Access**: Authenticated **Unified Pitcheetah Account** *(mandatory for team registration & management; same login also accesses Organizer Events if the user organizes tournaments)*.
- **Purpose**: Central home for every Coach/Trainer to maintain reusable club teams & master player pools across weekends and track all their tournament registrations.

### Key Benefits & Layout
1. **Page Header**: Uses the shared full-width light green start-page banner (`design-system.md`, matching `UI-01`) aligned to the page content container with the trainer's name, club/contact subtitle, and primary action to browse matching tournaments.
2. **Authentication (Unified Login `/login` & Registration `/register`)**:
   - Unauthenticated visits to `/trainer` redirect to the unified Sign-In page (`/login?redirect=/trainer`), which links directly to the unified Registration page (`/register`, preserving `?redirect=`) displaying side-by-side **Benefits for Trainers** and **Benefits for Organizers**.
   - Accessible from the public top navigation (`Trainer`) and triggered automatically when clicking **"Register Team"** while logged out.
3. **Tab 1 — My Registrations (*Meine Anmeldungen*)** *(default tab for `/trainer` and `/trainer/registrations`)*:
   - Lists tournament registrations linked to the signed-in trainer as **Submitter** (by `submittedByUserId` or matching verified email) or as **assigned Coach** *(matched by `trainerEmail` **only** when the user's account email is verified, preventing unverified email hijacking)*.
   - **Default Active View *(excludes `CANCELLED` registrations)***: Groups non-cancelled registrations into three distinct sections using `DateColumn`:
     1. **Live Now** *(active `LIVE` tournaments highlighted prominently with direct **Live Schedule** & **Manage Team** links)*
     2. **Upcoming Tournaments** *(sorted chronologically ascending, with registration status, player-list progress for `CONFIRMED`/`PAID` teams, and **Manage Team** link)*
     3. **Past Tournaments** *(completed `FINISHED` tournaments sorted most-recent first with muted styling, **Standings** / **Schedule** link, **Receipt (PDF)** action when `PAID`, and **Manage Team** link)*.
   - **Optional `Show Cancelled` (*Annullierte anzeigen*) Toggle**: Cancelled registrations are **hidden by default** from active sections and active counts. Only when at least one cancelled registration exists, a subtle checkbox at the top-right (`Annullierte anzeigen (N)`) lets the trainer show the cancelled registrations in a muted **`Cancelled` (*Annulliert*)** section alongside the active sections (read-only).
4. **Tab 2 — My Teams & Master Squads (*Meine Teams & Stammkader*)** *(`/trainer/teams`)*:
   - Create, edit, and delete reusable club teams: **Club Name** *(Swiss club directory autocomplete with manual names allowed)*, optional **Team Suffix** *(e.g., `a`, `orange`)*, and **Official SFV Category** *(e.g., `Junioren D7`, `Junioren E`, `Juniorinnen FF-14`)*.
   - Maintain a full **Master Player Pool (*Stammkader*)** per team *(e.g. 20 players; no tournament squad cap)*: displays the squad read-only by default (with automatic SFV birth-year eligibility indicators and a warning banner whenever two or more players share the same jersey number), with an explicit **Edit Squad (*Stammkader bearbeiten*)** / **Done (*Fertig*)** toggle to reveal the inline Add Player form and per-row **Edit (*Bearbeiten*)** spotlight editing (First Name, Last Name, Date of Birth, default Jersey Number) and **Remove** actions.
   - These prepared teams power:
     - **Default multi-category filtering** on the Public Tournament Directory (`UI-01`)
     - **One-click player selection** when submitting tournament player lists (`UI-07`)
     - **Prefilled team registration** (`UI-06`).

---

## `UI-08`: Open Volunteer Shift Signup Page *(Deferred — Release 3+)*

> **Release Status**: **Deferred — Release 3+** *(Out of scope for Pilot MVP)*

- **Linked Use Cases**: `UC-24`
- **Primary Device**: Mobile & Desktop
- **Access**: Public Event shift-signup link *(no account required)*.
- **Purpose**: Let parents and club supporters quickly claim open Event-wide shifts across the tournament weekend.

### Layout & Elements
1. **Header**: Event Name, Dates, Venue, Organizer Contact Email.
2. **Shift Filter**: Filter by **Date** *(e.g., Saturday / Sunday)* and **Role / Category** *(Kiosk, Setup, Teardown, etc.)*.
3. **Open Shift Cards** *(only shifts marked `Open for parent self-signup` are shown; `Organizer-assigned only` shifts are hidden)*:
   - Role / Category badge
   - Date, **Start–End Time**, and **Arrival Time** *(highlighted clearly)*
   - Location / short instructions
   - Remaining slots indicator: e.g., `2 of 4 spots left` *(or `Full` badge when 0 left)*
   - **"Sign Up"** button opens an inline/modal form:
     - **Full Name** *(required)*
     - **Email** *(required)*
     - Prominent notice: *"Note: Shifts cannot be cancelled online. If you can no longer attend, please contact the organizer directly."*
     - **Confirm Signup** button.
4. **Confirmation Screen**:
   - Displays shift details + arrival time + confirmation that a **private personal shift link** has been emailed, with a direct link to `UI-09`.

### Key States
- **Race-Condition / Slot Just Filled**: Inline alert *"Sorry, the last spot for this shift was just taken"* and auto-refreshes open shift counts.

---

## `UI-09`: Volunteer Personal Shift Page *(Deferred — Release 3+)*

> **Release Status**: **Deferred — Release 3+** *(Out of scope for Pilot MVP)*

- **Linked Use Cases**: `UC-25`
- **Primary Device**: Smartphone
- **Access**: Private random personal link *(from email; zero login required)*.
- **Purpose**: Give every assigned volunteer, adult-team helper, parent, or referee one clear bookmark showing exactly when and where they need to be.

### Layout & Elements
1. **Header**: Event Name, Volunteer's Name, Venue, Organizer Contact Email.
2. **My Assigned Shifts List** *(sorted chronologically)*:
   - Each Shift Card prominently shows:
     - **Role / Category** *(e.g., `Referee`, `Kiosk`, `Setup`)*
     - **Date**
     - **Arrival Time** *(visually emphasized: "Be there by 08:30")*
     - **Shift Time** *(e.g., `09:00 – 12:00`)*
     - **Location & Instructions**
     - **Linked Tournament Info** *(if linked, e.g., for Referees: `D7 2. Stärkeklasse — 2 Fields` + link to `UI-03` live schedule; note that referees coordinate field rotation among themselves)*
3. **Change / Cancellation Notice**:
   - Clear informational footer: *"Need to change or cancel a shift? Contact the organizer at `[organizer email]`."*
   - **No self-cancel or withdraw button** *(enforced by business rule)*.

- **Per-Team Registration Isolation**: When one account submits several teams, each registration is shown and edited by its own registration ID. Tournament category, schedule, status, player list and coach details come from that registration's linked tournament and team. Changing one registration cannot overwrite another registration's tournament details.
