# Area A — Event & Tournament Setup (`UC-01` – `UC-06`, `UC-30`)

> **Release Status**: **MVP** *(aligned with [mvp-scope.md](../mvp-scope.md); `UC-30` Trainer Feedback Survey is **Deferred — Release 2**)*

---

## `UC-01`: Unified Account Registration & Sign-In *(Organizer & Trainer)*

- **Primary Actor**: Event Organizer, Team Coach / Trainer
- **Preconditions**: None for account registration and Trainer features (self-service onboarding; creating new Events during the Pilot MVP additionally requires an accepted Pilot Access invitation per `UC-32`).
- **Trigger**: A club member wants to organize a tournament Event (via **"Organizer"** in the header or `/login`), co-manage an existing Event, or register/manage teams as a Trainer (`UC-08`).
- **Main Success Scenario**:
  1. Unauthenticated users land on the unified **Sign-In page (`/login`)**, which links directly to the dedicated **Registration page (`/register`)** displaying side-by-side **Benefits for Trainers** and **Benefits for Organizers**. On `/register`, a new user provides their personal **first name** and **last name** *(separate required fields — club names belong in optional `defaultClubName`)*, email address, optional Standard-Verein *(club-directory suggestions; same-name clubs are distinguished by SFV club number)* and phone number *(phone required when acting as Trainer)*, and sets a **NIST SP 800-63B-4 aligned password/passphrase** in a single field with Show/Hide toggle and live strength meter (**15–128 characters**, all Unicode characters including spaces allowed, no character-class mandate; trivial patterns, personal info, and Have-I-Been-Pwned breached passwords via backend k-anonymity are rejected).
  2. System creates one **Unified Pitcheetah Account** with `emailVerified = false` and sends a verification email via Brevo (`DE` in MVP; `FR`/`EN` in Release 2).
  3. User opens the verification link (or pastes the verification link/token into the verification modal) from their email to verify their address (`emailVerified = true`).
  4. Authenticated & verified user lands in their Events overview (`UI-13`), their Coach Workspace (`UI-07b`), or their originally requested target URL (`?redirect=`).
- **Extensions / Alternative Flows**:
  - **1a. Existing Account**: User switches to **Sign In** with their existing verified email + password so all Organizer Events and Trainer registrations stay linked to one Unified Account.
  - **1b. Email already registered**: System prompts user to sign in or reset password.
  - **2a. Account created via Co-Organizer Invitation (`UC-05`)**: When a new user creates their account by opening an Event Co-Organizer invitation email, opening and redeeming that invitation link **counts as email verification** (`emailVerified = true` immediately — no second verification email needed).
  - **3a. Unverified account tries protected actions**: Until `emailVerified === true`, creating/publishing Events, inviting Co-Organizers, or submitting team registrations is blocked (`EMAIL_NOT_VERIFIED`), with a one-click option to resend the verification email.
  - **3b. Forgotten password**: User triggers self-service password reset via email.
  - **4a. Delete Account (`UC-33`)**: An authenticated user can request deletion of their own account from their Profile / Account settings (`UI-24`). If the user holds active Organizer or Trainer roles on non-finished, non-cancelled Tournaments, they must nominate verified successors who explicitly accept handover before deactivation/deletion completes (empty sole-organizer `PRIVATE` draft Events are auto-deleted). If no handover is required, deletion completes immediately upon confirmation. See [UC-33](./07-platform-administration.md#uc-33-request-account-deletion-and-transfer-event-roles-mvp) for full rules.
- **Postconditions**: Authenticated, email-verified Unified Pitcheetah Account session is established.
- **Business Rules**:
  - **All email addresses in Pitcheetah must be verified** (user accounts, invited co-organizers, distinct Event contact emails, and distinct assigned team coach emails).
  - One account per person serves both Organizer and Trainer roles *(eliminating duplicate accounts, anonymous guest tokens, and Magic Links)*.
  - Password-protected, verified accounts safeguard private minors' player lists.
  - Users must be able to delete their own account. Account deletion immediately deletes all saved Master Squad player data belonging to that account. Effects on registrations, organizer access, invitations, and any records retained for active events or legal obligations must follow a documented rule.
  - There is no Club Admin hierarchy; an Organizer can create multiple independent Events.

---

## `UC-02`: Create & Manage Event

- **Primary Actor**: Event Organizer *(new or existing)*
- **Preconditions**: User is signed into a verified **Unified Pitcheetah Account** (`UC-01`) and has accepted a Platform Admin-issued Pilot Invitation (`UC-32`, `canCreateEvents = true`). Unauthenticated visits to `/organizer` or `/organizer/events/new` redirect to `/login?redirect=...`; authenticated users without pilot access can use Trainer features but cannot create an Event.
- **Trigger**: User opens **"Organizer"** in the header (authenticating if needed) and clicks **"+ Create New Event"** in the Organizer Dashboard (`UI-13`).
- **Main Success Scenario**:
  1. **Step 1 — Create Event**: Authenticated, verified Organizer enters Event details (**Event Name**, **Organizing Club** *(club-name suggestions from the Swiss club directory; pre-filled from account Standard-Verein)*, **SFV Regional Association** *(automatically derived and read-only when a known club is entered or selected; manually selectable only when no unique known club matches)*, **Venue**, **Contact Email** *(pre-filled from account email)*, optional **Description** *(venue details, catering, parking, highlights)*, **Tournament Days** *(one or more discrete calendar dates — e.g. a weekend or multiple non-contiguous weekends)*, **Daily Available Hours**, and optional default **Entry Fee in CHF**).
  2. System creates the Event in **Private (Draft)** state (initially with zero Tournaments) and opens the **Event Workspace (`UI-15`)**.
  3. **Step 2 — Add Tournaments & Plan Days**: Inside the Event Workspace, Organizer creates one or more age-group Tournaments (`UC-03`) with their **date & start time initially left open**, then opens the visual **Day Planner** to drag and drop proportionally sized Tournament blocks onto the Event's available days *(and jump directly to any Tournament's Format tab to adjust team count, match length, playing mode, etc. if anything does not fit)*.
  4. Organizer configures Event-level regulations (`UC-04`) and co-organizers (`UC-05`).
  5. Before publishing, Organizer generates the schedule for every Tournament in the Event (`UC-13`). The Event must contain at least one Tournament, and every Tournament must have at least one generated match. Schedule publication (`schedulePublished`) is not required at this point, so registration can remain open.
  6. When ready, Organizer **Publishes** the Event and sets a **Registration Opening Date & Time** *(which can be set to **"Now"** for immediate registration, or a future date/time)* and a **Registration Deadline Date & Time** later than the opening time. At the deadline, new registrations close across all Event Tournaments automatically; the Event remains publicly visible. **Guards**: If any Tournament has no generated matches, or the Event contains no Tournaments, publication is rejected and the Event stays private. If the Event's `contactEmail` differs from any verified Event Organizer's account email, that `contactEmail` must also be verified first via its verification email.
  7. Only once published does the Event become visible to other users in the public tournament directory (`UC-07`) and via public links. Every Tournament detail page then displays its scheduled matches, with Team and Club names masked until all places are confirmed.
- **Extensions / Alternative Flows**:
  - **2a. Delete Private Draft Event**: While the Event is still in `PRIVATE` state (`published === false`), any of its Organizers may permanently delete the Event (`DELETE /api/organizer/events/{eventId}`), removing its Tournaments, draft registrations, invitations, and activity logs. Published Events cannot be deleted directly (unpublish first if 0 teams are registered).
  - **4a. Unpublish Event**: Organizer can revert a published Event back to **Private** state **only while zero teams are registered** (`totalRegistrations === 0`). Once at least one team has registered, unpublishing is blocked.
  - **4b. Update Registration Window & Extend Deadline**: Organizer can adjust `registrationOpensAt` before registration has opened, and can update or **extend `registrationClosesAt`** into the future even after the previous deadline has passed (reopening registration as long as the Event has not concluded). The closing time must always remain later than the opening time.
  - **4c. Cancel Event or Individual Tournament**: Organizer can cancel an individual non-finished Tournament (`UNSCHEDULED_DRAFT`, `SCHEDULED_DRAFT`, `SCHEDULE_PUBLISHED`, or `LIVE` abort) or the entire non-completed Event, with an optional cancellation reason (max 500 characters).
    - **Individual Tournament Cancellation**: Marks the Tournament as `CANCELLED` (recording `cancelledAt` and optional `cancellationReason`, closing registration, and blocking further schedule/matchday edits), cascades all active registrations (`PENDING`, `WAITLISTED`, `CONFIRMED`, `PAID`) to `CANCELLED` (`0%` fee, `cancelledBy = 'TOURNAMENT_CANCELLED'`), flags every previously `PAID` team with `refundRequired = true` (`refundProcessed = false`), sends a consolidated cancellation email per affected team coach (including the optional reason and a refund notice for `PAID` teams), logs `TOURNAMENT_CANCELLED` to the Activity Log, and refreshes public snapshots (if the Event is published) so public pages show a prominent `CANCELLED` banner + reason.
    - **Full Event Cancellation**: Marks the Event as `CANCELLED` (recording `cancelledAt` and optional `cancellationReason`), cascades cancellation to every non-`FINISHED`, non-`CANCELLED` Tournament and its active registrations (`0%` fee, `cancelledBy = 'EVENT_CANCELLED'`, flagging `PAID` teams with `refundRequired = true`), sends one consolidated email per affected team coach across the Event, logs `EVENT_CANCELLED`, and refreshes public snapshots (if published). Already-`FINISHED` Tournaments stay `FINISHED`.
    - **Refund Tracking & Retention**: Organizers can mark refunds as processed (`refundProcessed = true`, logging `REFUND_PROCESSED`) or reopen them on any `CANCELLED` registration with `refundRequired = true`, even after Tournament or Event cancellation. Cancelled Tournaments and cancelled Events are automatically purged +3 months after cancellation and never block Account Deletion (`UC-33`).
- **Postconditions**: Event exists as the parent container for its age-group Tournaments *(and Event-wide shift plan in Release 3+)*; public visibility and registration opening follow the Organizer's publish configuration.
- **Business Rules**:
  - Every newly created Event starts **Private**—never visible to other users until explicitly published.
  - The Swiss club directory supplies suggestions and association metadata only. Free-text club entry remains available; selecting an unknown/manual value does not infer an association, so the Organizer chooses one of the 13 associations.
  - Every published Event has both `registrationOpensAt` and `registrationClosesAt`; the deadline must be later than the opening time and closes registration Event-wide at `now >= registrationClosesAt`.
  - An Event can be published only when it contains at least one Tournament and every Tournament has generated matches. A failed publication returns `409 INVALID_STATE_TRANSITION` and leaves the Event private.
  - New Tournaments can only be added while the Event is private, so a published Event never exposes a Tournament without a generated schedule.
  - Event-level daily operating hours *(default `08:00` – `19:00`)* define the available planning slots per day; individual Tournaments receive their concrete date and start time via the Day Planner *(or may temporarily remain unscheduled while the Event is a Private Draft)*.
  - Multiple Events organized by the same club remain separate, independent entities.

---

## `UC-03`: Create & Configure Age-Group Tournament

- **Primary Actor**: Event Organizer
- **Preconditions**: Parent Event exists (`UC-02`).
- **Trigger**: Organizer creates or edits a Tournament inside an Event.
- **Main Success Scenario**:
  1. Organizer defines the Tournament's core format parameters:
     - **Official SFV Category** *(e.g., Junioren G, F, E, D7, D9, C, B, A; Juniorinnen FF-7, FF-9, FF-11, FF-14, FF-17, FF-21)* and **Strength Level (*Stärkeklasse*)**
     - **Date & Start Time** *(optional at creation time — left open during multi-tournament Event setup and assigned on the Event Day Planner, or chosen from the parent Event's defined Tournament Days)*
     - **Number of teams** *(capacity)*
     - **Number of groups** *(e.g., 8 teams → 2 groups of 4, or 1 group for single round-robin)*
     - **Number of available fields** *(numbered sequentially: Field 1, Field 2, ...)*
     - **Playing format** *(select dropdown)*: `4v4`, `5v5`, `6v6`, `7v7`, `9v9`, `11v11`, or `SFV` *(outdoor tournament per SFV Ausführungsbestimmungen Kinder- & Jugendfussball 2026/27)* and **Max squad size** *(e.g., max. 7 or 9 players)*
     - **Officiating**: With referee vs. without referee
     - **Entry fee amount** *(optional informational display text, e.g. `CHF 120.–`)*
     - **Playing mode** *(restricted to valid modes for the selected number of groups — see [domain-rules.md](../domain-rules.md))*:
       - Group stage only
       - Group stage + Knockout stage *(with optional lower placement games toggle)*
       - Group stage + Direct placement games *(e.g., 1A vs 1B, 2A vs 2B, ... for 2 groups)*
     - **Play time (match duration)** and **pause between matches** *(uniform across all matches in the Tournament)*
     - **Ordered placement / tiebreaker rules** *(standard 3/1/0 points + ordered criteria: Goal Difference, Goals Scored, Head-to-Head, etc.)*
  2. Organizer configures visibility & privacy settings:
     - **Show or hide live scores & standings publicly** *(admin decision)*
     - **Player list policy**: **Mandatory (*Obligatorisch*)** vs. **None (*Keine Spielerliste*)** — if None, trainers cannot enter players
  3. System validates the configuration and saves the Tournament.
- **Extensions / Alternative Flows**:
  - **1a. Overlapping tournament times**: System warns or prevents configuring overlapping tournaments within the same Event (parallel tournaments are out of scope for v1).
  - **1b. Invalid group/team combination**: System prompts Organizer to adjust team count or group count before saving.
  - **1c. Duplicate / Create from Existing Tournament Template**: When an Event already contains one or more Tournaments, the Organizer can create a new Tournament using any existing Tournament in that Event as a template — either directly via a **"Duplicate"** action on a Tournament card (`UI-15`) or via the template selector on Step 1 of the Tournament Creation Wizard (`UI-14b`). All configuration parameters (SFV category, strength levels, team/group/field counts, playing mode, play time, pause, rule preset, playing format, max squad size, officiating, entry fee, public score visibility, and player list policy) are pre-filled while date/start time remain open for the Day Planner and registrations/teams/matches are never copied. Applying a template opens a confirmation step where the Organizer **must confirm (or adjust) the Strength Level(s)** before landing on the Overview where any remaining setting can be edited directly inline before saving.
- **Postconditions**: Tournament is configured and ready for regulations (`UC-04`) and team registration (`UC-08`).
- **Business Rules**:
  - Indoor vs. outdoor distinction is irrelevant to the configuration.
  - Fields are identified strictly by numbers (`Field 1`, `Field 2`, ...).
  - Default field count is `1` for `D7`–`A` and `FF-14`–`FF-21`, and `2` for `G`/`F`/`E` and `FF-7`–`FF-11`.
  - Secondary settings (pause `2 min`, mandatory player list, with referee, public scores enabled, rule preset, playing format & squad size) are pre-populated with smart defaults (skipped as Wizard steps) and edited directly inline on the Overview before saving.
  - Tournaments have no custom name input in the UI; the UI identifies every Tournament by its SFV Category and Strength Level(s) (`Category · Strength Level(s)`) alongside its date, start time, and format, and sends that derived label to the backend `customName` field automatically.
  - Once a Tournament has been created, its **SFV Category** stays fixed and cannot be modified (protecting SFV age-eligibility rules, category rule defaults, and registrations).
  - When the chosen team count leaves only one valid group count (`maxTeams <= 5` → `1` group), the group-selection step is skipped automatically.

---

## `UC-04`: Build Guided *Turnierreglement* (Tournament Regulations)

- **Primary Actor**: Event Organizer
- **Preconditions**: Event and Tournament(s) exist (`UC-02`, `UC-03`).
- **Trigger**: Organizer configures the Event-level regulations and/or a Tournament's category rules.
- **Main Success Scenario**:
  1. **Event-level regulations** *(once per Event, pre-seeded from the externalized default Event-rules template)*: Organizer reviews the pinned platform cancellation schedule (optionally adding a `cancellationAddendum`) and manages the ordered list of venue, participation, house, and organizational rules *(editing titles/explanations, toggling/deleting defaults, reordering items, or adding arbitrary custom entries such as locker room rules, U-player eligibility, or prize handover; Organizer is responsible for wording and translations of custom/edited entries)*.
  2. **Tournament-level rules** *(per Tournament, driven by externalized JSON Rule Templates)*: Organizer selects a **Rule Template** loaded from the externalized template catalog *(e.g. `sfv-indoor-futsal`, `indoor-hall`, `sfv-outdoor`, or any added template file)*:
     - Each template supplies `defaultForfeitScore` *(enforced by `UC-20`)*, optional SFV category defaults *(e.g., waiving back-pass for `G`/`F`/`FF-7`/`FF-9` or Futsal back-pass from `C`/`FF-17` upwards)*, optional `externalReference` *(e.g., official SFV Ausführungsbestimmungen 2026/27 PDF for Outdoor)*, and an ordered set of gameplay rules with short summaries, detailed multi-line explanations *(e.g. goalkeeper distribution / Abstoss, goal scoring zone 3.9 including own goals, ceiling hit, corner kick)*, and optional selectable standard choices.
     - Organizer may override `forfeitScore`, override individual template rules *(selecting a predefined option, customizing the title/summary/explanation text, or excluding a rule)*, reset any overridden rule back to the template default, and append arbitrary **custom Tournament rules** *(Organizer is responsible for translations)*.
     - In the Organizer UI, each rule clearly indicates whether it comes from the **Template**, is **Overridden**, is **Excluded**, or is a **Custom** rule.
  3. System automatically merges:
     - Tournament overview properties from `UC-03` *(SFV category, allowed birth years, players on pitch, max squad size, officiating, entry fee info, play time/pause)*
     - Enabled Event-level rules + pinned cancellation schedule
     - Resolved active Tournament rules *(template rules with overrides applied + custom rules, excluding disabled rules, rendered as a clean unified list without template/override provenance badges)*
     into a structured **Turnierreglement** *(German `DE` in MVP; localized `FR` & `EN` in Release 2)*.
  4. System publishes the resolved *Turnierreglement* into the static public snapshots (`UI-03`, `UI-04`) and makes it available as a **printable / downloadable PDF**.
- **Postconditions**: Official Tournament Regulations are published as self-contained static snapshots and linked to matchday forfeit enforcement (`UC-20`).

---

## `UC-05`: Invite & Manage Co-Organizers

- **Primary Actor**: Event Organizer
- **Secondary Actors**: Invited Co-Organizer
- **Preconditions**: Event exists (`UC-02`); inviting Organizer has a verified email address.
- **Trigger**: Organizer wants to share Event administration with additional club members.
- **Main Success Scenario**:
  1. Organizer enters the co-organizer's email address.
  2. System creates a **Pending Organizer Invitation** (with a time-limited single-use verification token) and sends an action-triggered invitation email via Brevo. The invitee does **not** gain access to the Event while the invitation is pending.
  3. Invited person opens the invitation email link. **Opening and redeeming the invitation email serves as email verification for that address.**
  4. Account requirement:
     - **If no Pitcheetah account exists yet for that email**: the user is **required to create a Unified Pitcheetah Account** (`UC-01` — first name, last name, password, optional phone) to accept the invitation; the new account is immediately marked **`emailVerified = true`**.
     - **If an account already exists for that email**: the user signs into that account and accepts the invitation (marking `emailVerified = true` if not yet verified).
  5. System marks the invitation as accepted and grants the user full, equal Event Organizer access to the Event.
- **Extensions / Alternative Flows**:
  - **2a. Revoke pending invitation**: An Event Organizer revokes a pending invitation before it is accepted.
  - **5a. Remove co-organizer**: An Event Organizer removes another accepted co-organizer (provided at least one verified Organizer remains on the Event).
- **Postconditions**: Multiple verified Organizers can co-manage the Event concurrently.

---

## `UC-06`: Manage Event-Scoped Shared Desk Login

- **Primary Actor**: Event Organizer
- **Preconditions**: Event exists (`UC-02`).
- **Trigger**: Organizer prepares the shared club laptop(s) for matchday Scorekeeper and Speaker operations.
- **Main Success Scenario**:
  1. Organizer generates or views the **Event-scoped shared desk login** credentials.
  2. Organizer enters those credentials on the organizer-provided tournament desk / speaker laptop (`UC-16`).
- **Extensions / Alternative Flows**:
  - **1a. Rotate / revoke credentials**: Organizer regenerates the shared desk login password/code, immediately invalidating old sessions if needed.
- **Postconditions**: Tournament desk and speaker operators can sign in without personal user accounts and without accessing Organizer-only configuration or private player birthdates.

---

## `UC-30`: Post-Tournament Feedback Survey *(Trainers — Deferred — Release 2; Volunteer Track → Release 3+)*

> **Release Status**: **Deferred — Release 2** for participating **Trainers** *(independent of Area E Shift Planning; an optional Volunteer feedback track may be added in **Release 3+** once Area E is live)*.

- **Primary Actors**: Event Organizer *(configures, triggers one-shot send & reviews debrief)*, Team Coach / Trainer *(respondent)*
- **Preconditions**: Event exists (`UC-02`). Drafting and previewing the questionnaire are permitted anytime; **sending** requires **all non-cancelled Tournaments in the Event to be `FINISHED`** and at least one eligible participating Team Coach.
- **Trigger**: After the tournament weekend concludes, the Event Organizer triggers the one-shot post-tournament feedback survey in `UI-15` to gather structured input for the club's OK debrief and next year's edition.
- **Main Success Scenario**:
  1. In the Event Workspace (`UI-15` → **Feedback Survey** tab), the Organizer reviews and optionally customizes the pre-built Trainer questionnaire template (`DRAFT` — editable and previewable anytime before sending):
     - **Default questions** *(all toggleable except Overall Satisfaction, which is always enabled and required)*:
       1. **Overall satisfaction** (`1–5` stars — **only required field**, enabling ~30-second mobile completion)
       2. **Communication & registration** (`1–5` stars, optional)
       3. **Match schedule & waiting times** (`1–5` stars, optional)
       4. **Playing format & fields** (`1–5` stars, optional)
       5. **Refereeing / fair play** (`1–5` stars, optional)
       6. **Catering / hospitality (*Festwirtschaft*)** (`1–5` stars, optional)
       7. **Would you participate again next year?** (`Ja` / `Vielleicht` / `Nein`, optional)
       8. **Two optional free-text prompts**: *"What went well?"* and *"What can we improve next year?"*
     - **Custom questions**: Organizer may add up to **3 custom questions** (each either `1–5` star rating or free text).
  2. Once all non-cancelled Tournaments in the Event are `FINISHED`, the Organizer clicks **"Send Survey"** (`DRAFT → OPEN`).
  3. System collects all **verified assigned Team Coaches (`trainerEmail`)** across participating registrations (`CONFIRMED` or `PAID`, strictly excluding `NO_SHOW` and `CANCELLED`), **deduplicates by email** so each person receives **exactly 1 email** across the Event, generates a single-use `SurveyInvitation` token per recipient (recording their `eligibleTournamentIds[]`), dispatches the Brevo invitation emails, locks the question schema, and sets **`closesAt = sentAt + 14 days`**.
  4. Recipient opens their personalized single-use mobile link (`UI-07c`, zero login required):
     - If they coached in multiple Tournaments, they can select which Tournament(s) they are rating; if only 1 Tournament, it is tagged automatically.
     - They complete the ratings/comments (only Overall Satisfaction is required) and may optionally enter a **Name / Email for follow-up**.
     - On submit, the system marks the `SurveyInvitation` as `submitted = true` and writes a **decoupled `SurveyResponse`** containing zero reference to `invitationId`, `registrationId`, `userId`, or `email`.
  5. Organizer views the **Aggregated Feedback Summary** inside `UI-15`, showing:
     - Overall response rate (`submitted / invitedCount`), average ratings, and return-intent breakdown (`Ja` / `Vielleicht` / `Nein`)
     - **Per-tournament averages & free-text comments** *(always shown, even for small tournaments)*
     - Opt-in follow-up contact entries (when left by respondents)
     - **Printable PDF Debrief Report** and **CSV Export** for the OK debrief meeting.
  6. Survey closes automatically **14 days** after `sentAt` (`OPEN → CLOSED`), or earlier if the Organizer closes it manually.
- **Business Rules**:
  - **Email-only personalized single-use links** — no public/open QR link and no reminder/re-send button (strictly one-shot send).
  - **True anonymity by architecture**: `SurveyResponse` never links back to `SurveyInvitation`, `TeamRegistration`, or `User`.
  - **Zero minor data**: Surveys are strictly Event-scoped and never collect or expose any player/minor personal data.
  - **Retention**: All survey invitations and responses are automatically deleted **+3 months after Event completion** alongside all other Event data, with an optional **manual purge** action for Organizers.
  - *(Future — Release 3+)* Once Area E Shift Planning is active, an optional Volunteer track (briefing clarity, workload & breaks, on-site coordination, helper hospitality, willingness to help again, broken down by Shift Task) can be added as a second audience.
- **Postconditions**: Event Organizers have structured quantitative and qualitative debrief insights (exportable as PDF/CSV before the 3-month Event purge) to improve future tournament editions.
