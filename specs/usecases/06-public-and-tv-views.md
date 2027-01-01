# Area F — Public Live Views & TV Display (`UC-26` – `UC-27`)

> **Release Status**: **MVP** *(aligned with [mvp-scope.md](../mvp-scope.md); live refresh uses **HTTP auto-polling every 10–15 seconds** in MVP, with WebSockets/SSE push updates **Deferred — Release 2**)*

---

## `UC-26`: View Live Public Tournament Page (No Login)

- **Primary Actor**: Spectator / Parent / Player, Team Coach / Trainer
- **Preconditions**: Parent Event is published (`UC-02`). Before a Tournament's schedule is officially published (`UC-15`), public visitors see its generic format/timing summary, *Turnierreglement*, and approved/confirmed participating teams (with no draft groups or unofficial matchups). Once `schedulePublished === true`, official matchups appear; live standings appear once the first match starts (when `showScoresPublicly === true`).
- **Trigger**: Parent, spectator, player, or trainer opens the public link, finds the tournament in the directory (`UC-07`), or scans the venue QR code.
- **Main Success Scenario**:
  1. Visitor opens the public Tournament page with **no account or login required** *(German `DE` in Pilot MVP; `FR` & `EN` language selector **Deferred — Release 2**)*.
  2. Visitor views:
     - **Match schedule** showing kickoff times, numbered fields (`Field 1`, `Field 2`, ...), teams, and match status *(filterable by team so parents quickly see their child's next field and time)*
     - **Live match results** *(including penalty shootout scores for knockout/placement games)* and **live standings / knockout bracket** — **only if** the Organizer has enabled public score/standings visibility (`UC-03`)
     - **Public *Turnierreglement*** (readable on-page and downloadable/printable as PDF, `UC-04`)
- **Extensions / Alternative Flows**:
  - **2a. Scores & standings hidden by Organizer**: System displays the schedule, numbered fields, kickoff times, and regulations normally, while omitting match scores and standings tables.
- **Postconditions**: Spectators and coaches stay informed on matchday without creating accounts or crowding the tournament desk.
- **Privacy Constraints**:
  - Private player lists (names, birthdates, jersey numbers) are **never** shown on public views.

---

## `UC-27`: Display Venue TV View (No Login)

- **Primary Actor**: Spectator / Parent / Player *(opened by Event Organizer on a venue TV or projector)*
- **Preconditions**: Tournament schedule is published (`UC-15`).
- **Trigger**: Organizer opens the Tournament's dedicated TV Display URL on a large venue screen.
- **Main Success Scenario**:
  1. System renders a clean, high-readability, full-screen, auto-updating venue display with **no login required**.
  2. Display shows:
     - **Live matches + upcoming matches** *(clearly highlighting kickoff time, numbered field, and teams)*
     - **Live standings / knockout bracket** *(shown alongside or alternating between matches—automatically omitted if the Organizer disabled public scores/standings)*
     - A scannable **QR code** linking directly to the mobile-friendly public Tournament page (`UC-26`)
  3. Whenever the Scorekeeper or Organizer updates a result (`UC-17`, `UC-18`, `UC-20`), the TV display updates automatically without manual refresh *(via 10–15 s HTTP auto-polling in MVP; real-time WebSocket/SSE push **Deferred — Release 2**)*.
- **Postconditions**: Everyone at the venue sees current field assignments, upcoming matches, and accurate live standings at a glance.
- **Business Rules**:
  - TV branding overlays, sponsor banners, and announcement tickers are **out of scope for v1**.
  - Private player data is **never** displayed on the TV screen.
