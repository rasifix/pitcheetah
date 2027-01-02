# UI Specifications — Event Organizer Workspace (`UI-13` – `UI-20`)

> **Release Status**: **MVP** *(aligned with [mvp-scope.md](../mvp-scope.md); `UC-30` Feedback Survey tab is **Deferred — Release 2**, and `UI-16` Shift Plan is **Deferred — Release 3+**)*  
> **Access Model**: Requires authenticated **Unified Pitcheetah Account** *(email + password)*. All co-organizers assigned to an Event have equal full access to `UI-15` – `UI-20`.

---

## `UI-13`: Organizer Auth & My Events Dashboard

- **Linked Use Cases**: `UC-01`, `UC-02`
- **Primary Device**: Desktop / Laptop
- **Purpose**: Self-service Organizer sign-up/sign-in and home list of all Events the Organizer creates or co-manages.

### Layout & Elements
1. **Unified Auth Screens (`/login` & `/register`)**:
   - **Sign-In Page (`/login`)**: Email + password sign-in, Forgot / Reset Password mode, and a clear link to `/register` *(preserving `?redirect=`)*. Unauthenticated visits to `/organizer/*` (including legacy `/organizer/login`) redirect to `/login?redirect=...`.
   - **Registration Page (`/register`)**: Self-service Unified Account sign-up *(required separate **First Name** & **Last Name** — no club name in user name — email, single **Password** field with **Show/Hide toggle** and live strength meter aligned with NIST SP 800-63B-4: **15–128 characters**, all characters/spaces allowed, no character-class mandate, rejecting trivial patterns, personal context, and HIBP-breached passwords; plus optional default club & phone + email verification)* alongside a **side-by-side benefits overview** comparing **Benefits for Trainers** and **Benefits for Organizers**, plus a link back to `/login`. The same password policy & Show/Hide password field also apply on `/invitations` (new account) and `/reset-password`.
2. **My Events Dashboard**:
   - **Page Header**: Uses the shared full-width light green start-page banner (`design-system.md`, matching `UI-07b`) aligned to the page content container. Show the Organizer eyebrow, the signed-in Organizer's name as the title, and the default club and contact details in the subtitle. Show the primary **"+ Create New Event"** action when eligible.
   - **Pilot Access Gate (`canCreateEvents`)**: Prominent **"+ Create New Event"** button → `UI-14a` is available only when the signed-in user has Pilot Access (`canCreateEvents === true`). Users without Pilot Access see a clear informational Pilot Access notice instead of the creation CTA, while still retaining full access to any Events they already co-organize via Co-Organizer invitations.
   - List of Organizer's Events *(each Event is an independent entity)* showing Event Name, Dates, Status pill (`Draft` | `Published` | `Completed` | `Cancelled`), Tournament count, Registration summary, and *(Deferred — Release 3+)* Shift coverage summary (`e.g., 18/24 shifts filled`).
   - Clicking an Event opens its Event Workspace (`UI-15`).

---

## `UI-14`: Separated Event Creation & Guided Tournament Creation Wizards

- **Linked Use Cases**: `UC-01`, `UC-02`, `UC-03`, `UC-04`
- **Primary Device**: Desktop / Laptop & Tablet
- **Two Cleanly Separated Flows**:
  1. **`UI-14a` — Create New Event (`/organizer/events/new`)**: Requires an authenticated, email-verified **Unified Pitcheetah Account** with **Pilot Access (`canCreateEvents === true`)** *(unauthenticated visitors redirect to `/login?redirect=/organizer/events/new`; unverified users are prompted to confirm their email first; users without Pilot Access see a clear Pilot Access required notice)*. Single-step form focused exclusively on creating the Event container so the Organizer can set up their Event in seconds before creating Tournaments:
     - **Event Basics**: Event Name, **Organizing Club Name** *(club-name autocomplete from the Swiss club directory; pre-filled from account's Standard-Verein if set; manual names remain allowed)*, **SFV Regional Association (*Regionalverband*)** *(automatically derived and read-only whenever a known Swiss club is entered or selected; editable selector across all 13 SFV associations only when no unique known club matches)*, Venue, Contact Email *(pre-filled from account email)*, optional multi-line **Description** *(venue details, catering, parking, tournament highlights)*, **Tournament Days** *(multi-day picker allowing 1..N discrete dates, contiguous or non-contiguous — e.g. two separate weekends — with quick-add helpers for next day / next week)*, **Daily Available Time Window** *(default `08:00` – `19:00`)*, and optional **Entry Fee (*Turniereinsatz* in CHF, numeric)** as Event default. Clearly states the Event starts **Private** and lands directly in the **Event Workspace (`UI-15`)** ready to add Tournaments.
  2. **`UI-14b` — Guided Tournament Creation Wizard (`/organizer/events/:eventId/tournaments/new`)**: Streamlined, conversational **one-question-per-step Wizard** (**7–8 core steps**, skipping Groups when only 1 option is valid) with a clear progress bar, large visual **Choice Cards / quick-pick tiles**, instant live duration & match-count feedback, and **`Back` / `Next`** navigation. **Start time is left open by default** so all Tournaments can be scheduled together afterwards via drag-and-drop in the Event's **Day Planner (`UI-15`)**.
     - **Optional Template Pre-Fill (`?template=:tournamentId` or Step 1 Selector)**: Whenever the Event already contains at least one Tournament, Step 1 displays a compact **"Use Existing Tournament as Template"** bar (defaulting to the most recently added Tournament) — and Organizers can also launch directly via `?template=:tournamentId` from a Tournament card's **"Duplicate"** button on `UI-15`. Applying a template copies all format, timing, mode, ruleset, and policy settings (keeping date/start time open) and opens a focused **Template Confirmation step** where the Organizer **must confirm (or adjust) the Strength Level(s)** before the Number of Fields step and Review & Inline-Edit overview.
     - **Core Wizard Steps**:
       1. **SFV Category**: Official SFV Category grouped into **Junioren** (`G`, `F`, `E`, `D7`, `D9`, `C`, `B`, `A`) and **Juniorinnen** (`FF-7`, `FF-9`, `FF-11`, `FF-14`, `FF-17`, `FF-21`), with crisp category-name-only buttons *(no category preselected; `Next` remains disabled until a category is selected; allowed birth years displayed only on Player Lists `UI-07`/`UI-18` and Regulations `UI-04`)*. Selecting a category automatically pre-fills sensible SFV defaults for secondary settings (see below).
       2. **Strength Level(s) (*Stärkeklassen*)**: Multi-select Choice Cards (`Promotion`, `1. Stärkeklasse`, `2. Stärkeklasse`, `3. Stärkeklasse` — allowing combinations like `1. & 2. Stärkeklasse` or `2. & 3. Stärkeklasse` — plus mutually exclusive `offen`), with **no option preselected by default** (`Next` remains disabled until at least one strength level is selected).
       3. **Number of Teams**: Quick-pick button grid for `2` – `16` teams (auto-selects a sensible recommended group count; API supports `2..32`).
       4. **Number of Groups *(automatically skipped when only 1 option is valid)***: Visual Choice Cards from `1, 2, 3, 4` groups showing **only** group counts where every group has **at least 3 teams** *(e.g., for 9 teams only `1, 2, 3` are shown)*, with live team distribution. **When `maxTeams <= 5` (so only `1` group is valid), this step is automatically skipped** so the Organizer proceeds directly to Playing Mode.
       5. **Number of Fields**: Choose `1`–`8` available fields with a single-select Choice Card grid. Defaults to `1` for `D7`, `D9`, `C`, `B`, `A`, `FF-14`, `FF-17`, and `FF-21`, and `2` for `G`, `F`, `E`, `FF-7`, `FF-9`, and `FF-11`. The selected count determines sequential field labels in the schedule preview.
       6. **Playing Mode**: Visual Choice Cards dynamically constrained to valid options for the chosen group count (`Group Phase Only`, `Group + Direct Placement`, `Group + Knockout`, `Group + Knockout & All Placement Matches`), showing live match count and total duration. Auto-defaults to `Group Phase Only` for *Kinderfussball* categories (`G`, `F`, `FF-7`, `FF-9`).
       7. **Match Duration (Play Time)**: Quick-pick tiles (`8, 10, 11, 12, 15, 20 min`) + custom input, showing live **Total Tournament Duration** and 50 min / 3h guideline feedback.
       8. **Overview, Direct Inline Editing & Collapsible Schedule Preview**: Displays **all** Tournament properties directly as **inline editable controls** right on the Overview card *(no jumping back into individual Wizard steps to change a property; no custom tournament name field)* — plus live total duration & 50 min / 3h guideline feedback *(noting start time stays open for the Day Planner)* and a **collapsible placeholder match schedule preview** at the bottom *(collapsed by default; no separate group preview grid)*.
          - **Pre-Filled Smart Defaults *(skipped in Wizard, directly editable inline on Overview)***:
            - **Pause Between Matches**: **`2 min`** by default (skipped as a Wizard step).
            - **Squad / Player List & Referee**: **Player list mandatory (`true`)** and **With referee (`true`)** are enabled by default (no Wizard steps).
            - **Public Scores & Standings**: **Shown publicly (`true`)** by default (no Wizard step).
            - **Rule Template & Playing Format**: *Kinderfussball* (`G`/`F`/`FF-7`/`FF-9`) defaults to `4v4` / max. 7 squad; older categories default to `5v5` / max. 9 squad. Every Tournament inherits the Event's active rule template (defaulting to `sfv-indoor-futsal`), and per-category differences are applied automatically via the template's `categoryDefaults`. Template dropdown is populated dynamically from the externalized rule template catalog (`GET /api/organizer/rule-templates`).
          - Offers two primary completion actions:
            - **Save & Add Another Tournament**: saves this Tournament to the Event (immediately available in the Step 1 template selector) and starts the next Tournament at Step 1 (`SFV Category`).
            - **Save & Open Day Planner →**: saves this Tournament and navigates directly to the Event Workspace's **Day Planner (`UI-15`)** to drag and drop all Tournaments onto the available days.

---

## `UI-15`: Event Workspace — Overview, Regulations & Settings

- **Linked Use Cases**: `UC-02`, `UC-04`, `UC-05`, `UC-06`, `UC-15` *(and `UC-30` Feedback Survey in Release 2)*
- **Primary Device**: Desktop / Laptop
- **Purpose**: Central hub for managing an entire tournament weekend.

### Persistent Event & Tournament Sidebar Rail (`UI-15` & `UI-17`–`UI-20`)
Event Workspace (`UI-15`) and Tournament Management (`UI-17`–`UI-20`) share a **full-height persistent left sidebar rail** (~256 px expanded / ~60 px collapsed on desktop; collapses to a compact context bar + slide-over `Drawer` below `960px`) beneath the top `AppHeader`:
- **Collapsible Desktop Rail & Icons**: Every navigation entry (back link, Event sections, add-tournament link, and Tournament entries) displays a semantic FontAwesome icon. A toggle control at the top of the desktop rail collapses/expands the sidebar (persisted locally); in the collapsed state, only centered icons are shown with native tooltips and accessible `aria-label`s (the mobile drawer always renders expanded).
- **Top Back Link**: Compact `← Meine Anlässe` link at the top of the rail (Event title and publication status stay exclusively in the main `PageHeader` banner; `EventHeader` omits the eyebrow/breadcrumb line and displays the Event title plus a single metadata line with location icon + venue, organizing club name, and tournament dates).
- **`ANLASS` (Event Sections)** *(clicking switches sections in place on `UI-15`, preserving unsaved drafts, or navigates directly back to the Event section from any Tournament view)*:
  - **Overview (*Übersicht*)** (`UI-15` → Tournament summary cards & lifecycle overview)
  - **Day Planner (*Tagesplaner*)** *(with unscheduled count badge when `> 0`; proportional Drag & Drop day-slot planner across Event days)*
  - **Registrations (*Anmeldungen*)** *(with pending count badge when `> 0`; Event-wide batch review queue across all Tournaments)*
  - **Event Shift Plan** (`UI-16`) ***(Deferred — Release 3+)***
  - **Event Regulations (*Reglement*)** *(Event-level *Turnierreglement* editor)*
  - **Activity Log (*Ereignisliste*)** *(reverse-chronological, filterable feed of Event & Tournament activities)*
  - **Feedback Survey (*Umfrage*)** (`UC-30`) *(questionnaire configuration displays read-only by default with explicit `Edit` (*Bearbeiten*) → dirty-gated `Save` (*Speichern*) / `Cancel` (*Abbrechen*), plus live mobile preview anytime; one-shot send once all non-cancelled Tournaments are `FINISHED`; 14-day auto-close or manual close; aggregated debrief summary, PDF/CSV export & manual purge)*
  - **Settings (*Einstellungen*)** *(Event Basics incl. Daily Available Time Window, Tournament Days, Regional Association & Registration Window)*
  - **Access (*Zugänge*)** *(Co-Organizers, Pending Invitations & Shared Desk Login)*
- **`TURNIERE (N)` (Direct 1-Click Tournament Switcher)**:
  - Lists every Tournament in the Event with its short SFV category + strength label and monospace capacity counter (`confirmedTeamsCount/maxTeams`, e.g., `8/8`), highlighting the active Tournament when viewing `UI-17`–`UI-20`.
  - When drilled into a Tournament (`UI-17`–`UI-20`), the right content pane keeps the Tournament's compact horizontal inner tabs (**Registrations**, **Player Lists**, **Format**, **Groups & Schedule**, **Rules**, **Matchday**).

### Key Panels on `UI-15`
1. **Overview — OK Action Dashboard (`Übersicht`)**:
   - **Empty State Onboarding**: Right after creating an Event (0 Tournaments), presents a focused prompt and primary **"+ Add First Tournament"** button (`UI-14b`).
   - **Compact Top KPI Strip** *(4 scannable metrics)*:
     - **Team Capacity (*Belegung*)**: `confirmedTeams / totalMaxTeams` with pending and waitlist sub-counts.
     - **Entry Fees (*Startgelder*)**: Count of unpaid `CONFIRMED` teams and total open CHF across fee-bearing Tournaments *(shows green "All paid" when 0)*.
     - **Player Lists (*Spielerlisten*)**: Submitted vs. required rosters across `playerListRequired` Tournaments *(flags missing lists only after `registrationClosesAt`, plus SFV birth-year / duplicate jersey issues; shows purge status once purged)*.
     - **Next Milestone (*Status / Frist*)**: Phase-aware indicator (`Entwurf`, days until `registrationClosesAt`, published schedules `X/Y`, live count, or post-event survey status).
   - **Prioritized Action Queue (*Handlungsbedarf*)**: Adapts automatically to the Event's current phase (`DRAFT` → `REGISTRATION_OPEN` → `PRE_MATCHDAY` → `MATCHDAY` → `POST_EVENT`) and surfaces only concrete pending actions with 1-click deep-links, collapsing to a green *"All on track"* confirmation card when empty:
     - *Draft*: Unverified OK contact email, unscheduled Tournaments (`Open Day Planner →`), playing-time (`< 50 min`) / presence-time (`> 3h`) guideline warnings, or "Ready to Publish" prompt.
     - *Registration Open*: Pending registrations to review (Event batch queue), under-filled Tournaments before `registrationClosesAt` (with link to adjust deadline), unpaid entry fees, and unverified assigned coach emails.
     - *Pre-Matchday*: Unpublished schedules (`Groups & Schedule`), missing player lists & SFV birth-year / duplicate jersey warnings (`Player Lists`), open payments, and under-filled Tournaments after the deadline.
     - *Matchday & Post-Event*: Live Tournaments (`Matchday` / Shared Desk), ready-to-send Feedback Survey (`Umfrage`), open survey response progress / debrief export reminder, and post-event player-list purge reminder (with +3-month auto-purge date).
   - **Compact Tournament Readiness Matrix (*Turnier-Status*)**: Dense 1-row-per-tournament table showing Schedule slot, Teams (`confirmed/max` + pending), Payments (`paid/confirmed`), Player Lists (`submitted/required` + warnings), Schedule status (`Draft` / `Published` / `Live` / `Finished` / `Cancelled`), and direct actions (`Öffnen →`, `Turnier absagen` for non-finished, non-cancelled Tournaments in a published Event, plus `Duplicate` / `Delete` and `"+ Add Tournament"` while the Event is `PRIVATE`).
   - **Open Refunds Action Item**: Whenever any `CANCELLED` registration across the Event has `refundRequired === true && !refundProcessed`, surface a prioritized action item in the Action Queue linking directly to the Tournament's `Cancelled` registrations tab.
   - **Visibility, Publish, Draft & Cancellation Lifecycle Controls**: Remain in `EventHeader` at the top right (`PRIVATE` / `PUBLISHED` / `CANCELLED` badge, `Publish Event`, `Delete Draft`, `Unpublish` when `totalRegistrations === 0`, and **`Anlass absagen`** for non-cancelled, non-completed Events — opening a confirmation dialog with impact summary of non-finished tournaments, active registrations, `PAID` refunds, and an optional cancellation reason), while `registrationOpensAt` / `registrationClosesAt` live in **Settings → Event Basics**. When an Event is `CANCELLED`, display a prominent cancellation banner with timestamp and reason, lock editing/publishing controls, and keep refund management and player-list purging accessible.
2. **Drag-and-Drop Day Planner (`Tagesplaner` Tab)**:
   - **Unscheduled Tournaments Tray**: Lists all unscheduled Tournaments with proportional duration bars, format summaries, quick-place day buttons, and direct links to each Tournament's Format tab; also acts as a drop target to unschedule placed Tournaments.
   - **Day Columns** *(one column per defined Tournament Day on the Event, with inline controls to add or remove unused Tournament Days)* with a shared proportional vertical time axis *(displays the Event's daily operating window read-only — configured exclusively under Settings → Event Basics, default `08:00` – `19:00` — with a 15-min snap grid)*.
   - **Proportional Tournament Blocks**: Height is strictly proportional to calculated duration in minutes; drag from tray onto a day, drag vertically to change time, drag across days, or use ±15-min nudge controls.
   - **Fit, Overlap & Guideline Feedback**: Real-time overlap & day-end overflow highlighting with a hatched overflow zone past the day cutoff line.
   - **Direct Tournament Link**: Each Tournament card/block links directly to that Tournament's **Turnierformat** tab (`UI-19`) rather than opening an inline edit modal, so Tournament format is edited in one place only.
3. **Activity Log (*Ereignisliste* Tab)**:
   - Scoped strictly to the current Event, ordered reverse-chronologically with timestamps (`dd.MM.yyyy HH:mm`).
   - Quick category filters: **All**, **Registrations** *(received, waitlisted, confirmed, paid, player lists, coach updates)*, **Cancellations & Matchday** *(team cancellations, tournament/event cancellations, refund completions, no-shows)*, and **Operations** *(event/schedule publications, registration window updates, co-organizer invitations, data purges)*.
   - Each entry displays a semantic event-type badge *(e.g. `Registration received`, `Confirmation sent`, `Cancellation received`, `Payment recorded`)*, a concise summary with team/tournament context, an inline email-recipient indicator whenever an action-triggered email was dispatched, and a direct jump link to the affected Tournament.
4. **Event-Level Regulations Editor (*Allgemeine Turnierweisungen*)** *(uses the same read-first / per-entry inline edit pattern as `UI-20` Tournament Rules)*:
   - **Pinned Cancellation Fee Schedule**: Always displays the platform-enforced 0% / 50% / 100% self-cancellation schedule (`UC-11`) and any optional free-text **Cancellation Addendum** read-only by default; click **`Edit` (*Anpassen*)** to enter inline edit mode with dirty-gated **`Apply` (*Übernehmen*)** and **`Cancel` (*Abbrechen*)**.
   - **Flexible Ordered Event Rules List**: Pre-seeded from `packages/shared/rule-templates/event/default.json`. Displays each entry read-only by default with its **Title**, provenance/status badge (`Aus Vorlage` / `Eigene Regel` / `Deaktiviert`), and multi-line **Explanation**, plus per-row **`Edit` (*Anpassen*)** *(opens inline edit mode with dirty-gated **`Apply` (*Übernehmen*)** / **`Cancel` (*Abbrechen*)**)*, **`Disable` (*Deaktivieren*) / `Restore` (*Wiederherstellen*)**, **Move Up / Move Down** reorder controls, and **`Remove` (*Entfernen*)** actions.
   - **"+ Add Rule" (*+ Weisung hinzufügen*)**: Opens an inline add form (**`Apply` (*Übernehmen*)** / **`Cancel` (*Abbrechen*)**) so the Organizer can add arbitrary Event/venue rules (e.g., locker-room food ban, U-player eligibility, unsportsmanlike conduct, prize handover), with a subtle reminder that the Organizer is responsible for the wording/translations of custom entries.
   - **"Preview Full *Turnierreglement* / PDF"** (`UI-04`).
5. **Settings (`Einstellungen`) & Access (`Zugänge`) Panels** *(two dedicated sidebar pages)*:
   - **Settings — Event Basics (*Anlass-Stammdaten*)**: Single place in Settings to manage Event Name, Organizing Club *(with Swiss club directory autocomplete)*, SFV Regional Association *(automatically derived and read-only whenever a known Swiss club is entered or selected; editable only when no unique known club matches)*, Venue, Contact Email, Default Entry Fee (`0..200` CHF, clearable), **Daily Available Time Window** (`dayStartTime` – `dayEndTime`, shown read-only in the Day Planner), **Tournament Days (*Turniertage*)** *(preserving locked days that already have scheduled tournaments)*, **Registration Window (*Anmeldestart* & *Anmeldefrist*)** *(shown and editable once the Event is published until the Event concludes, with `registrationOpensAt` locked once registration has opened)*, and Event Description. Displays the current Event Basics read-only by default with an explicit **`Edit` (*Bearbeiten*)** button to enter edit mode (preserving unsaved edits across workspace tabs until clicking **`Cancel` (*Abbrechen*)** or dirty-gated **`Save` (*Speichern*)**, which persists all changes together and returns to read-only with a success notification on save).
   - **Access — Co-Organizers & Shared Desk Login**:
     - **Co-Organizers**: List of verified Organizers (with remove action; guard: cannot remove last Organizer), list of **Pending Invitations** (with revoke action — invited email receives no access until accepted), and invite-by-email form (`UC-05`). Opening the invitation email counts as email verification; invitees without an existing account are required to create one before gaining access.
     - **Event Contact Email Verification**: Displays verified status badge; if `contactEmail` differs from any verified Event Organizer's email, shows a resend-verification button and blocks publishing until verified.
     - **Shared Desk Login (`UC-06`)**: Display/copy Event Desk Login credentials, one-click **"Generate / Rotate Password"** button.
     - **Share Links & QR**: Copyable Public Event Link, Unlisted Volunteer Shift Signup Link *(managed on `UI-16` with Rotate Token + Open/Closed toggle, available even on `PRIVATE` drafts)*, per-Tournament Live Links, TV Display Links, and printable QR Codes.

---

## `UI-16`: Event-Wide Shift Plan Manager *(Deferred — Release 3+)*

> **Release Status**: **Deferred — Release 3+** *(Out of scope for Pilot MVP)*

- **Linked Use Cases**: `UC-22`, `UC-23`, `UC-25`
- **Primary Device**: Desktop / Laptop
- **Access**: Event Organizers only *(equal permissions; available even while Event is `PRIVATE` draft)*.
- **Purpose**: Plan and staff all volunteer **Tasks (*Aufgaben*)** and **Shifts (*Schichten*)** across the entire Event weekend (independent of individual Tournaments).

### Layout & Elements
1. **Top Bar & Sharing Controls**:
   - Coverage summary (`e.g., 22 / 28 slots filled · 18 Confirmed · 4 Assigned · 0 Pending Hold`)
   - View toggle (**By Task / *Aufgabe*** vs. **Chronological by Day** vs. **Volunteers / *Helferliste***) + filters by Date / Category / Unfilled Only *(and volunteer search in the *Helferliste* view showing all unique Event volunteers with contact details, total shifts/hours, status badges, and their chronological shift list)*
   - **"+ Create Task"** button *(Swiss club presets: Schiedsrichter, Festwirtschaft/Kiosk, Grill, Aufbau, Abbau, Turnierleitung/Speaker, Parkplatz, Sanität, or custom; optional grouping category, location/instructions, optional Shift Contact / Ressortleiter, assignment mode, default arrival offset)*
   - **Unlisted Signup Link Bar**: **Open / Closed** toggle, **"Copy Unlisted Signup Link"** (`UI-08`), and **"Rotate Link"** button
   - **Exports & Privacy**: **"Print PDF"** *(wall/matchday binder)*, **"Export CSV"** *(*Helferpflicht* tracking)*, and **"Purge Volunteer Data"** manual retention action.
2. **Task & Shift Schedule View**:
   - In the **By Task (*Nach Aufgabe*)** view, Tasks render as a single-open **Accordion** *(collapsed by default)* whose header displays Title, Category tag, Assignment Mode badge (`Open Self-Signup` vs. `Organizer-Assigned Only`), and task coverage badge (`filled/total`). Expanding a Task reveals shared Location/Instructions, optional **Shift Contact (*Ressortleiter*)**, **"+ Add Shift"** / **"Create Time-Block Series"** *(e.g., `08:00–17:00` every `3h` → auto-generates consecutive shifts with arrival time from offset)* / **"For Tournaments"** *(bulk-generates one tournament-linked shift per selected scheduled Tournament using each Tournament's exact Date, Start–End Time, Arrival offset, and optional end buffer — pre-skipping already-linked Tournaments and highlighting `without referee` Tournaments for Referee tasks)* actions, and its child Shifts.
   - Each **Shift (*Schicht*)** row under a Task shows:
     - Date, **Arrival Time** & **Start–End Time**, optional shift-specific note, optional linked Tournament badge *(e.g., `Referees → D7 2. Stärkeklasse`)*
     - Capacity meter *(e.g., `2 / 3 filled`)* + list of volunteers *(Name, Email, optional Phone, optional Club/Child Team, source: Assigned vs. Self-Signed, and status badge: `Pending 30m` | `Assigned` | `Confirmed`)*.
3. **Actions per Shift / Assignment**:
   - **"+ Assign Volunteer"** modal *(Name with **autocomplete suggesting already-entered Event volunteers** to auto-fill Name, Email, Phone, and Child/Club Team Affiliation while flagging any time overlap, Email, optional Phone, optional Club/Child Team → immediately locks slot as `ASSIGNED` with no expiry and emails details + `.ics` + `UI-09` link, `UC-23`)*
   - **Remove / Reassign Volunteer** *(with confirmation & **"Notify affected volunteer by email"** checkbox, checked by default — only Organizers can remove volunteers since self-cancellation is disabled)*
   - **Edit / Delete Task or Shift** *(prompts **"Notify affected volunteers by email"** checked by default whenever time, arrival, location, or deletion impacts assigned volunteers)*.

---

## `UI-17`: Tournament — Registrations, Waitlist & Payment Status

- **Linked Use Cases**: `UC-09`, `UC-10`
- **Primary Device**: Desktop / Laptop
- **Purpose**: Review incoming trainer registrations, advance teams through `Pending → Confirmed → Paid`, manage the waitlist, manually add teams, and process cancellations.

### Layout & Elements
1. **Header**: Tournament SFV Category & Strength Level(s), Capacity progress (`6 / 8 Confirmed/Paid · 2 Pending · 1 Waitlisted`), **"+ Add Team Manually"** button (`UC-09`, using Swiss club directory autocomplete with manual names allowed), Registration Open/Closed toggle.
2. **Status Tabs**: `Active (Default)` | `Pending` | `Confirmed` | `Paid` | `Waitlisted` | **`Cancelled` (*Annulliert*)**.
   - **Default Filtering**: `CANCELLED` registrations are **excluded by default** from the active list (`Active`) and capacity counts so Organizers stay focused on active teams. Cancelled teams remain permanently inspectable in the dedicated **`Cancelled` (*Annulliert*)** tab (showing cancellation timestamp and applicable cancellation fee/percentage when trainer-cancelled).
3. **Registrations List**:
   - Team Name, Club Name, **Team Responsible (Coach) Name, Email & Phone Number** *(plus submitter note if registered by someone else)*, Registration Date, Status Badge (`Pending`, `Confirmed`, `Paid`, `Waitlisted`, `Cancelled`, `No-Show`), Player List Progress *(e.g., `7 players`)*
   - Organizer can also edit a team's responsible coach details (Name, Email, Phone) directly if needed.
   - **Hard Capacity Guard**: Whenever `Confirmed + Paid >= maxTeams`, **Confirm**, **Promote**, and manually adding a `Confirmed`/`Paid` team are disabled with a clear capacity-full notice until a slot is freed *(by moving a confirmed team to Waitlist or cancelling)*.
   - **Row Actions**:
     - On `Pending`: **Confirm (`→ Confirmed`)** *(disabled when full)* | **Move to Waitlist** | **Cancel (`→ Cancelled`)**
     - On `Waitlisted`: **Promote (`→ Confirmed`)** *(disabled when full)* | **Cancel (`→ Cancelled`)**
     - On `Confirmed`: **Mark Paid (`→ Paid`)** | **Move to Waitlist (`→ Waitlisted`)** *(before kickoff)* | **Cancel (`→ Cancelled`)**
     - On `Paid`: **Undo Paid (`→ Confirmed`)** *(before kickoff, to correct accidental payment marks)* | **Cancel (`→ Cancelled`)** — *cannot be moved directly to Waitlist* (sets `refundRequired = true`)
     - On `Cancelled`: Displays cancellation source (`Durch Trainer`, `Durch Veranstalter`, `Turnier abgesagt`, `Anlass abgesagt`), timestamp, and applicable fee %/CHF. When `refundRequired === true`, shows a refund badge (**`Rückzahlung offen`** or **`Rückzahlung erledigt`**) and a **`Rückzahlung erledigt`** / **`Rückzahlung wieder öffnen`** action button (available even when the Tournament or Event is `CANCELLED` or `FINISHED`).
     - On `No-Show`: Read-only indicator *(team remains visible in the schedule/standings with forfeited matches; never re-anonymizes the tournament)*.
   - **Cancel Tournament (`Turnier absagen`)**: Available in the Tournament workspace header (and `UI-15` Overview table) for any non-finished, non-cancelled Tournament (while the parent Event is not `CANCELLED`). Opens a confirmation dialog showing an extra abort warning if `LIVE`, counts of active registrations to be cancelled and `PAID` teams flagged for refund, an optional **Cancellation Reason (*Begründung*)** input, and confirms cascading cancellation + coach email notifications. Once `CANCELLED`, displays a prominent cancellation banner with reason, locks registration/schedule/matchday edits, and keeps the `Cancelled` tab open for refund tracking.
     - *(Status changes trigger an action email to the trainer.)*

---

## `UI-18`: Tournament — Private Player Lists & Age Verification

- **Linked Use Cases**: `UC-12`
- **Primary Device**: Desktop / Laptop
- **Access**: **Strictly Event Organizers only**.
- **Visibility**: The **Player Lists (*Spielerlisten*)** tab is shown **only** when `tournament.playerListRequired === true` *(hidden when no player list has been requested for the Tournament)*.
- **Purpose**: Verify player ages against the official SFV category and control child-privacy settings & data purging.

### Layout & Elements
1. **Privacy & Retention Control Bar**:
   - *(Whether a player list is required — `playerListRequired` — is configured exclusively on the `UI-19` **Tournament Format** tab, not on this tab. When enabled, the Speaker can always view player names & jersey numbers without Date of Birth.)*
   - **Retention Banner**: *"All Event data will be automatically and permanently deleted 3 months after Event completion."* + destructive button **"Delete All Player Lists Now"** *(with typed/modal confirmation)*. Explain that future roster submissions for this Event will be blocked. After a successful purge show the deletion date and hide roster data, editors and the purge button.
2. **Team Roster Cards**:
   - **Read-Only by Default**: Each Confirmed/Paid team card displays only the players submitted by the trainer (**Jersey #**, **First Name & Last Name**, **Date of Birth**, **SFV Age Check Badge** — green `OK` for standard category birth years and up to **1 year younger** playing up per SFV rules, amber `OVER_AGE` / `UNDER_AGE` warnings — plus a **Duplicate Jersey Number Warning** whenever two or more players share a jersey number).
   - **Explicit Inline Edit Mode** *(no modal — matches Trainer's Master Squad `UI-07b`)*: Click **`Edit` (*Bearbeiten*)** on a team card to enter inline edit mode for last-minute matchday corrections, revealing the **Inline Add Player Form** (`First Name`, `Last Name`, `Date of Birth`, `Jersey Number`) and per-row **`Edit` (*Bearbeiten*)** / **`Remove` (*Entfernen*)** actions (clicking per-row **Edit** spotlights that row with dirty-gated **Save** and **Cancel**). Click **`Done` (*Fertig*)** to return to the read-only roster view.

---

## `UI-19`: Tournament — Format, Groups & Schedule Builder

- **Linked Use Cases**: `UC-03`, `UC-13`, `UC-14`, `UC-15`
- **Primary Device**: Desktop / Laptop
- **Purpose**: Separate Tournament Format configuration from Group Assignment & Schedule Preview so Organizers edit format settings in one focused tab and manage group composition, schedule preview, and publication in the next.

### Layout & Elements
1. **Tournament Format Tab (*Turnierformat*)** *(placed directly before the Groups & Schedule tab)*:
   - **Time-Guideline Warning Banner**: Surfaces non-blocking advisory warnings whenever the Tournament (or active edit draft) fails the minimum playing time (`< 50 min`) or maximum presence time (`> 3h`) guidelines.
   - **Read-Only Format Summary & Explicit Edit Mode**: By default, displays a read-only summary of all Tournament format settings (including fixed **SFV Category**, **Strength Level(s)**, **Entry Fee**, **Number of Teams**, **Groups**, **Fields**, **Playing Format**, **Max. Squad Size**, **Rule Template**, **Playing Mode**, **Play Time**, **Pause**, **Referee**, **Player List Required**, and **Show/Hide Public Scores & Standings**). While the Tournament schedule is not yet published and has not started *(including after the parent Event is published)*, displays an explicit **"Edit" (*Bearbeiten*)** button to enter edit mode:
     - **Fixed SFV Category**: Once a Tournament is created, its **SFV Category** stays fixed and is displayed read-only in edit mode (never editable).
     - **Explicit Save / Cancel**: In edit mode, changes to **Strength Level(s)**, **Entry Fee**, **Number of Teams** *(`>= confirmed/paid`)*, **Groups**, **Fields**, **Playing Format**, **Max. Squad Size**, **Rule Template** *(loaded from `GET /api/organizer/rule-templates`; switching templates resets template overrides with confirmation on Save while preserving custom rules)*, **Playing Mode** *(incl. Knockout with Placement Matches)*, **Play Time**, **Pause**, **Referee**, **Player List Required**, and **Show/Hide Public Scores & Standings** are held locally as a draft — **nothing is saved automatically on field change**. Clicking **"Save" (*Speichern*)** persists all changes in a single request (regenerating the draft schedule and refreshing public snapshots when the Event is published) and returns to the read-only summary on success (preserving edit mode and draft with an inline error on failure); clicking **"Cancel" (*Abbrechen*)** discards unsaved changes and returns to the read-only summary. Date and start time are managed in the Event's Day Planner (`UI-15`), not on the Format tab, and the Format tab omits the estimated Tournament End Time.
   - **Locked Format Summary & Persistent Public Scores Toggle**: Once the schedule is published or matches have started, displays a locked notice and read-only summary of the fixed Tournament format (without an Edit button) while keeping the **Show/Hide Public Scores & Standings** toggle accessible *(lives exclusively on the Format tab — never duplicated on `UI-20` Rules — and takes effect immediately on `UI-03` & `UI-05`)*.
2. **Groups & Schedule Tab (*Gruppen & Spielplan*)**:
   - **Action Bar**: **"Auto-Generate Groups & Schedule"** button (`UC-13`) and **"Publish Schedule"** button (`UC-15`, with confirmation dialog).
   - **Drag-and-Drop Group Assignment Board** *(visible whenever confirmed teams exist)*:
     - **Unassigned Teams Tray** *(shown when confirmed teams are not yet assigned to a group, and acts as a drop zone to unassign a team)*.
     - **Group Drop Columns** (`Group A`, `Group B`, ...) highlighting duplicate Club Names in the same group, allowing the Organizer to **drag and drop teams** before kickoff (`UC-14`):
       - Assign unassigned teams into any group
       - **Reorder teams up/down within the same group** (visual insertion indicator above/below target card)
       - **Swap two teams directly** by dropping one team onto another team in a different group (`⇄ Swap` visual cue)
       - Move a team to another group's open drop area or unassign it via a fixed bottom drop strip *(no layout shift on drag start)*.
   - **Publish & Share Bar** *(once published)*: Displays copyable **Public Live Link (`UI-03`)**, **Fixed TV Display URL (`UI-05`)**, and **Printable QR Code**.
   - **Resulting Schedule / Live Schedule Preview** *(always visible — fills missing spots with `Team 1` .. `Team N` placeholders before generation)*:
     - Shows chronological fixtures across numbered fields (`Field 1`, `Field 2`, ...), including Quarterfinals, Consolation Semifinals (*Verlierer-Halbfinal*), 7th/8th, 5th/6th, 3rd/4th, and Final, plus **Group Preview Cards** (`Group A`, `Group B`, …), total match count, and calculated Tournament End Time while in preview mode.

---

## `UI-20`: Tournament — Rules & Matchday Control

- **Linked Use Cases**: `UC-03`, `UC-04`, `UC-17`, `UC-18`, `UC-19`, `UC-20`
- **Primary Device**: Desktop / Laptop & Mobile *(for quick sideline overrides)*
- **Purpose**: Give the Organizer clean separation between pre-tournament Rules configuration and Matchday operational controls (unbreakable ties, team no-shows/forfeits, and post-kickoff result overrides).

### Layout & Elements
1. **Rules Tab (*Regeln*)** *(always visible)*:
   - **Active Rule Template (Read-Only) & Forfeit Score**: Displays the active Tournament Rule Template as read-only *(configured exclusively on the `UI-19` Tournament Format tab)* alongside the machine-readable **Default Forfeit Score**, which follows the same read-first pattern as the template rules below: displays the current score (e.g. `1:0`) and provenance badge (`Aus Vorlage` / `Angepasst`) read-only by default, with an explicit **`Edit` (*Anpassen*)** button to open inline edit mode (dirty-gated **`Apply` (*Übernehmen*)** and **`Cancel` (*Abbrechen*)**) plus 1-click reset to template default when overridden.
   - **Template Rules List with Explicit Provenance & Hybrid Overrides**: Displays every rule defined by the active template (with category-conditional defaults already applied) together with a clear **provenance badge**:
     - **`Aus Vorlage` (`TEMPLATE`)**: inherited unchanged from the template; click **"Anpassen"** to override.
     - **`Angepasst` (`OVERRIDDEN`)**: visually highlighted when modified via a predefined option dropdown *(e.g. `Torschuss-Zone`: opponent half vs. anywhere; `Rückpassregel`: none / standard / Futsal)* and/or custom title/summary/explanation text; includes a 1-click **"Auf Vorlage zurücksetzen"** (reset) button.
     - **`Deaktiviert` (`EXCLUDED`)**: dimmed when excluded from the Tournament, with a 1-click **"Wiederherstellen"** (restore) button.
   - **Custom Tournament Rules (*Eigene Regeln*)**: Add, edit, reorder, and delete arbitrary Tournament-specific rules (`Title`, optional short `Summary`, multi-line `Explanation`), each clearly badged **`Eigene Regel` (`CUSTOM`)** with a note that the Organizer is responsible for translations.
   - Quick link to preview the clean unified public *Turnierreglement* (`UI-04`, which omits template/override provenance badges).
2. **Matchday Tab (*Matchday*)** *(shown only on match day — `today >= tournament.date` in `Europe/Zurich` — or once the Tournament has started/finished so Organizers can still correct results afterwards; hidden before match day and for unscheduled drafts)*:
   - **Unbreakable Group Tie Alert (`UC-19`)**: Prominent action card whenever a finished group has 100% tied teams—lets Organizer drag/order the tied teams manually and click **"Confirm Final Group Order"** to unlock knockout/placement matches.
   - **Team No-Show / Forfeit Action (`UC-20`)**: Available once the Tournament schedule is published (`schedulePublished === true`, including on matchday before Round 1 starts). Select a confirmed team and click **"Mark Team No-Show (Forfeit Matches)"** *(or forfeit a single match)* — clearly previews the configured Reglement forfeit score *(e.g., `1:0` or `3:0`)* before applying.
   - **Full Organizer Score & Standings Override**: Requires the schedule to be published and the Tournament to have started (`hasStarted === true`, i.e., `LIVE` or `FINISHED`, allowing post-tournament corrections). Before the Tournament starts, score steppers and match status selectors are disabled with a clear notice that results can only be modified once the Tournament has started (while single-match forfeit actions remain available once published). Once started, Organizers have full access to score/penalty/status controls across all rounds.
