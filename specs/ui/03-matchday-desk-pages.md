# UI Specifications — Matchday Desk Pages (`UI-10` – `UI-12`)

> **Release Status**: **MVP** *(aligned with [mvp-scope.md](../mvp-scope.md); Speaker Console auto-refreshes via 10–15 s HTTP auto-polling in MVP, WebSockets/SSE **Deferred — Release 2**)*  
> **Hardware Context**: Designed primarily for an **organizer-provided laptop** at the tournament desk and/or speaker booth using an **Event-scoped shared desk login** (not tied to a personal user account).

---

## `UI-10`: Shared Desk Login & Desk Event Hub (`/desk/login`, `/desk`)

- **Linked Use Cases**: `UC-16`
- **Primary Device**: Laptop / iPad
- **Shell**: **Matchday Desk Shell** *(stark pitch-ink + amber-gold operations header, completely separate from Public and Organizer Admin areas)*
- **Purpose**: Fast sign-in for tournament desk and speaker operators, leading into a dedicated **Desk Event Hub** (`/desk`) listing only that Event's published tournaments with direct **Scorekeeper** and **Speaker** launch buttons.

### Layout & Elements
1. **Login Form (`/desk/login`)**:
   - Event Code / Shared Desk Username
   - Shared Desk Password
   - Upon sign-in, navigates directly to the **Desk Event Hub (`/desk`)**.
2. **Desk Event Hub (`/desk`)**:
   - Displays Event Name, Club, Dates, and each published Tournament with direct **Scorekeeper (Write)** and **Speaker (Read-Only)** buttons.
   - Serves as the clean return destination when pressing the chevron-left back button from `UI-11` or `UI-12` *(never leaking back into the Public Area)*.
3. **Error State**: Clear invalid/revoked credential message if Organizer rotated the shared desk password (`UC-06`).

---

## `UI-11`: Scorekeeper View *(Focused Round & Field-Card Entry)*

- **Linked Use Cases**: `UC-17`, `UC-18`
- **Primary Device**: Organizer Laptop or iPad / Tablet
- **Purpose**: Ultra-focused matchday scoring screen showing **only the current Round and its numbered fields**, eliminating scrolling and preventing accidental edits to past rounds.

### Layout & Elements
1. **Compact Desk Top Bar**:
   - **Back button (chevron left)** navigating back to the **Desk Event Hub (`/desk`)**
   - Event Name + active Tournament title & SFV badge *(no tournament dropdown switcher)*
   - Secondary button: **View Standings** *(neatly tucked away in a slide-over drawer)*
   - Mode switch button: **Speaker View (Read-Only)** (`UI-12`).
2. **Current Round Action Strip**:
   - Displays current Round progress & kickoff time *(e.g., `Round 5 of 9 · 14:22`)*
   - Primary round-level action:
     - When current round matches are `SCHEDULED`: **"Start All Matches"** button *(starts all fields in the round at once)*
     - When all matches in the current round are `FINISHED` / `FORFEITED`: **"End Round → Next Round"** button *(advances to the next round)*.
3. **Current Fields Grid (One Card per Active Field)**:
   - Displays **only** the current round's numbered fields side-by-side (`Field 1`, `Field 2`, ...).
   - Each **Field Card** contains:
     - Field stamp (`FIELD 1`) + stage label + match status badge
     - Home Team & Away Team with crisp, well-proportioned `ScoreStepper` controls (`−` / numeric input / `+`)
     - Inline **Penalty Shootout** strip *(appears automatically on Knockout / Placement matches when regular-time score is tied; blocks finishing until decisive)*
     - Per-match **"Finish Match"** button *(or **"Edit"** while still within the current round before the next round starts)*.
4. **Strict Past-Round Lock**:
   - Once the next Round has started, results from previous Rounds cannot be edited by the Scorekeeper.
5. **Operational Alerts (Non-Intrusive)**:
   - Unbreakable group tie banner alerting that the Organizer must manually set rank order before knockout slots populate.

### Explicitly Excluded from Scorekeeper View
- No full-tournament match lists cluttering the screen, no past-round editing once the next round starts, no Event/Tournament settings, no private player Dates of Birth, no always-on standings sidebar.

---

## `UI-12`: Speaker / Announcer Console *(Complete Read-Only Overview)*

- **Linked Use Cases**: `UC-21`
- **Primary Device**: iPad / Tablet (Portrait & Landscape) or Laptop
- **Purpose**: Give the Speaker calm, microphone-ready **read-only** visibility into the entire tournament on both tablet and laptop screens—keeping active fields front-and-center, giving immediate one-glance access to the next round across all fields for PA announcements, and surfacing the live standings table directly without extra hunting.

### Layout & Elements
1. **Compact Desk Top Bar**:
   - **Back button (chevron left)** navigating back to the **Desk Event Hub (`/desk`)**
   - Event Name + active Tournament title & SFV badge *(no tournament dropdown switcher)*
   - **`READ-ONLY · SPEAKER`** stamp + switcher to Scorekeeper (`UI-11`).
2. **Sticky Speaker Console Bar (Round Status & Tablet Quick-Access)**:
   - Displays current Round progress & kickoff time *(e.g., `Round 2 / 6 · 09:15`)* alongside live/finished match count (or tournament-finished status).
   - Provides touch-friendly one-tap quick-access controls (**Now Playing**, **Up Next** with next kickoff time, **Current Table**, **All Matches**) so the Speaker can jump directly to any announcement section from any scroll position on a tablet.
3. **Top Priority — Active Fields Grid (Who Is Currently Playing on Each Field)**:
   - Responsive multi-field grid tuned for tablet portrait (2 columns), tablet landscape (2–3 columns), and desktop.
   - Displays each numbered field (`Field 1`, `Field 2`, ...) as a focused broadcast card showing **only the active match on that field**: field stamp, stage/group, kickoff time, live/finished/scheduled status, home & away teams, and high-contrast tabular score box.
4. **Next Games Announcement Strip (Up Next Across All Fields)**:
   - Unified, accent-marked PA cue panel placed immediately below Active Fields showing the upcoming match on **every numbered field** in aligned broadcast rows (Field stamp, kickoff time, stage/group, Home vs. Away) so the Speaker can call all upcoming teams to their fields in one glance.
   - Clearly marks any field with no further scheduled match and shows a compact completion state during/after the final round.
5. **Live Table & Full Tournament Schedule (Standings First)**:
   - **Tab 1 (Default) — Current Table (*Aktuelle Tabelle*)**: Immediately visible **live** group tables (including currently `LIVE` group matches as if finished so every goal immediately reflects in the standings, rendered in a responsive 2-column grid on tablet landscape and desktop when multiple groups exist) plus final rankings once available; shows a quiet live-table note while group matches are in progress and retains a clear top warning if the Organizer disabled public scores/standings so the Speaker knows not to announce them.
   - **Tab 2 — All Matches (*Alle Spiele*)** *(with quick filter: `All` | `Past Results` | `Upcoming`)*: Full chronological schedule of all past, live, and upcoming group, placement, and knockout matches.
6. **Team Roster Drawer** *(available whenever the active Tournament collects player lists)*:
   - Tapping any team name anywhere on the Speaker console (Active Fields, Next Games Announcement Strip, Live Table, or All Matches) opens a side drawer listing **Jersey Number + First Name + Last Name** for PA announcements.
   - **Privacy Enforcement**: **Date of Birth** and trainer contact info are **never** present in this view or its underlying data. When a tournament requests no player list, team names are non-interactive.

---

## `UI-12b`: Client-Side Live Demo Mode (`/demo`, `/demo/scorekeeper`, `/demo/speaker`, `/demo/tv`)

- **Primary Device**: Laptop / Desktop / Tablet / TV preview
- **Shell**: **Demo Mode Shell** *(persistent unmistakable Demo Mode banner over Desk/TV surfaces; never writes to backend APIs, database, or public snapshots)*
- **Purpose**: Let organizers and desk volunteers safely preview and test-drive all live matchday modes (**Scorekeeper**, **Speaker Console**, and **Venue TV Display**) before publishing or starting a real tournament, without modifying any real data.

### Data Sources (Browser-Local Only)
1. **Built-In Sample Tournaments**: Two switchable synthetic youth tournaments so organizers and speakers can test both compact and large matchday layouts immediately (with synthetic player rosters free of Dates of Birth):
   - **Standard (`8 Teams · 2 Felder`)**: 8 teams, 2 groups, 2 fields, mid-tournament Round 2 live with finished, live, and upcoming group/knockout matches.
   - **Large (`16 Teams · 4 Felder`)**: 16 teams, 4 groups (A–D), 4 fields, mid-tournament Round 3 live with finished rounds, 4 simultaneous live matches, and upcoming group/knockout rounds.
2. **Clone Own Organizer Tournament (In-Memory)**: Signed-in Organizers can clone any of their own Events' Tournaments (including `PRIVATE` drafts and unpublished schedules, or via direct launch `/demo?eventId=<eventId>&tournamentId=<tournamentId>`) into browser memory. If no schedule has been generated yet, the shared preview schedule generator creates placeholder fixtures in memory. Private player lists are **never** read or copied into demo storage; when `playerListRequired` is enabled, synthetic fictional rosters are generated for Speaker drawer previews.

### Interactive Behavior & Cross-Tab Live Sync
- **Full Scorekeeper Simulation**: Starting rounds, stepping scores, penalty shootouts, finishing matches, advancing rounds, and standings recalculation run locally via `@pitcheetah/shared` domain rules.
- **Cross-Tab Live Sync**: Demo state is persisted in `localStorage` (strictly free of personal data) and broadcast across tabs on the same origin via `BroadcastChannel` (with `storage` event fallback). Scoring in `/demo/scorekeeper` in one tab updates `/demo/tv` and `/demo/speaker` in other open tabs immediately.
- **Demo Controls**: Every demo screen displays a clear non-production banner (`DEMO-MODUS`) with quick navigation between **Demo Hub**, **Scorekeeper**, **Speaker**, and **TV Display** (plus new-tab launchers on the Hub), a quick preset switcher (`8 Teams · 2 Felder` / `16 Teams · 4 Felder`) to switch back and forth between the two built-in tournaments from the banner or Hub, a toggle to test public score visibility (`showScoresPublicly`), and a **Reset Demo** button.
- **Entry Points**: Accessible from **Shared Desk Login (`UI-10`)**, **Event Workspace Shared Desk Settings (`UI-15`)**, and **Tournament Management (`UI-17`–`UI-20`)** via a direct "Test Live Modes in Demo" action.
