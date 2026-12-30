# Personas & Access Model — Pitcheetah

> **Status**: Aligned with [MVP Scope & Release Roadmap](./mvp-scope.md)  
> **Scope**: Strictly technology-agnostic personas, roles, authentication models, and privacy boundaries. Deferred personas are explicitly marked by release.

## Cross-Cutting Rules

1. **No Club Admin Hierarchy**: Events are independent entities. If a club organizes multiple Events over time, each Event is managed separately by its own Event Organizers.
2. **Multiple Organizers per Event**: An Event can have multiple **Event Organizers** with equal administrative permissions.
3. **Multi-Role Participation**: A single physical person can hold multiple roles within the same Event *(e.g., Speaker + Scorekeeper, Organizer + Coach, Coach + Spectator)*.
4. **Access & Authentication Model**:
   - **Spectators / Parents / Players**: No account required (**MVP**).
   - **Event Organizers & Team Coaches / Trainers**: **Mandatory Unified Pitcheetah Account** *(single email + password login per person; can both manage teams/master squads as a Trainer and organize Events as an Organizer — **MVP**; Pilot Event creation additionally requires an accepted Platform Admin invitation)*. Anonymous guest registration links and Magic Links are **not** used in MVP.
   - **Scorekeeper / Speaker**: Event-scoped shared desk login on an organizer-provided laptop *(not tied to a personal user account — **MVP**)*.
   - **Platform Admins *(Pilot Access Slice)***: Global platform-level role on an authenticated account; can coexist with Event-scoped Organizer and Trainer roles.
   - **Volunteers / Support Staff *(Deferred — Release 3+)***: Zero-account by default *(Name + Email + optional Phone + optional Child/Club Team, with email verification hold on guest self-signup and a private personal link)*; signed-in verified Pitcheetah users also see their email-matched shifts in their account.

---

## Persona Definitions

### 1. Event Organizer
- **Identity & Access**: **Unified Pitcheetah Account** *(email + password; creating new Events in the Pilot MVP requires an accepted Platform Admin pilot invitation (`UC-32`), while co-organizers join an Event via `UC-05`)*; multiple Organizers can co-manage the same Event (`UC-01`, `UC-05`). The same account can also act as a Team Coach / Trainer.
- **Context**: Youth coordinator or club volunteer responsible for planning and running a tournament weekend.
- **Goals & Responsibilities**:
  - Create and configure the Event and its sequential age-group Tournaments (`UC-02`, `UC-03`).
  - Build and publish the guided *Turnierreglement* (`UC-04`).
  - Manage team registrations, waitlist promotions, manual team additions, and the manual *"entry fee paid"* status flag (`UC-09`, `UC-10`).
  - Verify private player lists for age eligibility (`UC-12`).
  - Generate groups & schedules, move teams between groups before kickoff, and publish public links/QR codes (`UC-13` – `UC-15`).
  - Generate/rotate the Event-scoped shared desk login (`UC-06`).
  - Exercise full matchday authority: enter/override results, manually resolve unbreakable group ties, and record team no-shows/forfeits (`UC-17` – `UC-20`).
  - *(Deferred — Release 3+)* Build and manage the Event-wide 2-level shift plan (*Aufgaben* → *Schichten*), configure optional *Ressortleiter* shift contacts, share/rotate the unlisted parent signup link (including on `PRIVATE` draft Events), assign volunteers/referees directly, export printable PDF/CSV shift rosters, and handle removals/reassignments (`UC-22`, `UC-23`, `UC-25`).
- **Privacy & Control**: Sole owner of private minors' player data (including Date of Birth). Controls per-tournament public visibility of scores/standings and whether player lists are mandatory or not requested.

---

### 2. Team Coach / Trainer
- **Identity & Access**: **Mandatory Unified Pitcheetah Account** *(email + password, self-service signup; same login can also organize Events)* (`UC-01`, `UC-08`). *(Anonymous guest registration tokens and passwordless Magic Links are dropped in MVP to reduce complexity.)*
- **Context**: Visiting (or host) youth football coach or club coordinator registering one or more teams.
- **Goals & Responsibilities**:
  - Browse the public directory of upcoming tournaments and read each tournament's *Turnierreglement* (`UC-07`).
  - Maintain reusable saved teams and master player squads (*Stammkader*) in their Coach Workspace (`UI-07b`).
  - Register **one or multiple teams** (across one or several age groups), including joining the waitlist when full (`UC-08`).
  - Submit and update mandatory player lists *(First Name, Last Name, Date of Birth, Jersey Number)* after registration up until tournament start (`UC-11`), and download printable payment receipts (*Quittung*, PDF) after completed `PAID` tournaments (`UC-12b`).
  - Track registration status, entry-fee confirmation, and matchday schedule/fields (`UC-26`).
- **Privacy Boundary**: Can view and edit only their own team registrations, saved master squads, and player lists, plus public tournament views.

---

### 3. Scorekeeper / Tournament Desk
- **Identity & Access**: **Event-scoped shared desk login** used on an organizer-provided laptop at the tournament desk (`UC-06`, `UC-16`).
- **Context**: Club helper (often the same person as the Speaker) responsible for keeping results up to date in real time.
- **Goals & Responsibilities**:
  - Enter and update match statuses and regular-time scores quickly and accurately (`UC-17`).
  - Record penalty shootout scores for drawn knockout and placement matches (`UC-18`).
- **Privacy & Permission Boundary**: Matchday write access to match statuses and scores for the Event only. Cannot alter Event/Tournament setup or view private player birthdates.

---

### 4. Speaker / Announcer
- **Identity & Access**: **Event-scoped shared desk login** *(read-only Speaker View on an organizer-provided laptop; can be the same operator/laptop as Scorekeeper)* (`UC-06`, `UC-16`).
- **Context**: Stadium/hall announcer calling out upcoming matches, field numbers, results, and optionally player names over the PA system.
- **Goals & Responsibilities**:
  - Monitor live and next upcoming matches (numbered fields and kickoff times) and recently finished results (`UC-21`).
  - Optionally read team player names & jersey numbers for announcements when enabled by the Organizer (`UC-21`).
- **Privacy & Permission Boundary**: **Strictly read-only** (cannot accidentally edit scores). Can always view team player names & jersey numbers whenever a tournament uses player lists; **never** sees Dates of Birth or private contact details.

---

### 5. Volunteer / Support Staff *(Deferred — Release 3+)*
*(Includes Referees, Setup/Teardown Helpers, Kiosk/Catering Staff, Grill, Parking, First Aid, and other Event Helpers — out of scope for Pilot MVP)*
- **Identity & Access**: **Zero-account by default** — identified by Name + Email *(plus optional Phone and optional Child's/Club Team)* and given a **private random personal link** (`UC-23`, `UC-24`, `UC-25`). Guest self-signup requires clicking a Brevo email verification link within 30 minutes to lock the slot; signed-in verified Pitcheetah users confirm immediately and can also view their email-matched shifts inside their Pitcheetah account.
- **Context**:
  - **Assigned volunteers**: e.g., active adult team players drafted by the Organizer, or **Referees** assigned as a pool to a tournament *(who self-organize individual pitch coverage among themselves)* — slot is held immediately (`ASSIGNED`, never expires) and acknowledged via their personal link (`CONFIRMED`).
  - **Self-signup volunteers**: e.g., parents picking one or more open kiosk, grill, or setup shifts via the Organizer's **unlisted share link** (`UI-08`).
- **Goals & Responsibilities**:
  - Claim open self-signup shifts across the Event weekend (`UC-24`).
  - View personal shift details (task/role, date, arrival time, start/end time, location, instructions, optional *Ressortleiter* shift contact, linked tournament if applicable, and `.ics` calendar download) via their read-only private link (`UC-25`).
- **Constraints & Privacy Boundary**: Cannot self-cancel, withdraw, or self-transfer a shift (must contact the Organizer or Shift Contact). Sees only anonymous remaining slot counts on the unlisted signup page (`UI-08` — never other volunteers' names) and their own assigned shift details (`UI-09`). Volunteer assignments never block Account Deletion (`UC-33`).

---

### 6. Spectator / Parent / Player
- **Identity & Access**: **No account required** — accesses via public link, QR code, or venue TV display (`UC-07`, `UC-26`, `UC-27`).
- **Context**: Parents, relatives, friends, and youth players at the venue (or following remotely) who need to know *where and when* their team plays and what the current standings are.
- **Goals & Responsibilities**:
  - Check live match schedules, numbered fields, and kickoff times (`UC-26`, `UC-27`).
  - Follow live results and live standings / brackets when enabled by the Organizer (`UC-26`, `UC-27`).
  - Read or download the public *Turnierreglement* (`UC-04`, `UC-26`).
- **Privacy Boundary**: Strictly public tournament data. **Never** sees private player lists or volunteer personal data.

---

### 7. Platform Administrator *(Pilot Access Slice; moderation in Release 2)*
- **Identity & Access**: Authenticated, email-verified account with a separate global Platform Admin role (`UC-32`). This role can coexist with Event-scoped Organizer and Trainer roles.
- **Context**: Operator of the multi-club platform issuing pilot access and managing platform identities; during the pilot, Event creation is invitation-gated.
- **Goals & Responsibilities**:
  - Create and revoke pilot invitations; view accounts and their global/Event-scoped roles; appoint additional Platform Admins (`UC-32`).
  - Unpublish, suspend, or delete spam or abusive Events and Organizer accounts (`UC-28`, Release 2).
  - Assist locked-out Organizers with account/password recovery (`UC-29`, Release 2).

---

## Access & Privacy Matrix

| Capability / Data | Organizer *(MVP)* | Trainer *(MVP)* | Scorekeeper *(MVP)* | Speaker *(MVP)* | Volunteer *(Rel. 3+)* | Spectator *(MVP)* | Platform Admin *(Pilot Slice)* |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Browse public directory & *Turnierreglement* | Read | Read | Read | Read | Read | Read | Read |
| Public live schedule, results* & standings* | Read | Read | Read | Read | Read | Read | Read |
| Venue TV Display | Read | Read | Read | Read | Read | Read | Read |
| Configure Event, Tournaments & *Turnierreglement* | **Write** | — | — | — | — | — | — *(requires Event Organizer role)* |
| Manage pilot invitations, users & global Platform Admin roles | — | — | — | — | — | — | **Write** |
| Read private player lists / birthdates | Own Event | Own teams | — | — | — | — | — *(unless separately an Event Organizer)* |
| Register team(s) & manage own registration | **Write** | **Own** | — | — | — | — | — |
| Confirm/reject registrations & *"entry fee paid"* | **Write** | Own (Read) | — | — | — | — | — |
| Player Lists: **Names & Jersey Numbers** | **Read/Write** | **Own** | — | Read | — | — | — |
| Player Lists: **Date of Birth** | **Read/Write** | **Own** | — | **Never** | — | — | — |
| Generate groups & move teams between groups | **Write** | — | — | — | — | — | — |
| Enter/edit live scores & knockout penalties | **Write** | — | **Write** | **Read-only** | — | — | — |
| Resolve unbreakable group ties & mark forfeits | **Write** | — | — | — | — | — | — |
| Create/manage Event shift plan & assign/remove | **Write** | — | — | — | — | — | — |
| Self-signup for open shifts & view own shifts | Read | — | — | — | **Own (No Cancel)** | — | — |
| Manage shared desk login & co-organizers | **Write** | — | — | — | — | — | — |
| Moderate Events & support Organizer accounts *(Release 2)* | — | — | — | — | — | — | **Write** *(Rel. 2)* |

*\*Results and standings are visible on Public & TV views only when enabled by the Event Organizer for that Tournament.*
