# UI Specifications — Public & Venue TV Pages (`UI-01` – `UI-05`)

> **Release Status**: **MVP** *(aligned with [mvp-scope.md](../mvp-scope.md); live refresh uses 10–15 s auto-polling in MVP, with WebSockets/SSE, `FR`/`EN` language switcher, and Cancelled-tournament UI deferred to Release 2)*  
> **Access**: Zero login required across all pages in this section.  
> **Privacy Guarantee**: Private player lists are **never** rendered or transferred on any page in this section.

---

## `UI-01`: Public Tournament Directory

- **Linked Use Cases**: `UC-07`
- **Primary Device**: Mobile & Desktop
- **Purpose**: Allow trainers and spectators to discover upcoming published Events and age-group Tournaments across all clubs.

### Layout & Elements
1. **Top Navigation Bar**:
   - **Desktop (`>= 768px`)**: Full wordmark logo (`Pitcheetah` → `/`), **"Tournaments"** (`/`), **"Trainer"** (`/trainer` — Unified Account Coach Workspace), **"Organizer"** (`/organizer` — always visible), language switcher *(German `DE` in MVP; `DE | FR | EN` switcher **Deferred — Release 2**)*, and on the right either the **Sign In** button or the authenticated user's **name + logout icon button**.
   - **Mobile (`< 768px`)**: Compact single-row sticky header optimized for matchday smartphones — displays only the simplified **emblem-only logo** (no wordmark text) on the left and a **Hamburger Menu** button on the right. Opening the menu reveals all navigation links (`Tournaments`, `Trainer`, `Organizer`) and the **Sign In** or **User Name + Sign Out** action.
   - **Public Footer**: Contains a subtle Matchday Desk entry link (`Turnierleitung →`), a **Privacy Notice** link (`Datenschutzerklärung`), and **Terms** link (`AGB`) visible across public routes. Both legal links open public, readable pages and clearly mark unresolved details with visible `Placeholder` text.
2. **Page Header**: Title and subtitle *(no duplicate "Organize Tournament" CTA button; organizers enter via the always-visible **"Organizer"** link in the header)*.
3. **Search & Filter Bar** *(global — applies across all sections)*:
   - Search by Event name, Tournament name, organizing club, venue/city, or SFV Regional Association
   - Filter by **SFV Regional Association (*Regionalverband*)** via an interactive **Map of Switzerland** displaying the geographic outlines of all **13 official SFV regional associations** (`ACGF`, `ACVF`, `AFF`, `AFV`, `ANF`, `AVF`, `FTC`, `FVBJ`, `FVNWS`, `FVRZ`, `IFV`, `OFV`, `SOFV`): clicking any region toggles it on or off *(multi-select; 0 selected = all associations)*, with hover tooltips showing the full association name & live tournament count, plus removable active-filter chips.
   - **Multi-Select SFV Category Filter** *(Junioren G..A incl. D7/D9, Juniorinnen FF-7..FF-21; allows selecting one or multiple categories simultaneously; category names only—no birth years displayed)*
     - **Logged-In Trainer Default**: Whenever a Trainer is signed into an optional Trainer Account with saved teams, the multi-select category filter **automatically defaults to the SFV categories of the trainer's saved teams**, accompanied by a subtle indicator and one-click **"Show all categories"** reset.
- **Tournament-First Chronological Directory** *(strictly Tournaments from **Published** Events only — Private Events are never listed or accessible; no Organizer email address or regulations footer on directory items)*:
  - **1. Prominent "Live Now" Spotlight** *(shown at the top whenever one or more published Tournaments are currently `LIVE`)*:
    - Highlighted live cards with signal-red accent border and a live `DateColumn` (top `year` header bar above `day` / `month` stacked vertically), Tournament Name, SFV Category badge, `LIVE` badge, Event Name, Venue & Start Time, and primary **"Live Schedule"** CTA (`UI-03`).
  - **2. Upcoming Tournaments** *(non-live, non-finished published Tournaments sorted chronologically ascending by Date and Start Time; **`CANCELLED` tournaments are hidden by default**)*:
    - Includes scoped registration toggles directly in the **Upcoming Tournaments** section header *(applying only to Upcoming Tournaments, never hiding Live Now or Past Tournaments)*:
      - **"Registration open only"** (*Nur Anmeldung offen*) — hides closed, cancelled, or not-yet-open tournaments
      - **"Include waitlist"** (*Warteliste anzeigen*, Yes/No, default **on**) — toggles whether `WAITLIST` tournaments are shown or hidden to focus strictly on open spots
      - **"Show cancelled"** (*Abgesagte anzeigen*, Yes/No, default **off**) ***(Deferred — Release 2, alongside formal Event/Tournament Cancellation)*** — opt-in toggle to reveal `CANCELLED` tournaments *(hidden by default to keep the directory clean)*
    - Each row uses a reusable **`DateColumn`** component on the left *(top Year header strip — dark background with light text on light cards — stacked above Day and uppercase short Month, e.g., `2027` / `08` / `MAI`)*, Tournament Name + SFV Category & Status badges *(plus a clear **"1 Team registered" / "N Teams registered"** indicator badge whenever the signed-in Trainer already has active registration(s) in that Tournament, linking directly to team management)* + Start Time / Event Name / Venue / Format metadata in the center, and a single clear right-aligned action (**Register Team**, **Schedule**, or **View Event**).
  - **3. Past Tournaments** *(completed `FINISHED` Tournaments shown in a separate section below Upcoming Tournaments, sorted reverse-chronologically so the most recently completed tournaments appear first)*:
    - Uses muted `DateColumn` and row styling to clearly distinguish completed tournaments from upcoming ones.
    - Right-aligned CTA links directly to **Standings** *(DE: "Rangliste", FR: "Classement", EN: "Standings"; never "Live Schedule" / "Live Rangliste")* when public scores are enabled, or **Schedule** *(DE: "Spielplan", FR: "Horaire", EN: "Schedule")* when scores/standings are hidden by the organizer (e.g., Kinderfussball G/F).

### Key States
- **Empty State**: *"No upcoming tournaments match your filters"* + button to clear filters.

---

## `UI-02`: Public Event Overview

- **Linked Use Cases**: `UC-07`, `UC-04`, `UC-08`, `UC-24`
- **Primary Device**: Mobile & Desktop
- **Purpose**: Landing hub for a tournament weekend showing all its age-group Tournaments and key actions.

### Layout & Elements
1. **Event Header & Description**: Event Name, Organizing Club, **SFV Regional Association (*Regionalverband*)**, Dates, Venue, Organizer Contact Email — followed by an optional **About this Event** card displaying the Organizer's multi-line Event Description *(venue notes, surface, catering, parking, highlights)* when provided.
2. **Tournament List (by Date & Start Time)** *(only accessible when the Event is **Published**; Private Events return Not Found to non-organizers)*:
   - For each Tournament: **Custom Tournament Name** + **SFV Category badge**, Date & Start Time, Format summary *(e.g., `5 vs. 5 · Max. 9 players · 12 min · CHF 120.–`)*, Registration badge *(Opens `<date> <time>` / Open Spots / Waitlist / Registration Closed)*, and—when signed in as a Trainer who already registered one or more active teams—a clear **"1 Team registered" / "N Teams registered"** badge listing the registered team(s) with a direct management link.
   - Actions per Tournament:
     - **Register Team** → `UI-06` *(enabled once `now >= registrationOpensAt` and registration open or waitlist active; shows locked `"Opens <date> <time>"` state beforehand)*
     - **Live Schedule & Standings** → `UI-03` *(shown once schedule is published)*
3. **Secondary Event Links**:
   - **Tournament Regulations (*Turnierreglement*) & PDF** → `UI-04`
   - **Volunteer / Helper Shifts** → `UI-08` ***(Deferred — Release 3+)*** *(shown only if Event has open self-signup shifts)*

---

## `UI-03`: Public Live Tournament Page *(Mobile-First Core Screen)*

- **Linked Use Cases**: `UC-26`
- **Primary Device**: Smartphone *(pitch-side, sunlit outdoor readability)*
- **Purpose**: Answer *"When and on which field does my team play next, and what are the current standings?"* in under 3 seconds.

### Layout & Elements
1. **Compact Header**:
   - **Event Name** *(smaller subtitle)* + **Custom Tournament Name** *(bold title, e.g., `D7 2. Stärkeklasse`)* + SFV Category badge
   - Language switcher *(German `DE` in MVP; `DE | FR | EN` **Deferred — Release 2**)* + Back to Event (`UI-02`)
2. **Sticky Team Filter Bar**:
   - Dropdown / quick picker: **"All Teams"** or select a specific team *(e.g., `FC Muster a`)*
   - When a team is selected, a compact **Next Match Highlight Card** pins directly below the filter: *"Next Match: 10:24 · Field 2 · vs. SC Beispiel"* (persists across reload in browser session).
3. **Primary View Switcher (2 focused tabs)**:
   - **Default tab behavior**:
     - While upcoming or live: defaults to **Tab 1 — Matches / Schedule**.
     - Once a tournament is **completed** *(all matches finished)* and public scores are enabled: opens directly on **Tab 2 — Standings**.
   - **Tab 1 — Matches / Schedule**:
     - Chronological list grouped by stage (*Group Stage*, *Semifinals*, *Placement Games*, *Final*)
     - Each match row clearly shows: **Kickoff Time**, **Field badge** (`Field 1`, `Field 2`), **Home vs. Away Team**, **Status badge** (`LIVE` pulsing indicator, `FORFEIT`, or upcoming), and **Score** *(including penalty shootout e.g. `1–1 (4–3 p.)`)*
     - Live matches highlighted clearly; auto-updates without manual refresh *(via **10–15 s HTTP auto-polling** in MVP; WebSocket/SSE real-time push **Deferred — Release 2**)*.
   - **Tab 2 — Standings**:
     - **Final Overall Standings (*Schlussrangliste*)** shown prominently at the top once final/placement matches are decided (1., 2., 3., …).
     - **Group Stage Tables** *(Pos, Team, P, W, D, L, GF:GA, GD, Pts)* remain clearly visible underneath, sorted dynamically by Tournament tiebreakers *(knockout and placement matches live on Tab 1 — Matches / Schedule — without duplication)*.
     - *(If Organizer disabled public scores/standings: **Tab 2 is completely hidden**, and match scores are omitted from Tab 1—only kickoff times, numbered fields, and matchups are displayed.)*
4. **Subtle Footer / Secondary Link**:
   - Quiet secondary link: **View *Turnierreglement* / Download PDF** → `UI-04` *(deliberately not competing with Matches & Standings)*.

### Key States
- **Schedule Not Yet Published**: Friendly message showing Tournament date/start time + link to register (`UI-06`) if open.
- **Unresolved Tie Notice**: Small note on table when group finishes in an unbreakable tie awaiting Organizer decision.

---

## `UI-04`: Public *Turnierreglement* & PDF View

- **Linked Use Cases**: `UC-04`, `UC-26`
- **Primary Device**: Mobile & Desktop
- **Purpose**: Display the auto-generated, structured Tournament Regulations cleanly and offer one-click PDF download/print.

### Layout & Elements
1. **Header**: Event Name, Organizing Club, Dates + prominent **"Download PDF / Print"** button.
2. **Section 1 — Tournament Overview (*Ablauf Turnier*)**: Auto-generated summary table per Tournament *(Custom Name, SFV Category, Date & Start Time, Play Time & Pause, Number of Fields, Players on Pitch, Max Squad Size, Officiating, Entry Fee info)*.
3. **Section 2 — Event Participation & House Rules**: Generated from Event-level regulations.
4. **Section 3 — Category Football Rules & Sanctions**: Generated from Tournament-level rules *(offside, back-pass, sidelines, goalkeeper release, sliding tackles, penalty shootouts, default forfeit score, cards/time penalties, tiebreakers)* + custom Organizer notes.

---

## `UI-05`: Venue TV Display View

- **Linked Use Cases**: `UC-27`
- **Primary Device**: 16:9 TV / Large Monitor / Projector *(1080p / 4K)*
- **Access**: Fixed organizer-facing URL *(e.g. `/tournaments/:tournamentId/tv`, zero login required; **not** shown as a button on public spectator pages)*
- **Purpose**: Zero-touch, distance-readable live board showing current & upcoming matches, live standings between/alongside matches, and a QR code.

### Layout & Elements
1. **Minimal Top Strip**:
   - **Event Name** · **Custom Tournament Name** *(SFV Category)*
   - Current local clock (`HH:MM`)
   - **No branding overlays, no sponsor banners, no announcement tickers** *(out of scope for v1)*.
2. **Main Full-Screen Viewport** *(high contrast, oversized typography, zero scrollbars)*:
   - **Primary Focus — Live & Upcoming Matches**:
     - Large cards for **Currently Live Matches** *(huge `FIELD 1` / `FIELD 2` badges, team names, live score if public scores enabled)*
     - Clean list of **Next Upcoming Matches** *(kickoff time, field badge, teams)* so teams move to the right field on time.
   - **Live Standings / Bracket Rotation**:
     - Shown cleanly alongside (on widescreen when 1–2 small groups fit comfortably) **or** automatically alternating on a timed interval *(e.g., every 12–15 seconds)* between **Live/Upcoming Matches** and **Live Group Standings / Knockout Bracket** *(with subtle slide indicator dots)*.
     - If Organizer disabled public scores/standings: displays **Live & Upcoming Matches only** (no scores, no standings slides).
3. **Corner QR Code Block** *(always visible in bottom-right or top-right corner)*:
   - Crisp scannable **QR Code** linking directly to `UI-03` with short caption *"Live Schedule on Your Phone"*.
4. **Auto-Refresh / Live Sync**:
   - Automatically reflects score/status updates via **10–15 s HTTP auto-polling** in MVP *(real-time WebSocket/SSE push **Deferred — Release 2**)*.
   - Gracefully handles temporary venue Wi-Fi drops with silent automatic reconnect on next poll (never shows an ugly crash screen on the venue TV).
