# UI Specifications — Trainer & Volunteer Portals (`UI-06` – `UI-09`)

> **Release Status** *(aligned with [mvp-scope.md](../mvp-scope.md))*:
> - **Trainer Flows (`UI-06`, `UI-07`, `UI-07b`)**: **MVP** — requires a **mandatory Unified Pitcheetah Account** *(anonymous guest registration tokens `/manage/:token` and passwordless Magic Links `/my-registrations` are dropped for MVP; trainer self-cancellation is in MVP)*.
> - **Post-Tournament Trainer Feedback Survey (`UI-07c`)**: **Deferred — Release 2** *(email-only single-use link; zero login required)*.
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
   - **Cancelled Registration & Refund Notice**: When the registration is `CANCELLED`, clearly displays whether it was cancelled by the Trainer, by the Organizer, or due to Tournament/Event cancellation (including any Organizer cancellation reason). When `refundRequired === true`, displays a clear refund status badge (**`Rückzahlung offen`** or **`Rückzahlung erledigt`**) and directs questions to the Event Organizer.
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

## `UI-07c`: Post-Tournament Trainer Feedback Survey *(Deferred — Release 2)*

> **Release Status**: **Deferred — Release 2** *(Out of scope for Pilot MVP)*

- **Linked Use Cases**: `UC-30`
- **Primary Device**: Smartphone
- **Access**: Personalized single-use email link (`SurveyInvitation` token; zero login required).
- **Purpose**: Let participating Team Coaches submit quick (~30-second), genuinely anonymous post-event feedback right after a tournament weekend.

### Layout & Elements
1. **Header**: Event Name, Organizing Club, Dates, and clear privacy note (*"Your feedback is submitted anonymously — your link only ensures one response per coach."*).
2. **Tournament Context** *(shown only when the coach led teams in > 1 finished Tournament; auto-tagged silently when 1 Tournament)*:
   - Multi-select checkboxes listing the finished Tournament(s) they coached in.
3. **Questionnaire Body**:
   - **Overall Satisfaction** (`1–5` stars — **only required question**)
   - Enabled default `1–5` star ratings *(Communication & Registration, Match Schedule & Waiting Times, Playing Format & Fields, Refereeing / Fair Play, Catering / Hospitality)*
   - Enabled **Return Next Year?** selector (`Ja` / `Vielleicht` / `Nein`)
   - Enabled optional free-text fields (*"What went well?"* & *"What can we improve next year?"*)
   - Up to **3 Organizer custom questions** (`1–5` stars or optional text)
   - Optional opt-in **"Leave name/email for follow-up"** collapsible section *(blank by default)*.
4. **Confirmation State**: Thank-you screen confirming submission; reopening the single-use link shows *"Feedback already submitted — thank you!"*; opening after the 14-day window (or manual close) shows *"This survey is now closed."*

---

## `UI-08`: Open Volunteer Shift Signup Page *(Deferred — Release 3+)*

> **Release Status**: **Deferred — Release 3+** *(Out of scope for Pilot MVP)*

- **Linked Use Cases**: `UC-24`
- **Primary Device**: Mobile & Desktop
- **Access**: **Unlisted Event shift-signup link** backed by a rotatable cryptographic `shiftSignupToken` *(never linked from public `UI-02`; shared directly by Organizer with host-club parents/members; works even when the Event is still `PRIVATE` as long as `shiftSignupOpen = true`; no account required)*.
- **Purpose**: Let host-club parents and club supporters quickly claim one or more open Event-wide shifts across the tournament weekend.

### Layout & Elements
1. **Header**: Event Name, Dates, Venue, Organizer Contact Email. *(If signed in with a verified Pitcheetah account, pre-fills Name/Email/Phone and notes that signup confirms immediately without extra email click.)*
2. **Filters**: Filter by **Date** *(e.g., Saturday / Sunday)* and optional **Category** *(`Spielbetrieb`, `Festwirtschaft`, `Logistik`, `Sonstiges`)*.
3. **Shift Task (*Aufgabe*) Accordion** *(only tasks marked `OPEN_SELF_SIGNUP` are shown; `ORGANIZER_ASSIGNED_ONLY` tasks are hidden; collapsed by default in accordion style)*:
   - Collapsed header shows Task Title, Category badge, anonymous remaining spots across the task (`X von Y Plätzen frei` or `Besetzt`), and selected-shift count badge when applicable; expanding reveals Location, shared Instructions, optional **Shift Contact (*Ressortleiter*)**, and the list of time slots (**Shifts / *Schichten***) under the task, each showing:
     - Date, **Start–End Time**, **Arrival Time** *(highlighted clearly)*, optional shift-specific note
     - **Anonymous remaining capacity only**: e.g., `2 of 4 spots left` *(or `Full` badge when 0 left — **never exposes other volunteers' names**)*
     - Multi-select toggle/checkbox to claim **one or more shifts** in a single submission
4. **Signup Form** *(for selected shift(s))*:
   - **Full Name** *(required)*
   - **Email** *(required)*
   - **Phone Number** *(optional)*
   - **Child's / Club Team Affiliation** *(optional — e.g., "Junioren E1")*
   - **Time-Overlap Warning**: If selected shifts overlap with each other or with existing assignments for the same email, shows a prominent warning while still allowing override *(e.g., a family registering two people under one email)*.
   - Prominent notice: *"Note: Shifts cannot be cancelled online. If you can no longer attend, please contact the organizer or shift contact directly."*
   - **Confirm Signup** button.
5. **Confirmation / Pending Verification Screen**:
   - **Zero-account guest**: Confirms a **30-minute temporary hold** (`PENDING_VERIFICATION`) and prompts the volunteer to click the verification link emailed via Brevo to permanently lock their slot(s) and unlock `UI-09` (with `.ics` calendar file).
   - **Signed-in verified user**: Immediately confirms (`CONFIRMED`), displays shift details + arrival time + `.ics` download + direct link to `UI-09`, and surfaces the shift(s) in their Pitcheetah account.

### Key States
- **Race-Condition / Slot Just Filled**: Inline alert *"Sorry, the last spot for this shift was just taken"* and auto-refreshes remaining open counts.
- **Signup Closed or Rotated Token**: Friendly notice that shift signup is currently closed or the link is no longer active, with Organizer contact info.

---

## `UI-09`: Volunteer Personal Shift Page *(Deferred — Release 3+)*

> **Release Status**: **Deferred — Release 3+** *(Out of scope for Pilot MVP)*

- **Linked Use Cases**: `UC-25`
- **Primary Device**: Smartphone
- **Access**: Private random personal link (`personalAccessToken` from email; zero login required) **or** via the signed-in Pitcheetah account view for verified accounts matching the assignment email.
- **Purpose**: Give every assigned volunteer, adult-team helper, parent, or referee one clear, strictly read-only bookmark showing exactly when and where they need to be.

### Layout & Elements
1. **Header**: Event Name, Volunteer's Name, Venue, Organizer Contact Email.
2. **My Assigned Shifts List** *(sorted chronologically)*:
   - Each Shift Card prominently shows:
     - **Task (*Aufgabe*)** & Category badge *(e.g., `Schiedsrichter`, `Festwirtschaft / Kiosk`, `Grill`)*
     - **Status badge**: `Assigned (Please Confirm)` *(with a one-click **"Confirm Shift"** button → `CONFIRMED`)* or `Confirmed`
     - **Date**
     - **Arrival Time** *(visually emphasized: "Be there by 08:30")*
     - **Shift Time** *(e.g., `09:00 – 12:00`)*
     - **Location & Instructions** *(plus any shift-specific note)*
     - **Shift Contact (*Ressortleiter*)** *(name + phone/email if configured; otherwise Organizer contact)*
     - **Linked Tournament Info** *(if linked, e.g., for Referees: `D7 2. Stärkeklasse — 2 Fields` + link to `UI-03` live schedule; note that referees coordinate field rotation among themselves)*
     - **Download Calendar (`.ics`)** button *(also attached to confirmation/assignment emails)*
3. **Change / Cancellation Notice**:
   - Clear informational footer: *"Need to change or cancel a shift? Contact `[Shift Contact or Organizer email]`."*
   - **Strictly read-only**: **no self-cancel/withdraw button** and **no replacement-request form** *(enforced by business rule)*.

- **Per-Team Registration Isolation**: When one account submits several teams, each registration is shown and edited by its own registration ID. Tournament category, schedule, status, player list and coach details come from that registration's linked tournament and team. Changing one registration cannot overwrite another registration's tournament details.
