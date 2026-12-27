# Area D — Matchday Operations (`UC-16` – `UC-21`)

> **Release Status**: **MVP** *(aligned with [mvp-scope.md](../mvp-scope.md))*

---

## `UC-16`: Sign In to Shared Tournament Desk

- **Primary Actor**: Scorekeeper / Tournament Desk, Speaker / Announcer
- **Preconditions**: Organizer has generated the Event-scoped shared desk login (`UC-06`).
- **Trigger**: Matchday operator opens the app on the organizer-provided tournament desk / speaker laptop.
- **Main Success Scenario**:
  1. Operator signs in using the Event's shared desk credentials (not tied to a personal user account).
  2. Operator selects either:
     - **Scorekeeper View** (`UC-17`, `UC-18`) — write access to match scores and statuses
     - **Speaker View** (`UC-21`) — read-only live announcement console
- **Postconditions**: Operator has scoped matchday access to the Event without accessing Organizer settings or private player birthdates.
- **Business Rules**:
  - One person can easily operate both views (e.g., when the Speaker is also the Scorekeeper), while a dedicated Speaker using the Speaker View cannot accidentally modify match scores.

---

## `UC-17`: Enter & Update Live Match Results (Round-by-Round)

- **Primary Actor**: Scorekeeper / Tournament Desk, Event Organizer
- **Preconditions**: Tournament schedule is published (`UC-15`); operator is signed into the Shared Desk (`UC-16`) or an Organizer account (`UC-01`).
- **Trigger**: A tournament round is ready to start, goals are scored, matches finish, or a round concludes.
- **Main Success Scenario**:
  1. Scorekeeper sees **only the current Round** with each numbered field (`Field 1`, `Field 2`, ...) rendered as its own focused card.
  2. Scorekeeper clicks **Start All Matches** to kick off all matches in the current Round simultaneously (`SCHEDULED` → `LIVE`).
  3. During play, Scorekeeper increases or decreases goals for either team on each field card; live scores immediately sync to Public Views (`UC-26`), Speaker Console (`UC-21`), and Venue TV Display (`UC-27`).
  4. As each match ends, Scorekeeper terminates (finishes) that individual match (`LIVE` → `FINISHED`; if a knockout/placement match is tied, `UC-18` applies).
  5. Once all matches in the current Round are finished, Scorekeeper **terminates the Round**, advancing the desk view to the **next Round** and immediately recalculating live standings and any newly unlocked knockout/placement pairings.
- **Extensions / Alternative Flows**:
  - **2a. Unstarted match / round**: Neither the Scorekeeper nor an Event Organizer may modify match scores or statuses before the Tournament has started (Scorekeeper must first start the active Round; Organizer result overrides unlock once the Tournament has started and remain available afterwards when `FINISHED`).
  - **4a. Edit within current round**: Scorekeeper may adjust a match score within the current Round **before** the next Round has started.
  - **5a. Previous round locked**: Once the next Round has started, **Scorekeeper cannot edit results from previous Rounds** *(preventing accidental corruption of completed rounds; exceptional corrections during or after the Tournament require an Event Organizer)*.
- **Postconditions**: Live results and standings stay accurate, fast, and protected against accidental edits to earlier rounds.
- **Business Rules**:
  - Mass time-shifting of remaining matches for delays is **out of scope for v1**.

---

## `UC-18`: Record Knockout / Placement Penalty Shootout Result

- **Primary Actor**: Scorekeeper / Tournament Desk, Event Organizer
- **Preconditions**: A knockout or placement match ends in a draw at the end of regular time.
- **Trigger**: Teams complete a penalty shootout to decide the match.
- **Main Success Scenario**:
  1. Operator enters the regular-time draw score *(e.g., `1–1`)* and enables/enters the **penalty shootout score** *(e.g., `4–3`)*.
  2. System displays the full outcome *(e.g., `1–1 (4–3 pens)`)* and advances the winning team to the next knockout round or final placement position.
- **Extensions / Alternative Flows**:
  - **1a. Penalty shootout score is also tied**: System rejects saving a tied penalty score for a knockout/placement match and prompts the operator to enter a decisive result.
- **Postconditions**: Decisive winner is recorded and bracket / final placements update immediately.

---

## `UC-19`: Manually Resolve Unbreakable Group Tie

- **Primary Actor**: Event Organizer
- **Preconditions**: All matches in a group are finished, and two or more teams remain 100% tied after applying every configured tiebreaker rule (`UC-03`).
- **Trigger**: System detects an unbreakable tie blocking final group rankings or knockout/placement pairing.
- **Main Success Scenario**:
  1. System flags the unresolved tie prominently in the Organizer view and pauses automatic knockout seeding for the affected positions.
  2. Teams settle the tie on-site *(e.g., via shootout or coin toss per regulations)*.
  3. Organizer manually sets the final ranking order among the tied teams.
  4. System updates the group table and immediately populates the dependent knockout or placement matches.
- **Postconditions**: Group standings are finalized and knockout/placement bracket proceeds cleanly.

---

## `UC-20`: Mark Team No-Show / Forfeit

- **Primary Actor**: Event Organizer
- **Preconditions**: Tournament schedule is published (`schedulePublished === true`, not `CANCELLED`) and *Turnierreglement* defines the default forfeit score (`UC-04`). Permitted on matchday even before Round 1 starts.
- **Trigger**: A confirmed team fails to appear on matchday (or forfeits a match).
- **Main Success Scenario**:
  1. Organizer marks a team as **No-Show** (forfeiting its matches) or marks an individual match as a **Forfeit** against a specific team.
  2. System automatically applies the **forfeit score configured in the Tournament's *Turnierreglement*** *(e.g., `3–0` / `0–3`)* and marks the match(es) clearly as forfeited.
  3. System immediately recalculates group standings and bracket progression.
- **Postconditions**: Standings remain consistent and faithful to the published *Turnierreglement*.

---

## `UC-21`: Operate Speaker / Announcer Console (Read-Only)

- **Primary Actor**: Speaker / Announcer
- **Preconditions**: Operator is signed into the Shared Tournament Desk (`UC-16`) in **Speaker View**.
- **Trigger**: Speaker monitors the entire tournament (on a laptop or iPad) to announce current matches, call upcoming teams to fields, read out past results and live standings, and optionally announce player names over the PA system.
- **Main Success Scenario**:
  1. System displays a **strictly read-only**, auto-updating console optimized for tablets and laptops combining:
     - **Round Status & Quick-Access Bar**: Current round number, kickoff time, match status summary, and one-tap shortcuts to Active Fields, Next Games Announcement, Current Table, and Full Schedule.
     - **Current Fields Overview**: One focused card per numbered field (`Field 1`, `Field 2`, ...) showing who is currently playing on that field, stage/group, kickoff time, status, and live score.
     - **Next Games Announcement Strip**: A unified cue block listing the upcoming matchup across all numbered fields together so the Speaker can call the next teams to every field in one glance.
     - **Live Standings (Default) & Full Match Overview**: Immediately visible live group tables and final rankings, paired with one-tap read-only access to **all past match results**, current matches, and **all upcoming group, placement, and knockout matches** *(with a clear warning if public scores/standings are hidden by the Organizer)*.
  2. Whenever the Tournament collects player lists (`playerListRequired === true`), the Speaker can tap any team name across active fields, upcoming announcements, live standings, or the full schedule to inspect **player names and jersey numbers** for announcements.
- **Postconditions**: Speaker has complete read-only situational awareness of the entire tournament without any risk of altering scores.
- **Privacy Constraints**:
  - Speaker **never** sees player dates of birth or private contact details.
