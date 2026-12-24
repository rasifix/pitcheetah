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
- **Primary Device**: iPad / Tablet or Laptop
- **Purpose**: Give the Speaker complete **read-only** visibility into the entire tournament—keeping active fields front-and-center while providing instant access to all past matches, all upcoming matches, and live standings.

### Layout & Elements
1. **Compact Desk Top Bar**:
   - **Back button (chevron left)** navigating back to the **Desk Event Hub (`/desk`)**
   - Event Name + active Tournament title & SFV badge *(no tournament dropdown switcher)*
   - **`READ-ONLY · SPEAKER`** stamp + switcher to Scorekeeper (`UI-11`).
2. **Top Priority — Active Fields Grid (One Card per Numbered Field)**:
   - Displays each numbered field (`Field 1`, `Field 2`, ...) as a clean card showing:
     - **Current Match on This Field**: Kickoff time, stage, teams, live status, and score
     - **Next Match on This Field**: Next kickoff time, stage, and upcoming matchup to call teams to the field.
3. **Full Tournament Read-Only Tabs (Below Active Fields)**:
   - **Tab 1 — All Matches** *(with quick filter: `All` | `Past Results` | `Upcoming`)*: Full chronological schedule of all past, live, and upcoming group, placement, and knockout matches.
   - **Tab 2 — Live Standings**: Complete live group tables *(knockout and placement matches appear on Tab 1 — All Matches; shows a clear reminder if the Organizer disabled public scores/standings so the Speaker knows not to announce them)*.
4. **Team Roster Drawer** *(available whenever the active Tournament collects player lists)*:
   - Tapping any team name anywhere on the Speaker console opens a side drawer listing **Jersey Number + First Name + Last Name** for PA announcements.
   - **Privacy Enforcement**: **Date of Birth** and trainer contact info are **never** present in this view or its underlying data. When a tournament requests no player list, team names are non-interactive.
