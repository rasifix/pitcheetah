# Area C — Groups & Match Schedule (`UC-13` – `UC-15`)

> **Release Status**: **MVP** *(aligned with [mvp-scope.md](../mvp-scope.md); automatic schedule-published broadcast email to all teams is **Deferred — Release 2**)*

---

## `UC-13`: Preview & Auto-Generate Groups and Match Schedule

- **Primary Actor**: Event Organizer
- **Preconditions**: Tournament is configured (`UC-03`). Works **both** before registrations arrive (placeholder preview with `Team 1` .. `Team N`) and once confirmed teams are ready (`UC-09`, `UC-10`).
- **Trigger**: Organizer views the schedule preview while configuring an unpublished tournament, or triggers final group assignment and match schedule generation.
- **Main Success Scenario**:
  1. **Placeholder Preview (0+ teams)**: Before all teams are confirmed, the system renders the full schedule live using confirmed teams + placeholders (`Team 1`, `Team 2`, …, `Team N`), allowing the Organizer to tweak playing mode, team count, groups, fields, and match duration while unpublished.
  2. **Final Generation**: Once confirmed teams are ready, the system distributes them across the configured groups and generates the full match schedule across numbered fields (`Field 1` .. `Field N`) using start time, play time, pause duration, and playing mode *(including Knockout with Placement Matches: `Loser HF1 vs Loser HF2` for 3rd place, and in 4-group Quarterfinals `Loser VF1 vs Loser VF4` & `Loser VF2 vs Loser VF3` → 5th/6th & 7th/8th place)*.
  3. Organizer reviews the generated groups, match count, estimated end time, and schedule.
- **Extensions / Alternative Flows**:
  - **1a. Fewer confirmed teams than target capacity**: Organizer adjusts team count/groups or confirms generation with the current number of confirmed teams.
- **Postconditions**: Draft group assignments and match schedule exist and are ready for review (`UC-14`) or publication (`UC-15`).

---

## `UC-14`: Assign & Move Teams Between Groups (Drag & Drop)

- **Primary Actor**: Event Organizer
- **Preconditions**: At least one confirmed/paid team exists (`UC-09`, `UC-10`) and the tournament has not yet started.
- **Trigger**: Organizer wants to manually assign confirmed teams to groups or adjust auto-generated group composition *(e.g., to keep two teams from the same club in separate groups or balance team strengths)*.
- **Main Success Scenario**:
  1. Organizer views all configured groups (`Group A`, `Group B`, …) alongside any unassigned confirmed teams.
  2. Organizer **drags and drops** teams directly on the Group Assignment Board:
     - Drop an unassigned team onto a group column to assign it.
     - Drag a team **up or down within its own group** to reorder teams.
     - Drop a team **directly onto another team in a different group** (or an unassigned team onto a seated team) to **swap** their group slots in one move.
     - Drop a team onto another group's open area to move it, or onto the unassign drop bar to remove it from its group.
  3. System updates group assignments immediately, highlights same-club clashes per group, and regenerates the affected group-stage matchups cleanly once groups are populated while preserving schedule timing and field structure.
- **Postconditions**: Updated groups and group matchups are reflected in the schedule.
- **Business Rules**:
  - Manually swapping or reordering individual matches within a schedule is **out of scope for v1**.

---

## `UC-15`: Publish Schedule & Share QR Code / Links

- **Primary Actor**: Event Organizer
- **Preconditions**: Schedule is generated and verified (`UC-13`, `UC-14`).
- **Trigger**: Organizer publishes the schedule for coaches, parents, spectators, and matchday operations.
- **Main Success Scenario**:
  1. Organizer publishes the Tournament schedule.
  2. System activates public access and provides the Organizer with:
     - **Public Tournament URL** (`UC-26`)
     - Printable/downloadable **QR Code** linking directly to the public live view
     - **Venue TV Display URL** (`UC-27`)
- **Postconditions**: Parents, coaches, and spectators can access live schedules, fields, and standings without an account.
- **Release Note**: Automatic broadcast emails to all confirmed team coaches upon schedule publication are **Deferred — Release 2**; in the Pilot MVP, the Organizer shares the Public Tournament URL / QR Code directly.
