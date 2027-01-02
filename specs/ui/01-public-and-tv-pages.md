# UI Specifications — Public & Venue TV Pages (`UI-01` – `UI-05`)

> **Release Status**: **MVP** *(aligned with [mvp-scope.md](../mvp-scope.md); live refresh uses 10–15 s auto-polling in MVP; German `DE` only in MVP; WebSockets/SSE and additional languages deferred to Release 2)*  
> **Access**: Zero login required across all pages in this section.  
> **Privacy Guarantee**: Private player lists are **never** rendered or transferred on any page in this section.

---

## `UI-01`: Public Tournament Directory

- **Linked Use Cases**: `UC-07`
- **Primary Device**: Mobile & Desktop
- **Purpose**: Allow trainers and spectators to discover upcoming published Events and age-group Tournaments across all clubs.

### Layout & Elements
1. **Top Navigation Bar**:
   - **Desktop (`>= 768px`)**: Full wordmark logo (`Pitcheetah` → `/`), **"Tournaments"** (`/`), **"Trainer"** (`/trainer` — Unified Account Coach Workspace), **"Organizer"** (`/organizer` — always visible), **"Platform Admin"** (`/platform-admin` — visible only for signed-in `PLATFORM_ADMIN` users), and on the right either the **Sign In** button or the authenticated user's **name *(linking to Profile & Account Settings `/profile`)* + logout icon button**. *(German `DE` only in MVP; no language switcher in the MVP header — additional languages deferred to Release 2+.)*
   - **Mobile (`< 768px`)**: Compact single-row sticky header optimized for matchday smartphones — displays only the simplified **emblem-only logo** (no wordmark text) on the left and a **Hamburger Menu** button on the right. Opening the menu reveals all navigation links (`Tournaments`, `Trainer`, `Organizer`, plus `Platform Admin` if applicable) and the **Sign In** or **User Name (`/profile`) + Sign Out** action.
   - **Public Footer**: Contains a subtle Matchday Desk entry link (`Turnierleitung →`), a **Privacy Notice** link (`Datenschutzerklärung`), and **Terms** link (`AGB`) visible across public routes. Both legal links open public, readable pages and clearly mark unresolved details with visible `Placeholder` text.
2. **Page Header**: Title and subtitle on a light green banner spanning the full viewport width, with a dense, low contrast dotted pitch-energy motif on the right. Vary the dot columns' heights *(each dot is 2 × 2 px; decorative only and hidden from assistive technology)*. Keep the text aligned to the page content container and omit the black bottom rule. No duplicate "Organize Tournament" CTA button; organizers enter via the always-visible **"Organizer"** link in the header.
3. **Search & Filter Bar** *(global — applies across all sections)*:
   - Keep the search field visible at all times for Event name, SFV category, strength level, organizing club, venue/city, or SFV Regional Association.
   - Place a prominent **Filter** button with a Font Awesome sliders icon and a count of active selections beside search. It reveals a filter panel containing:
     - **SFV Regional Association (*Regionalverband*)** via an interactive **Map of Switzerland** displaying the geographic outlines of all **13 official SFV regional associations** (`ACGF`, `ACVF`, `AFF`, `AFV`, `ANF`, `AVF`, `FTC`, `FVBJ`, `FVNWS`, `FVRZ`, `IFV`, `OFV`, `SOFV`): clicking any region toggles it on or off *(multi-select; 0 selected = all associations)*, with hover tooltips showing the full association name & live tournament count.
     - **Multi-Select SFV Category Filter** *(Junioren G..A incl. D7/D9, Juniorinnen FF-7..FF-21; allows selecting one or multiple categories simultaneously; category names only—no birth years displayed)*.
     - **Multi-Select Strength Level Filter** *(Promotion, Levels 1–3, Open; selecting multiple values shows tournaments matching any selected strength level across Live, Upcoming, and Past; no selection shows all strength levels)*.
     - **Registration open only** and **Include waitlist** toggles *(apply only to upcoming tournaments; live and past sections remain visible)*.
   - When the panel is collapsed, keep removable chips for active selections visible below the search row. The active count includes selected associations, categories, strength levels, and enabled registration constraints.
     - **Logged-In Trainer Default**: Whenever a Trainer is signed into an authenticated Trainer Account with saved teams, the multi-select category filter **automatically defaults to the SFV categories of the trainer's saved teams**, accompanied by a subtle indicator and one-click **"Show all categories"** reset.
     - **Logged-In Standard-Verein Default**: When the signed-in account's Standard-Verein matches a known Swiss club, the association filter automatically selects that club's SFV Regionalverband, with a subtle indicator and one-click **"Show all associations"** reset. If the Standard-Verein is empty or is not in the club directory, association filtering starts with all associations. Category and association defaults can both apply; manually changing either filter updates that filter independently.
- **Tournament-First Chronological Directory** *(strictly Tournaments from **Published** Events only — Private Events are never listed or accessible; no Organizer email address or regulations footer on directory items)*:
  - **1. Prominent "Live Now" Spotlight** *(shown at the top whenever one or more published Tournaments are currently `LIVE`)*:
    - Highlighted live cards with signal-red accent border and a live `DateColumn` showing Day / Month without a year, SFV Category & Strength Level(s), `LIVE` badge, Event Name, Venue & Start Time, and primary **"Live Schedule"** CTA (`UI-03`).
  - **2. Upcoming Tournaments** *(non-live, non-finished published Tournaments no more than nine months in the future, sorted chronologically ascending by Date and Start Time; **`CANCELLED` tournaments are hidden by default**)*:
    - The global registration toggles apply only to this section and never hide Live Now or Past Tournaments. A **"Show cancelled" (*Abgesagte anzeigen*)** toggle in the Filter panel (default **off**) reveals cancelled published Tournaments with a clear `Abgesagt` badge and optional reason.
    - Group matching tournaments by **Event and calendar day** into a chronological list of full-width event-day cards. Apply all filters before grouping; show only matching tournament rows and omit event-day cards with no matches. Each card shows one reusable **`DateColumn`** with Day / Month and no year, the Event Name and Organizing Club, and one Font Awesome location-pin icon before the Venue. Inside, show compact rows for matching Tournaments identified by a link on the short SFV Category (without the Junioren/Juniorinnen prefix) to the Tournament detail page. Show any assigned Strength Level and Playing Format as supporting details. Omit the custom Tournament Name in these public rows. Put Start Time first with a Font Awesome clock icon. For a logged-in Trainer, reserve a fixed inline slot next to the Category: show a compact, accessibly labelled checkmark there when at least one non-cancelled registration exists, linked to that registration. Keep the slot empty otherwise so tournament metadata stays aligned. Also show availability and a clear **Schedule / Standings** action to the Tournament detail page. Registration starts from the detail page and is offered there only when registration is open or the tournament is accepting waitlist entries. On wide screens, arrange rows in two columns inside each event-day card; use one column on smaller screens. Keep availability and its action visually grouped; show open places as a green dot and count, and **Waitlist** when full.
  - **3. Past Tournaments** *(completed `FINISHED` Tournaments from the previous three calendar months, shown in a separate section below Upcoming Tournaments and sorted reverse-chronologically so the most recently completed tournaments appear first)*:
    - Uses muted `DateColumn` showing Day / Month without a year and row styling to clearly distinguish completed tournaments from upcoming ones.
    - Right-aligned CTA links directly to **Standings** *(DE: "Rangliste"; never "Live Schedule" / "Live Rangliste")* when public scores are enabled, or **Schedule** *(DE: "Spielplan")* when scores/standings are hidden by the organizer (e.g., Kinderfussball G/F).

### Key States
- **Empty State**: *"No upcoming tournaments match your filters"* + button to clear filters.

---

## `UI-02`: Public Event Overview

- **Linked Use Cases**: `UC-07`, `UC-04`, `UC-08`
- **Primary Device**: Mobile & Desktop
- **Purpose**: Landing hub for a tournament weekend showing all its age-group Tournaments and key actions.

### Layout & Elements
1. **Event Header & Description**: Event Name, Organizing Club, **SFV Regional Association (*Regionalverband*)**, Dates, Venue, Organizer Contact Email — followed by an optional **About this Event** card displaying the Organizer's multi-line Event Description *(venue notes, surface, catering, parking, highlights)* when provided. When the Event is **`CANCELLED`**, display a prominent **`Abgesagt` (`CANCELLED`)** alert banner with the optional cancellation reason above the tournament list and disable all registration actions.
2. **Tournament List (by Date & Start Time)** *(only accessible when the Event is **Published**; Private Events return Not Found to non-organizers)*:
   - For each Tournament: **SFV Category & Strength Level(s)**, Date & Start Time, Format summary *(e.g., `5 vs. 5 · Max. 9 players · 12 min · CHF 120.–`)*, Registration badge *(Opens `<date> <time>` / Open Spots / Waitlist / Registration Closed / Cancelled)*, optional Tournament cancellation reason when individually cancelled, and—when signed in as a Trainer who already registered one or more active teams—a clear **"1 Team registered" / "N Teams registered"** badge listing the registered team(s) with a direct management link.
   - Actions per Tournament:
     - **Register Team** → `UI-06` *(enabled once `now >= registrationOpensAt`, `now < registrationClosesAt`, and Tournament registration is open or waitlist active; shows the opening time beforehand and a closed state at/after the Event deadline)*
     - **Schedule, Rules & Standings** → `UI-03` *(available immediately for every Tournament in a published Event, displaying placeholder matches until all `maxTeams` places are assigned)*
3. **Secondary Event Links**:
   - **Tournament Regulations (*Turnierreglement*) & PDF** → `UI-04`
   - *(Note: Volunteer shift self-signup `UI-08` in Release 3+ is intentionally **not** linked on `UI-02`; Organizers share its unlisted link privately with host-club members.)*

---

## `UI-03`: Public Tournament Detail & Live Page *(Mobile-First Core Screen)*

- **Linked Use Cases**: `UC-26`
- **Primary Device**: Smartphone *(pitch-side, sunlit outdoor readability)*
- **Access**: Available for every Tournament in a published Event. Event publication is blocked until the Event contains at least one Tournament and every Tournament has generated matches. Registration can remain open while those matches are visible.
- **Purpose**: Show a Tournament's *Turnierreglement*, format, registration action, published match schedule, and standings.

### Live Demo Visitor Preview
- The live demo includes a **Visitor view** alongside Resultatdienst, Speaker, and Hallen-TV. It renders the public match schedule and standings using the demo's shared local state.
- Match status and scores update across demo tabs as the scorekeeper edits them. When public scores are disabled, the visitor view follows the same public privacy behavior and omits scores and standings.
- The preview uses fictional sample data or the locally cloned tournament, makes no backend requests or writes, and does not expose player rosters.

### Layout & Elements
1. **Tournament Header**:
   - Breadcrumb trail linking both to the public directory (**All Tournaments** / *Alle Turniere* → `UI-01`) and the parent Event (**Event Name** → `UI-02`) *(German `DE` only in MVP; additional languages **Deferred — Release 2+**)*.
   - Prominent SFV Category & Strength Level(s) title, Organizing Club & Venue subtitle, and metadata badges for Playing Format, Tournament Date / Start Time, and Venue. Custom tournament names are never shown in the UI.
   - Compact **Register** (*Anmelden*, or *Für Warteliste anmelden* when waitlisted) banner button (`sm` primary button matching other banner actions) linking to `UI-06` while the Event deadline has not passed and Tournament registration is open or on the waitlist; at/after the Event deadline, show that registration is closed even if the Tournament toggle remains open.
2. **Primary View Switcher (single flat tab bar — no nested tabs)**:
   - Up to three top-level tabs: **Overview / Schedule** (*Übersicht* before `schedulePublished`, *Spielplan* once `schedulePublished === true`, selected by default), **Standings** (*Ranglisten*, shown ONLY when `schedulePublished === true`, public scores are enabled, AND at least one match has started), and **Tournament Regulations** (*Turnierreglement*).
   - **Pre-schedule Overview (`schedulePublished === false`)** shows the generic tournament format & timing summary (groups, playing mode, match/pause duration, fields, estimated time window, minimum playing time per team) and the list of **approved/confirmed teams** (`CONFIRMED`/`PAID` with real Team & Club names + open places remaining) without leaking draft group assignments or unofficial matchups.
   - **Schedule (`schedulePublished === true`)** shows official published matches.
   - **Standings** shows group and final standings once the first match has started and public scores are enabled. Schedule and standings never appear together; selecting one replaces the other.
   - Hide the **Standings** tab when the Organizer disabled public scores or before the first match starts. When public scores are disabled on a live/finished tournament, show a short notice that standings are hidden.
   - Do not show a separate group membership listing above the schedule or standings.
   - **Tournament Regulations (*Turnierreglement*)** shows the selected Tournament's category rules and Organizer custom notes using the same public rules projection as `UI-04`.
   - Keep the Event-wide house rules accessible through the `UI-04` regulations link.
3. **Sticky Team Filter Bar**:
   - Dropdown / quick picker: **"All Teams"** or select a specific team *(e.g., `FC Muster a`)*
   - When a team is selected, a compact **Next Match Highlight Card** pins directly below the filter: *"Next Match: 10:24 · Field 2 · vs. SC Beispiel"* (persists across reload in browser session).
   - Show the team filter on the Schedule and Standings tabs only when the schedule contains matches; omit it on the Regulations tab and when there is no planned schedule.
4. **Schedule view (`schedulePublished === true`)**:
   - Chronological list grouped by stage (*Group Stage*, *Semifinals*, *Placement Games*, *Final*)
   - Each match row clearly shows: **Kickoff Time**, **Field badge** (`Field 1`, `Field 2`), **Home vs. Away Team**, **Status badge** (`LIVE` pulsing indicator, `FORFEIT`, or upcoming), and **Score** *(including penalty shootout e.g. `1–1 (4–3 p.)`)*.
   - Official published matchups display real Team and Club names (with `Team N` only if an organizer intentionally published with an unfilled slot). `PENDING`, `WAITLISTED`, and `CANCELLED` registrations remain private.
   - Live matches highlighted clearly; auto-updates without manual refresh *(via **10–15 s HTTP auto-polling** in MVP; WebSocket/SSE real-time push **Deferred — Release 2**)*.
   - Do not repeat group membership here; match rows remain grouped by stage.
   - On phone widths, use two compact rows: the top row keeps the small stage label on the left and right-aligns the small field badge and live indicator when applicable; the second row aligns kickoff time, two-team matchup, and score. Match team names are plain text without a surrounding box and stay on one line with clean truncation.
5. **Standings view**:
   - Show group and final standings only in this view when public scores are enabled. On phone widths, each standings row stays on one line and shows rank, team name, goals for and against as a score pair (e.g. `5:2`), goal difference, points, and games played. Keep mobile column headings minimal and fit the table without horizontal scrolling; other group statistics may be omitted on phone widths.
6. **Tournament Regulations (*Turnierreglement*)**:
   - Render the Tournament rules and custom notes.
7. **Subtle Footer / Secondary Link**:
   - Quiet secondary link: **View *Turnierreglement* / Download PDF** → `UI-04` *(deliberately not competing with Matches & Standings)*.

### Key States
- **Cancelled Tournament / Event**: Displays a prominent **`Abgesagt` (`CANCELLED`)** banner with the optional cancellation reason, disables the **Register** button, and presents schedule/regulations read-only (hiding live-match highlights).
- **Unresolved Tie Notice**: Small note on table when group finishes in an unbreakable tie awaiting Organizer decision.

---

## `UI-04`: Public *Turnierreglement* & PDF View

- **Linked Use Cases**: `UC-04`, `UC-26`
- **Primary Device**: Mobile & Desktop (A4 Print / PDF optimized)
- **Purpose**: Display the auto-generated, structured Tournament Regulations cleanly without cross-category duplication and offer one-click PDF download/print.

### Layout & Elements
1. **Header**: Event Name, Organizing Club, Dates + prominent **"Download PDF / Print"** button *(in `@media print`, back-navigation links, banner fill, decorative dots, and action buttons are hidden to produce a crisp ink-friendly document header)*.
2. **Section 1 — Tournament Overview (*Ablauf Turnier*)**: Auto-generated summary table per Tournament *(SFV Category & Strength Level(s) + allowed birth years, Date & Start Time, Play Time & Pause, Number of Fields, Players on Pitch, Max Squad Size, Officiating, Entry Fee info)*.
3. **Section 2 — Event Participation, Cancellation Fees & House Rules (*Allgemeine Turnierweisungen*)**: Renders the pinned standardized trainer self-cancellation fee schedule (`0%` until registration deadline `registrationClosesAt`, `50%` after deadline until `14` days before the tournament, `100%` thereafter, plus CHF 100.– additional no-show fine, plus optional Organizer addendum) alongside all enabled Event-level rules in Organizer-defined order *(title + multi-line explanation)*.
4. **Section 3 — Football Rules & Sanctions (*Spielregeln*)**: Automatically deduplicates resolved active rules across the Event's Tournaments *(without exposing template/override provenance badges publicly)*:
   - **Single-Tournament Event**: Renders one clean rule table with any external SFV reference banner, active rules, and forfeit score.
   - **Multi-Tournament Event**:
     - **Shared Rules (*Gemeinsame Spielregeln*)**: Every rule entry, forfeit score, and external reference shared by **all** or a **strict majority (`> 50%`)** of the Event's Tournaments is printed **once** in a single shared table *(if a majority rule does not apply to certain categories, those categories are marked concisely as not applicable; omitted only if no rules reach a majority)*.
     - **Category-Specific Differences (*Kategorienspezifische Abweichungen*)**: Lists **only** the differing minority variants (not repeating the majority categories already covered above), plus any rules without a majority (e.g. an even split or minority-only custom rules). Category labels are automatically collapsed: whenever all Tournaments of an SFV category share the same rule variant, only the SFV category name *(e.g. `Junioren G`)* is shown instead of listing every strength level individually *(omitted entirely when all Tournaments share identical rules)*.
5. **Print Layout (`@media print`)**: Uses compact A4 page margins, scaled print typography, light hairline dividers instead of heavy card fills, `break-after: avoid` on section headers, and `break-inside: avoid` on individual rule rows so multi-category regulations print cleanly across minimal pages.

---

## `UI-05`: Venue TV Display View

- **Linked Use Cases**: `UC-27`
- **Primary Device**: 16:9 TV / Large Monitor / Projector *(1080p / 4K)*
- **Access**: Fixed organizer-facing URL *(e.g. `/tournaments/:tournamentId/tv`, zero login required; **not** shown as a button on public spectator pages)*
- **Purpose**: Zero-touch, distance-readable live board showing current & upcoming matches, live standings between/alongside matches, and a QR code.

### Layout & Elements
1. **Minimal Top Strip**:
   - **Event Name** above **SFV Category & Strength Level(s)**
   - Current local clock (`HH:MM`)
   - **No branding overlays, no sponsor banners, no announcement tickers** *(out of scope for v1)*.
2. **Main Full-Screen Viewport** *(high contrast, oversized typography, zero scrollbars)*:
   - **Primary Focus — Live & Upcoming Matches**:
     - Large cards for **Currently Live Matches** *(huge `FIELD 1` / `FIELD 2` badges, single-line team names that adapt font size and card density to field count without wrapping, live score if public scores enabled)*
     - Clean list of **Next Match per Field** *(kickoff time, field badge, single-line teams, stage)* showing **only the single next scheduled match for each numbered field** (omitting matches from further rounds down the schedule).
   - **Live Standings / Bracket Rotation**:
     - Shown cleanly alongside (on widescreen when 1–2 small groups fit comfortably) **or** automatically alternating on a timed interval *(e.g., every 12–15 seconds)* between **Live/Upcoming Matches** and **Live Group Standings / Knockout Bracket** *(with subtle slide indicator dots; single-line team names and adaptive grid density for 1–4 groups)*.
     - If Organizer disabled public scores/standings: displays **Live & Upcoming Matches only** (no scores, no standings slides).
3. **Corner QR Code Block** *(always visible in bottom-right or top-right corner)*:
   - Crisp scannable **QR Code** linking directly to `UI-03` with short caption *"Live Schedule on Your Phone"*.
4. **Auto-Refresh / Live Sync**:
   - Automatically reflects score/status updates via **10–15 s HTTP auto-polling** in MVP *(real-time WebSocket/SSE push **Deferred — Release 2**)*.
   - **Cancelled State**: If the Tournament or parent Event is `CANCELLED`, displays a full-screen distance-readable **`TURNIER ABGESAGT`** notice with the optional cancellation reason and keeps the QR code visible.
