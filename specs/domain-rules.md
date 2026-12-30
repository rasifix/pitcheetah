# Domain Model & Business Rules — Pitcheetah

> **Status**: Aligned with [MVP Scope & Release Roadmap](./mvp-scope.md)  
> **Scope**: Core domain entities, SFV youth categories, tournament format & scheduling rules, two-tier *Turnierreglement* with presets, standings/tiebreaker algorithms, and child data retention rules (strictly technology-agnostic). Deferred capabilities are explicitly tagged by target release (`Release 2` / `Release 3+`).

---

## 1. Core Domain Hierarchy

```mermaid
erDiagram
    EVENT ||--o{ EVENT_ORGANIZER : "co-managed by (1..N)"
    EVENT ||--o| SHARED_DESK_LOGIN : "has (0..1)"
    EVENT ||--o| EVENT_REGULATIONS : "defines shared rules"
    EVENT ||--o{ TOURNAMENT : "contains (1..N sequential)"
    EVENT ||--o| EVENT_SURVEY : "post-event trainer survey (0..1, Rel. 2)"
    EVENT ||--o| EVENT_SHIFT_CONFIG : "unlisted signup token & open/closed (Rel. 3+)"
    EVENT ||--o{ SHIFT_TASK : "defines volunteer tasks / Aufgaben (Rel. 3+)"

    TOURNAMENT ||--o| TOURNAMENT_RULES : "defines category rules"
    TOURNAMENT ||--o{ TEAM_REGISTRATION : "receives"
    TOURNAMENT ||--o{ GROUP : "organizes teams into"
    TOURNAMENT ||--o{ MATCH : "schedules"
    TOURNAMENT ||--o{ SHIFT : "optionally linked (e.g. referees, Rel. 3+)"

    TEAM_REGISTRATION ||--o{ PLAYER : "private list when mandatory (within 3-month Event retention)"
    GROUP ||--o{ TEAM_REGISTRATION : "contains"
    EVENT_SURVEY ||--o{ SURVEY_INVITATION : "single-use coach tokens (Rel. 2)"
    EVENT_SURVEY ||--o{ SURVEY_RESPONSE : "decoupled anonymous responses (Rel. 2)"
    SHIFT_TASK ||--o{ SHIFT : "splits into time slots / Schichten (Rel. 3+)"
    SHIFT ||--o{ SHIFT_ASSIGNMENT : "filled by volunteers (Rel. 3+)"
```

### Core Entity Boundaries
- **Event**: Independent top-level entity *(no permanent Club Admin hierarchy)*. Owns Name, Organizing Club Name, **SFV Regional Association (*Regionalverband*)**, Organizer Contact Email, optional **Event Description** *(multi-line public info about venue, surface, catering, parking, or highlights)*, **Tournament Days** *(1..N discrete calendar dates — contiguous weekend days or non-contiguous multi-weekend dates, from which `startDate` and `endDate` are derived as earliest and latest day)*, optional Daily Operating Window *(default `08:00` – `19:00` for day-slot planning)*, Publish State, Co-Organizers, Event-level Regulations, Shared Desk Login, Tournaments, and *(Deferred — Release 3+)* Event-wide Shifts.
- **Tournament**: Belongs to one Event. Runs sequentially *(no overlapping tournaments within the same Event in v1)*. Owns SFV Category, Strength Level, Date & Start Time *(may be left open initially during Event creation and assigned later via the Event Day Planner)*, Capacity, Groups, Numbered Fields, Players on Pitch, Max Squad Size, Entry Fee (informational), Officiating mode (with/without referee), Playing Mode, Play Time & Pause, Tiebreaker Order, Visibility/Privacy Toggles, and Tournament-level Rules. *(The backend model retains a `customName` field populated automatically from SFV Category and Strength Level(s); the UI does not expose or display custom tournament names.)*
- **EventSurvey, SurveyInvitation & SurveyResponse *(Deferred — Release 2)***: `EventSurvey` (0..1 per Event) holds survey configuration (`status`: `DRAFT` | `OPEN` | `CLOSED`, toggleable default questions with `overallSatisfaction` always enabled, 0..3 custom `RATING_1_5` / `TEXT` questions, `sentAt`, `closesAt = sentAt + 14 days`, `closedAt`, `invitedCount`). `SurveyInvitation` holds a single-use `tokenHash`, deduplicated verified assigned coach `recipientEmail`, `eligibleTournamentIds[]`, and `submitted` flag to enforce single-use and compute response rates. `SurveyResponse` is **decoupled by architecture** (stores zero `invitationId`, `registrationId`, `userId`, or `email`), holding only `tournamentIds[]`, ratings, return intent (`YES` | `MAYBE` | `NO`), optional comments, custom answers, and an optional opt-in `followUpContact` (`name`/`email`).
- **EventShiftConfig *(Deferred — Release 3+)***: Event-level shift signup settings (`shiftSignupToken` cryptographic unlisted share token, rotatable by Organizer; `shiftSignupOpen` boolean toggle). Available even while the Event is still `PRIVATE` (draft).
- **ShiftTask (*Aufgabe*, *Deferred — Release 3+*)**: Scoped to the **Event** (no separate *Bereich* CRUD entity). Defines shared role metadata across all its time slots: `title` *(Swiss club role presets: Schiedsrichter, Festwirtschaft / Kiosk, Grill, Aufbau, Abbau, Turnierleitung / Speaker, Parkplatz, Sanität, or custom role)*, optional lightweight grouping `category` *(`Spielbetrieb` | `Festwirtschaft` | `Logistik` | `Sonstiges`)*, `location` & `instructions`, optional `contact` *(*Ressortleiter*: name, optional phone/email)*, `assignmentMode` *(`OPEN_SELF_SIGNUP` | `ORGANIZER_ASSIGNED_ONLY`)*, and optional `defaultArrivalOffsetMinutes`.
- **Shift (*Schicht*, *Deferred — Release 3+*)**: Belongs to one `ShiftTask` under an Event. Holds concrete time & capacity (`date`, `startTime`, `endTime`, `arrivalTime`, `headcountNeeded`), optional `note` *(shift-specific override)*, and an optional reference to a `Tournament` *(e.g., assigning a pool of referees to a specific age-group tournament)*. Organizers can create individual shifts or generate consecutive time-block series under a task.
- **ShiftAssignment *(Deferred — Release 3+)***: Links a volunteer (`volunteerName`, `volunteerEmail`, optional `volunteerPhone`, optional `clubTeamAffiliation`) to a `Shift` with `source` *(`SELF_SIGNUP` | `ORGANIZER_ASSIGNED`)*, lifecycle `status` *(`PENDING_VERIFICATION` | `ASSIGNED` | `CONFIRMED`)*, optional `expiresAt` *(30-minute hold for guest self-signup)*, and a per-Event `personalAccessToken` reused across all shifts for the same email within that Event.

---

## 2. Official SFV Youth Categories & Birth-Year Eligibility

Tournaments use the current official **SFV (Swiss Football Association)** youth categories (per SFV *Ausführungsbestimmungen Kinder- und Jugendfussball 2026/27*). Based on the tournament date's **SFV season** (`July 1 – June 30`, e.g., `2026/27` for tournaments from `2026-07-01` to `2027-06-30`, season start year `S = 2026`), the allowed birth years are calculated automatically and validated on every player list:

- **Regular Birth Years**: Category-specific calendar years (`minBirthYear` .. `maxRegularBirthYear`).
  - Note: **Junioren D7** allows **only the two younger D birth years** (`S - 12 .. S - 11`, i.e., `2014–2015` in 2026/27), whereas **Junioren D9** covers all three D birth years (`2013–2015`).
- **Playing Up Rule (+1 Oldest Lower Birth Year)**: In every category, players from the **oldest birth year of the category directly below** (`maxRegularBirthYear + 1`, e.g., `2016` in D7) are also eligible.
- **Invalid Birth-Year Warning**: Any player older than `minBirthYear` (`OVER_AGE`) or younger than `maxRegularBirthYear + 1` (`UNDER_AGE`), or with an invalid date of birth, triggers a prominent **invalid birth-year warning** on both the Trainer Roster Editor (`UI-07`) and the Organizer's Private Player Lists view (`UI-18`).

| Group | Official SFV Category | Formula (`S` = Season Start Year) | Regular Birth Years (2026/27) | + Allowed Lower Year (2026/27) |
|---|---|---|---|---|
| **Junioren** *(Boys / Mixed)* | `Junioren G` | `S - 6` .. `S - 5` | `2020–2021` | `2022` |
| **Junioren** | `Junioren F` | `S - 8` .. `S - 7` | `2018–2019` | `2020` |
| **Junioren** | `Junioren E` | `S - 10` .. `S - 9` | `2016–2017` | `2018` |
| **Junioren** | `Junioren D7` | `S - 12` .. `S - 11` | `2014–2015` | `2016` |
| **Junioren** | `Junioren D9` | `S - 13` .. `S - 11` | `2013–2015` | `2016` |
| **Junioren** | `Junioren C` | `S - 15` .. `S - 14` | `2011–2012` | `2013` |
| **Junioren** | `Junioren B` | `S - 18` .. `S - 16` | `2008–2010` | `2011` |
| **Junioren** | `Junioren A` | `S - 20` .. `S - 19` | `2006–2007` | `2008` |
| **Juniorinnen** *(Girls — FF)* | `Juniorinnen FF-7` | `S - 6` .. `S - 5` | `2020–2021` | `2022` |
| **Juniorinnen** | `Juniorinnen FF-9` | `S - 8` .. `S - 7` | `2018–2019` | `2020` |
| **Juniorinnen** | `Juniorinnen FF-11` | `S - 10` .. `S - 9` | `2016–2017` | `2018` |
| **Juniorinnen** | `Juniorinnen FF-14` | `S - 13` .. `S - 11` | `2013–2015` | `2016` |
| **Juniorinnen** | `Juniorinnen FF-17` | `S - 17` .. `S - 14` | `2009–2012` | `2013` |
| **Juniorinnen** | `Juniorinnen FF-21` | `S - 20` .. `S - 17` | `2006–2009` | `2010` |

### Official SFV Regional Associations (*Regionalverbände*)

Every Event is assigned to one of the **13 official SFV Regional Associations** so spectators and coaches can filter tournaments by region:

| Code | Official Association Name |
|---|---|
| `ACGF` | *Association Cantonale Genevoise de Football* (Geneva) |
| `ACVF` | *Association Cantonale Vaudoise de Football* (Vaud) |
| `AFF` | *Association Fribourgeoise de Football / Freiburger Fussballverband* (Fribourg) |
| `AFV` | *Aargauischer Fussballverband* (Aargau) |
| `ANF` | *Association Neuchâteloise de Football* (Neuchâtel) |
| `AVF` | *Association Valaisanne de Football / Walliser Fussballverband* (Valais) |
| `FTC` | *Federazione Ticinese di Calcio* (Ticino) |
| `FVBJ` | *Fussballverband Bern/Jura* (Bern / Jura) |
| `FVNWS` | *Fussballverband Nordwestschweiz* (Northwestern Switzerland) |
| `FVRZ` | *Fussballverband Region Zürich* (Zurich Region) |
| `IFV` | *Innerschweizerischer Fussballverband* (Central Switzerland) |
| `OFV` | *Ostschweizer Fussballverband* (Eastern Switzerland incl. Liechtenstein) |
| `SOFV` | *Solothurner Fussballverband* (Solothurn) |

### Swiss Club Directory Metadata

- The supplied `vereine.csv` is the source dataset for Swiss football clubs and their SFV Regional Association. It contains club display name, SFV club number, association name, association code, and club URL. Keep this as application reference metadata; it does not create Club entities or a Club Admin hierarchy.
- Club selection uses the dataset for suggestions while still allowing a manually entered name when no exact dataset club applies (for example, a team or a club not present in the source file).
- The CSV uses `FFV` and `WFV` as source abbreviations for Fribourg and Valais; normalize these to the app's official SFV codes `AFF` and `AVF`. All other CSV association codes map directly to the official codes. Retain the source abbreviation only as provenance metadata, not as the Event's association value.
- Entering or selecting a known club automatically derives the Event's `regionalAssociation` from its normalized association code and makes the Regionalverband field read-only (both during Event creation and in Event settings). Selecting a specific entry from the suggestions also disambiguates duplicate club names by SFV club number. Manual selection of `regionalAssociation` is only enabled when the entered club name does not uniquely match a known directory club (for example, a custom/unknown club name or an ambiguous duplicate name typed without picking a suggestion).
- An account's existing `defaultClubName` plus optional `defaultClubSfvClubNumber` identify its Standard-Verein. The number disambiguates the seven duplicate club names in the source dataset. When the saved club matches a known directory entry, its Regionalverband is inferred for the signed-in user's default tournament-directory filter. Unknown or empty Standard-Verein values do not restrict the directory.
- Club names are normalized for matching by trimming and case-insensitive Unicode comparison. Suggestions preserve the source display name; duplicate names with different SFV club numbers remain distinct choices and show the SFV club number to disambiguate.

---

## 3. Tournament Properties vs. Two-Tier *Turnierreglement*

The generated **Turnierreglement** (publicly viewable and downloadable/printable as PDF) merges **three** sources cleanly so Organizers never duplicate data:

### A. Tournament Properties *(rendered automatically in the "Ablauf / Tournament Overview" table)*
| Property | Description / Example |
|---|---|
| SFV Category | Official SFV category *(e.g., `Junioren D7`, `Junioren E`, `Juniorinnen FF-14`)* |
| Strength Level(s) (*Stärkeklassen*) | Multi-select from `Promotion`, `1. Stärkeklasse`, `2. Stärkeklasse`, `3. Stärkeklasse` *(e.g. `1. & 2. Stärkeklasse`, `2. & 3. Stärkeklasse`)*, or mutually exclusive `offen`. Combined with SFV Category (`Category · Strength Level(s)`), this serves as the tournament's display label across the UI *(no custom tournament name input is exposed in the UI; the backend `customName` field is populated automatically from this label)* |
| Date & Start Time | One of the parent Event's defined **Tournament Days** *(may initially be left open during Event creation and placed via the drag-and-drop Day Planner; total duration & End Time auto-calculated from schedule)* |
| Number of Teams & Groups | e.g., 8 teams in 2 groups of 4 |
| Number of Fields | Numbered sequentially: `Field 1`, `Field 2`, ... *(indoor/outdoor irrelevant)* |
| Players on Pitch / Format | Dropdown choice: `4v4`, `5v5`, `6v6`, `7v7`, `9v9`, `11v11`, or `SFV` *(outdoor tournament per official SFV Ausführungsbestimmungen Kinder- und Jugendfussball 2026/27)* |
| Max Squad Size | e.g., `max. 7 players`, `max. 9 players` |
| Entry Fee *(informational)* | Optional numeric amount in **CHF** *(e.g., `120` → `CHF 120.–`, configured on Event start page and overridable per Tournament)* — no online payment |
| Officiating | With referee vs. without referee |
| Play Time & Pause | e.g., `10 min play + 2 min pause` *(same duration for all matches in v1)* |
| Playing Mode & Tiebreakers | Auto-described from format configuration |

### B. Event-Level Regulations *(flexible ordered list, pre-seeded from externalized Event template)*
Event-level regulations cover venue, participation, house, and organizational rules shared across all Tournaments in the Event *(e.g., locker room rules, food/drinks in the playing area, smoking ban, shin guards, one-team-per-player eligibility, U-player rules, bench coaches, liability & insurance, awards/prize ceremony, unsportsmanlike conduct)*.

- **Pinned Platform Cancellation Schedule**: The standardized trainer self-cancellation schedule (`0%` until registration deadline `registrationClosesAt`, `50%` after deadline up to `14` days before the tournament, `100%` within `13` days before kickoff for `CONFIRMED`/`PAID` teams; `0%` for `PENDING`/`WAITLISTED`; plus an additional CHF 100.– offline fine for no-shows; enforced by `UC-11`) is always displayed as a non-removable section, with an optional Organizer-authored addendum (`cancellationAddendum`).
- **Unified Ordered Rule Entries**: All other Event-level rules are stored as an ordered list of titled entries (`id`, `title`, `explanation`, `enabled`, optional `templateKey`).
- **Pre-Seeded from Externalized Default Template**: On Event creation, the list is automatically seeded from `packages/shared/rule-templates/event/default.json` *(single source of truth for default Event-level entries)* so Organizers start with a complete, well-explained *Turnierreglement*.
- **Full Organizer Customization**: Organizers may edit any entry's title or multi-line explanation, disable/re-enable or delete default entries, reorder entries, and add arbitrary new entries (`+ Regel hinzufügen`). Organizers are responsible for the wording and translations of custom/edited free-text entries.
- **Public Projection**: Only `enabled === true` entries (in Organizer-defined order, stripped of internal template metadata) plus the pinned cancellation schedule and optional addendum appear in the published *Turnierreglement*.

### C. Tournament-Level Football Rules *(Externalized Templates + Hybrid Overrides + Custom Rules)*
To standardize youth tournament football rules while allowing local exceptions and detailed explanations *(such as how goalkeeper distribution / Abstoss or goal scoring zone / Torschuss work)*, Tournament rules are driven by **externalized JSON rule templates** loaded by the backend (default directory in repo + optional runtime directory override `RULE_TEMPLATES_DIR`) so new templates can be added without modifying application code.

#### Built-In Externalized Templates *(initial catalog — extensible via JSON files)*
The built-in JSON files under `packages/shared/rule-templates/tournaments/` are the single source of truth for each template's rule set, options, `defaultForfeitScore`, `categoryDefaults`, and optional `externalReference`:

- **`sfv-indoor-futsal`** — SFV Futsal *(aligned with SFV Ausführungsbestimmungen Swiss Futsal Junioren, without the dedicated Futsal 1-touch back-pass rule)*
- **`indoor-hall`** — Hallenfussball (Indoor) *(traditional non-SFV indoor hall football baseline)*
- **`sfv-outdoor`** — SFV Outdoor *(SFV Ausführungsbestimmungen Kinder- und Jugendfussball 2026/27)*

#### Template Structure, Hybrid Overrides & Provenance
1. **Declarative Template Definition**: Each template JSON defines `id` (free slug), `version`, localized `name` & `description`, optional `externalReference` *(e.g. SFV 2026/27 PDF notice + URL)*, `defaultForfeitScore` *(machine-readable rule enforced by `UC-20`)*, optional SFV `categoryDefaults` *(supporting per-category `optionId`, optional `excluded: true`, and optional localized `summary`/`explanation` — e.g. waiving back-pass, adjusting ball weight/distance, or excluding cards/penalties for `G`/`F`/`FF-7`/`FF-9`)*, and an ordered `rules[]` list where each rule specifies `key`, localized `title`, a mandatory `defaultOptionId`, and a non-empty `options[]` array *(each carrying its own pre-written localized `summary` & `explanation`; no duplicated root-level summary/explanation)*.
2. **Stored per Tournament**: Each Tournament stores:
   - `templateId` & `templateVersion`
   - `forfeitScore: { winner, loser }` *(the sole machine-readable football rule enforced automatically by `UC-20` on no-shows/forfeits; defaulted from the template and overridable)*
   - `overrides[]`: sparse list of per-`ruleKey` modifications — each override can select a predefined `optionId` from the template rule's `options[]`, customize `title` / `summary` / `explanation` with free text, or set `excluded: true` to omit that template rule
   - `customRules[]`: arbitrary Organizer-added Tournament rules (`id`, `title`, optional `summary`, multi-line `explanation`; Organizer is responsible for wording and translations)
3. **Rule Provenance *(Organizer UI only)***:
   - In the **Organizer UI**, every Tournament rule clearly displays its origin:
     - **`TEMPLATE`** *(Aus Vorlage)* — inherited unchanged from the template (or its category default)
     - **`OVERRIDDEN`** *(Angepasst)* — modified via option choice or custom text, with a one-click **"Reset to Template"** action
     - **`EXCLUDED`** *(Deaktiviert)* — turned off from the template, shown dimmed with a one-click **"Restore"** action
     - **`CUSTOM`** *(Eigene Regel)* — added by the Organizer, editable/reorderable/deletable
   - In the **Public *Turnierreglement* & PDF**, template/override provenance is **not** exposed: active resolved template rules (with overrides applied, excluding `excluded: true` rules) and `customRules` are merged into one clean, unified list of rules (`title`, optional `summary`, `explanation`) alongside `forfeitScore` and any `externalReference`. When an Event contains multiple Tournaments, rules shared by all or a strict majority (`> 50%`) of Tournaments are automatically promoted into a single shared section (*Gemeinsame Spielregeln*), leaving only differing minority variants (or non-majority splits) under *Kategorienspezifische Abweichungen*, with SFV category labels collapsed whenever all Tournaments of a category share the same variant.

---

## 4. Tournament Format, Scheduling & Standings Rules

### Scoring, Match Timing & Team Time Guidelines
- **Points**: Fixed at **3 points for Win**, **1 point for Draw**, **0 points for Loss**.
- **Match Duration**: Every match in a Tournament uses the same configured **Play Time** and **Pause between matches**.
- **Team Playing-Time & Presence-Time Guidelines** *(advisory check surfaced in the Organizer's Event Overview `UI-15`, Wizard `UI-14`, and Schedule Builder `UI-19`)*:
  - **Minimum Playing Time per Team**: Every participating team should receive **at least 50 minutes** of total playing time (`minMatchesPerTeam × playTimeMinutes >= 50`).
  - **Maximum Presence Time per Team**: A team's total presence time at the venue *(from first kickoff to final whistle)* should **not exceed 3 hours (`180 minutes`)**.
  - Tournaments violating either guideline are visually highlighted and tagged with explicit warning badges in the Organizer's Event Overview *(non-blocking, so Organizers can still adjust play time, pause, mode, or fields)*.
- **No-Show / Forfeit (`UC-20`)**: Marking a team as No-Show or a match as Forfeited automatically scores the match using the **Default Forfeit Score** defined in the Tournament's *Turnierreglement*.

### Valid Group Counts & Playing Modes
- **Minimum Group Size & Team Bounds**: A Tournament accepts **`2` – `16` teams** (`minTeams = 2`, `maxTeams = 16` in the guided wizard; API permits `2..32`). Every group must contain **at least 3 teams** (`Math.floor(maxTeams / groupCount) >= 3`; `1` group is always available as fallback). Valid group counts from `{1, 2, 3, 4}` are filtered accordingly — e.g.:
  - `2–5` teams → `1` group
  - `6–8` teams → `1, 2` groups
  - `9–11` teams → `1, 2, 3` groups *(4 groups hidden because groups would have `< 3` teams)*
  - `12+` teams → `1, 2, 3, 4` groups

The system enforces only valid combinations for the selected number of groups:

| Groups | Allowed Playing Modes | Post-Group Matchups |
|---|---|---|
| **1 Group** *(single round-robin)* | • Group stage only<br>• Group stage + Direct Placement | Placement: `1st vs 2nd` (Final), `3rd vs 4th`, etc. |
| **2 Groups** *(standard)* | • Group stage only<br>• Group stage + **Direct Placement**<br>• Group stage + **Knockout** *(HF → Final)*<br>• Group stage + **Knockout with Placement Matches** | • **Direct Placement**: `1A vs 1B`, `2A vs 2B`, `3A vs 3B`, `4A vs 4B`, …<br>• **Knockout**: `HF1 (1A–2B)`, `HF2 (1B–2A)` → Final<br>• **Knockout + Placement *(≥ 4 teams/group — 12 KO matches total)***: **Quarterfinals** `VF1 (1A–4B)`, `VF2 (2A–3B)`, `VF3 (3A–2B)`, `VF4 (4A–1B)` → **Consolation Semis (*Verlierer-Halbfinal*)** `Loser VF1 vs Loser VF4`, `Loser VF2 vs Loser VF3` & **Semifinals** `HF1 (Winner VF1 vs Winner VF3)`, `HF2 (Winner VF2 vs Winner VF4)` → **7th/8th** & **5th/6th** in parallel → **3rd Place (`Loser HF1 vs Loser HF2`)** & **Final (`Winner HF1 vs Winner HF2`)** *(for 2 groups of 3: HF + 5th/6th + 3rd + Final)* |
| **3 Groups** *(large venue)* | • Group stage only<br>• Group stage + **Knockout** / **Knockout + Placement** | Top 1 of each group + best 2nd-placed team → Semifinals → (3rd Place `Loser HF1 vs Loser HF2` +) Final |
| **4 Groups** *(large venue)* | • Group stage only<br>• Group stage + **Knockout** *(VF → HF → Final)*<br>• Group stage + **Knockout with Placement Matches** | • **Quarterfinals**: `VF1 (1A–2B)`, `VF2 (1C–2D)`, `VF3 (1B–2A)`, `VF4 (1D–2C)`<br>• **Semifinals**: `HF1 (W VF1–W VF2)`, `HF2 (W VF3–W VF4)`<br>• **Classification Semifinals *(Knockout + Placement)***: `Loser VF1 vs Loser VF4` and `Loser VF2 vs Loser VF3`<br>• **Finals & Placement**: **7th/8th** (`Losers of Classification SFs`), **5th/6th** (`Winners of Classification SFs`), **3rd/4th** (`Loser HF1 vs Loser HF2`), **Final** (`Winner HF1 vs Winner HF2`) |

### Schedule Generation & Preview Rules (`UC-13`, `UC-14`)
- **Unpublished Schedule Editability & Fixed SFV Category**: A Tournament's **SFV Category** stays fixed after creation and cannot be edited. As long as a Tournament's **schedule is not yet published** (`schedulePublished === false`) and no match has started (`!hasStarted`) — including **after the parent Event has been published** (e.g., adapting a 6-team tournament to 5 teams if only 5 teams register) — the Organizer can edit the remaining format parameters *(strength levels, playing mode, number of teams `>= confirmed + paid + no-show`, groups, fields, play time, pause, date, start time, rule template, playing format, squad size, referee, entry fee, player list policy, public scores visibility)* via an explicit save action. When the parent Event is already published, structural changes automatically regenerate the Tournament's draft schedule (preserving confirmed teams in the resized slot list) and refresh the public snapshots so public pages always show a valid schedule. Once `schedulePublished === true` or matches start, structural format changes are locked.
- **Multi-Tournament Event Day Planning**:
  - Event setup is cleanly split into two phases: **(1) Create the Event** *(name, club, venue, discrete Tournament Days — e.g. one or multiple non-contiguous weekends — daily operating window, default entry fee)*, then **(2) Create one or more Tournaments** inside the Event with their **start time initially left open** (unscheduled).
  - Each Tournament's **total duration** is computed directly from its format, match count, play time, pause, and field count, independent of its start time.
  - On the **Event Day Planner** inside the Event Workspace, Tournaments appear as blocks whose **height/length is strictly proportional to their duration** and can be **dragged and dropped** onto the Event's defined **Tournament Days** *(within the configurable daily operating window, e.g. `08:00` – `19:00`)*, moved across days/times, or returned to the unscheduled tray. Organizers can add or remove Tournament Days at any time (provided no Tournament is currently scheduled on a day being removed).
  - The planner immediately flags **overlapping tournaments** and **day-window overflows** *(when tournaments do not fit into the available days)* and allows **inline editing** of any Tournament's parameters *(teams, groups, fields, match duration, pause, playing mode, ...)* so its block resizes proportionally in real time until everything fits cleanly.
- **Live Placeholder Schedule Preview**: Even with **zero registered teams**, the system renders a complete preview schedule using placeholder teams (`Team 1`, `Team 2`, …, `Team N`) so the Organizer can immediately verify match count, field usage, and estimated end time.
- **Saved Pre-Registration Schedule**: UC-13 can save that complete schedule using stable participant-slot IDs before any registrations exist. Later confirmed registrations fill the available slots without changing match IDs or group membership; unfilled slots stay visible publicly as `Team N`.
- Teams are auto-assigned into balanced groups *(max size difference of 1 if team count is not evenly divisible by group count)*.
- Organizer can move teams between groups before kickoff (`UC-14`), regenerating group matchups cleanly.
- Matches are distributed across numbered fields (`Field 1` .. `Field N`) in time slots spaced by `play_time + pause`.
- Disjoint post-group placement matches *(e.g., 7th/8th and 5th/6th place)* are scheduled **in parallel** across available numbered fields.
- **Fairness constraint**: The schedule generator minimizes consecutive (back-to-back) matches for any team across slots.
- **No individual match swapping** and **no matchday mass time-shifting** in v1.

### Standings & Tiebreaker Engine (`UC-17`, `UC-18`, `UC-19`)
1. Group standings are calculated dynamically as a **live table (*Live-Tabelle*)** using the Tournament's **ordered tiebreaker criteria**, incorporating all `FINISHED`, `FORFEITED`, and currently `LIVE` group matches (using each live match's current regular-time score as if it had finished, so every goal immediately updates points, goal difference, and rank):
   - **Total Points** *(always first)*
   - **Goal Difference** *(Goals For − Goals Against)*
   - **Goals Scored** *(Goals For)*
   - **Head-to-Head** *(mini-table among tied teams: points → goal difference → goals scored)*
   - **Goals Conceded (fewest)** *(optional)*
2. **Completion & Seeding Gate**: Live matches update the group table immediately, but **only `FINISHED` and `FORFEITED` matches** count toward group completion (`allMatchesFinished`), unresolved tie flagging (`hasUnresolvedTie`), knockout/placement seeding (`GROUP_RANK`, `BEST_GROUP_RANK`, `MATCH_WINNER`, `MATCH_LOSER`), and overall final rankings (*Schlussrangliste*).
3. **Unbreakable Group Tie (`UC-19`)**: If 2+ teams remain completely equal after all configured criteria once all group matches finish, the system flags an **Unresolved Tie** and blocks automatic knockout seeding for those positions until an **Event Organizer** manually assigns the final rank order.
4. **Knockout / Placement Draws (`UC-18`)**: A knockout or placement match ending tied in regular time cannot be finalized without a decisive **Penalty Shootout score** *(e.g., `1–1 (4–3 pens)`)* where penalty scores are unequal.
5. **Final Overall Standings (*Schlussrangliste*)**:
   - Post-group matches establish the overall final ranking: `FINAL` decides ranks `1` & `2`, `THIRD_PLACE` decides ranks `3` & `4`, and each `PLACEMENT` match (`placementRank`) decides `placementRank` & `placementRank + 1`.
   - Any teams without a lower placement match are ranked below determined placements by group rank → points → goal difference → goals scored once all tournament matches finish.
   - Group stage tables remain visible alongside/below the final overall ranking.

---

## 5. Lifecycle State Machines

> **Complete State Diagrams & Permission Matrices**: See [specs/state-machines.md](./state-machines.md) for detailed Mermaid `stateDiagram-v2` diagrams, transition guards, side effects, and role permission matrices for **Events**, **Tournaments**, and **Team Registrations**.

### Event Visibility & Registration Window Lifecycle
`PRIVATE (Draft)` → `PUBLISHED_PRE_REG` → `PUBLISHED_REG_OPEN` → `PUBLISHED_REG_CLOSED` *(at mandatory `registrationClosesAt`; Organizer may extend `registrationClosesAt` to reopen registration while the Event has not concluded)* → `COMPLETED`; a `PRIVATE` draft Event may be permanently **deleted** by an Organizer, and a published Event may return to `PRIVATE` only while it has zero registrations.

- **Private (`PRIVATE`)**: Every newly created Event starts private and is visible **only** to its Event Organizers. Platform Admin status alone does not grant access to private Event data; a Platform Admin must also hold an Event-scoped Organizer role to view that Event workspace. Direct public links and the public directory never expose private Events. Organizers may permanently delete a `PRIVATE` draft Event (`DELETE /api/organizer/events/{eventId}`).
- **Published — Before Registration Opens** (`PUBLISHED` and `now < registrationOpensAt`): Event, its Tournaments, and its *Turnierreglement* are publicly visible so clubs can plan ahead, while team registration displays `"Registration opens on <date> at <time>"` and stays locked until that moment.
- **Published — Registration Open** (`PUBLISHED` and `now >= registrationOpensAt` and `now < registrationClosesAt`): Team self-registration (`UC-08`) opens automatically (accepting pending registrations up to capacity, then Waitlist).
- **Published — Registration Closed** (`PUBLISHED` and `now >= registrationClosesAt`): The Event and its Tournaments remain publicly visible, but new team registrations are blocked across all Tournaments. Existing registrations are unchanged. `registrationClosesAt` is required at publication and must be later than `registrationOpensAt`; an Organizer may **extend `registrationClosesAt`** to a future timestamp even after the deadline has passed (reopening `PUBLISHED_REG_OPEN`) as long as the Event has not concluded.

### Tournament Public `registrationStatus` Derivation
Every Tournament exposes a derived `registrationStatus` (`OPEN`, `WAITLIST`, `CLOSED`, `LIVE`, `FINISHED`, `CANCELLED`):
- `CANCELLED`: Tournament is cancelled *(Deferred — Release 2)*.
- `FINISHED`: Has matches and all matches are `FINISHED` or `FORFEITED`.
- `LIVE`: At least one match has started (`status !== 'SCHEDULED'`) and not all matches are `FINISHED`/`FORFEITED` *(remains `LIVE` between rounds)*.
- `CLOSED`: Parent Event is unpublished, registration window is closed (`now < registrationOpensAt` or `now >= registrationClosesAt`), `schedulePublished === true`, or `registrationOpen === false`.
- `WAITLIST`: Registration open and `confirmedTeamsCount >= maxTeams`.
- `OPEN`: Registration open and `confirmedTeamsCount < maxTeams`.

### Registration Lifecycle
Core registration states: **`PENDING` (*Ausstehend*) → `CONFIRMED` (*Bestätigt*) → `PAID` (*Bezahlt*)**, plus **`WAITLISTED` (*Warteliste*)** when full and **`CANCELLED` (*Annulliert*)** *(and matchday `NO_SHOW` triggering forfeits)*.

- **Participating teams & Strict Capacity Limit**:
  - Registrations in state **`CONFIRMED`** or **`PAID`** count as participating teams (`confirmedTeamsCount`).
  - **Hard Capacity Invariant**: The number of `CONFIRMED` + `PAID` teams may **never exceed `maxTeams`**. Confirming, promoting, or manually adding a team as `CONFIRMED`/`PAID` is blocked whenever `confirmedTeamsCount >= maxTeams`.
- **Fresh Registration Default Status**:
  - Whenever `confirmedTeamsCount < maxTeams`, **all fresh registrations enter `PENDING` (*Ausstehend*)** so the Organizer can decide which teams to confirm and which to move to the waitlist.
  - Once the tournament is full (`confirmedTeamsCount >= maxTeams`), fresh registrations are **automatically placed on `WAITLISTED` (*Warteliste*)**.
- **Player List Eligibility**: Trainers may submit or edit tournament player lists **only** when their registration is in status **`CONFIRMED`** or **`PAID`** (and before kickoff, when `playerListRequired === true`).
- **Trainer cancellation (UC-11)**. The verified assigned coach can cancel one team before kickoff. Pending and waitlisted places are free to withdraw. Confirmed and paid places require policy acceptance. Until the Event's registration deadline (`registrationClosesAt`, or if `registrationClosesAt` / tournament date is not yet set), cancellation costs `0%`. After `registrationClosesAt`, count calendar dates in `Europe/Zurich` from today to the tournament date: at least `14` days before costs `50%`, and `0–13` days before kickoff costs `100%` of the entry fee. Unexcused no-shows incur an additional offline fine of CHF 100.– (stated in the regulations). Persist `cancellationChargePercent`, `cancellationFeeChf`, and `cancelledAt` on the registration, free the place, and notify the organizers. Any settlement is offline. The regulations display this schedule.
- **Cancelled Registrations Visibility**: `CANCELLED` registrations remain stored and inspectable, but are **excluded by default** from active Trainer and Organizer lists/counts and surfaced via a dedicated **"Annulliert" (Cancelled)** tab.
- **Organizer Transitions**:
  - `PENDING` → `CONFIRMED` *(only while `confirmedTeamsCount < maxTeams`)* | `WAITLISTED` | `CANCELLED`
  - `WAITLISTED` → `CONFIRMED` *(promoted, only while `confirmedTeamsCount < maxTeams`)* | `CANCELLED`
  - `CONFIRMED` → `PAID` | `WAITLISTED` *(before kickoff — frees a confirmed slot)* | `CANCELLED` *(before kickoff)* | `NO_SHOW` *(matchday — team remains in schedule/standings with forfeited matches and is never removed or re-anonymized)*
  - `PAID` → `CONFIRMED` *(undo accidental payment marking)* | `CANCELLED` *(before kickoff; refund tracking `refundRequired` deferred to Release 2)* | `NO_SHOW` *(matchday)* — **`PAID → WAITLISTED` is strictly forbidden** *(money already transferred)*.
- **Event Delete, Unpublish & Cancellation Rules**:
  - A `PRIVATE` draft Event can be permanently deleted by any of its Organizers (`DELETE /api/organizer/events/{eventId}`).
  - `PUBLISHED → PRIVATE` (Unpublish) is **blocked as soon as any team is registered** (`totalRegistrations > 0`).
  - *(Deferred — Release 2)* Formal **Event / Tournament Cancellation (`→ CANCELLED`)** with cascading registration cancellation, refund flags (`refundRequired`), and mass coach emails. During the Pilot MVP, exceptional cancellations are communicated manually by the Organizer.

### Match & Round Progression Lifecycle
- Matches scheduled at the same kickoff slot across numbered fields (`Field 1..N`) form a synchronized **Round**.
- **Match Lifecycle**:
  `SCHEDULED` → `LIVE` → `FINISHED`  
  `SCHEDULED` | `LIVE` → `FORFEITED` *(by Organizer once `schedulePublished === true`; applies Reglement forfeit score)*
- **Round Progression & Score Lock (`UC-17`)**:
  - Scorekeeper starts all matches of the current Round together, updates live goals, finishes each match individually, and then **terminates the Round** to advance to the next Round.
  - **Start Guard**: Neither Scorekeeper nor Event Organizer may modify match scores or statuses before the Tournament has started (`schedulePublished === true` and Round 1 started via Scorekeeper, i.e., `hasStarted === true`). Specifically, Scorekeeper can only edit matches in the active Round that have already been started (`status !== 'SCHEDULED'`) and is locked once the Tournament is `FINISHED`; Event Organizer can modify match results and statuses across any round **only** once the Tournament has started (`LIVE` or `FINISHED`, including afterwards).
  - **Matchday No-Show / Forfeit (`UC-20`)**: Marking a team `NO_SHOW` or forfeiting an individual match requires `schedulePublished === true` (and not `CANCELLED`), and is permitted on matchday even before Round 1 starts.
  - **Score Lock Invariant**: Once the next Round has started, the Scorekeeper **cannot edit results from any previous Round**. *(Only an Event Organizer may perform exceptional post-round or post-tournament corrections.)*

---

## 6. Child Privacy & Data Retention Rules

1. **Per-Tournament Policy (`Mandatory` vs. `None`)**: For each Tournament, the Organizer decides whether a **player list is mandatory** or **not requested**. When not requested, no player list can be submitted or stored. Reject disabling collection while rosters are populated. An Event purge permanently closes roster writes for that Event. Suppress roster data on every read when collection is disabled or purged.
2. **Private by Default**: When collected, player lists *(First Name, Last Name, Date of Birth, Jersey Number)* are **strictly private to Event Organizers** (and the submitting Trainer for their own team only).
3. **Zero Public Exposure**: Player data **never** appears on public Tournament pages (`UC-26`), public directories (`UC-07`), or TV Displays (`UC-27`).
4. **Speaker Visibility**: Whenever a Tournament has player lists (`playerListRequired === true`), the **Speaker** may always view **First Name, Last Name, and Jersey Number** for PA announcements—**never Date of Birth**.
5. **Automatic Event Data Purge**: All data belonging to a completed Event, including its Tournaments, registrations, player lists, schedules, results, public snapshots, *(Release 2)* post-event survey invitations/responses, and *(Release 3+)* volunteer shift tasks/assignments, is **automatically and permanently deleted 3 months after the Event's completion**. Data belonging to an individually cancelled Tournament is deleted 3 months after that Tournament is cancelled, even if its parent Event or other Tournaments remain active. The purge applies to historical Event data even when an Organizer account remains active. Any narrowly scoped legal or evidentiary retention exception must be documented, access-restricted, and reviewed before product release.
6. **Manual Immediate Purge**: Event Organizers also have an explicit action to **permanently delete Event player lists immediately** after the Event concludes *(and analogous manual purge actions for Release 2 survey responses and Release 3+ volunteer shift data)*.
7. **Feedback Survey Privacy *(Deferred — Release 2)***: Post-event Trainer surveys (`UC-30`) never collect player/minor data. `SurveyResponse` records are architecturally decoupled from `SurveyInvitation` tokens so responses remain genuinely anonymous unless the respondent opts in to enter `followUpContact`.
8. **Volunteer Shift Privacy *(Deferred — Release 3+)***: Volunteer personal data (`volunteerName`, `volunteerEmail`, optional `volunteerPhone`, optional `clubTeamAffiliation`) is strictly private to Event Organizers and never exposed on public snapshots, the unlisted signup page (`UI-08`, which shows anonymous remaining slot counts only), or Venue TV views.

### Account Deletion and Role Handover

- A user can request deletion of their account. Successors for every active Event Organizer and Trainer role requiring handover are nominated as part of the request. Every nominated successor must explicitly accept the handover before deletion can proceed.
- Until all required handovers are accepted, the account remains active and usable; neither deactivation nor deletion occurs. Once all handovers are confirmed, account deactivation and deletion are completed together, blocking login, new registrations, and Event organization. If no handover is required, deletion can complete immediately after the user confirms.
- **Exclusions (`CANCELLED`, `FINISHED` & Volunteer Shifts)**:
  - Neither **`CANCELLED`** nor **`FINISHED`** Tournaments create a handover requirement for Organizers or Trainers.
  - **`CANCELLED`** team registrations never create a Trainer handover requirement, even inside an active Tournament.
  - *(Release 3+)* **Volunteer shift assignments** never block account deletion or require handover; assignments remain Event-scoped until removed by an Event Organizer or deleted by the 3-month Event purge.
  - If an Organizer's Event contains only `CANCELLED` and/or `FINISHED` Tournaments, no Organizer handover is required for that Event.
  - If an Event is a `PRIVATE` draft with **0 Tournaments** and the deleting user is its sole Organizer, that empty private draft Event is **automatically deleted** together with the account (no handover required, no orphan Event left behind).
  - Any role still needed by an active (non-cancelled, non-finished) Tournament requires handover (when the user is the sole Organizer of that Event, or holds an active non-cancelled Trainer registration).
- Platform Administrator status is not an Event role and is not transferred with an account. If the requesting user is the last Platform Administrator, another verified user must be appointed before deletion can complete.
- Account deletion removes the user's saved Trainer squads and account profile data (`firstName`, `lastName`, derived `name`, `email`, optional `phone`, and optional `defaultClubName`). Event records are governed by the Event's 3-month retention deadline; deletion of a user's account does not accelerate or extend that deadline. Historical role references (`registeredByName`, `registeredByEmail`, etc.) that are no longer needed for an active Event are removed or de-identified as part of account deletion.
- Only a verified account whose address matches a verified registration coach can inherit authority from that email during account deletion. Apply this to discovery, transfer and cleanup, including pending handovers. Submitter ownership remains ID-based.
- The handover process must not expose player dates of birth to the successor unless the successor has an Event role that permits access and the data remains within its retention period.

## Verification and retention safeguards

Only the most recent unused verification or invitation may grant rights. Superseded, expired, revoked or already claimed links grant nothing. A pending Event contact is private to its organizers. Keep the last verified contact on public snapshots and receipts until verification succeeds, including across repeated edits and rebuilds. Omit a legacy unverified contact when no verified value is available.

After the last Event day (UTC) or completion of all Tournaments, changes to Event days cannot postpone the three-month purge. Retire obsolete deletion handovers, including successor details, when their Event or required role disappears. Preserve unrelated pending assignments. If none remain pending, cancel the stale request so the owner can restart deletion. Cleanup alone never deletes a user.
