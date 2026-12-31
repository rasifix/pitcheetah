# Area E — Event-Wide Shift Planning & Volunteers (`UC-22` – `UC-25`)

> **Release Status**: **Deferred — Release 3+** *(Out of scope for Pilot MVP — see [mvp-scope.md](../mvp-scope.md))*  
> **Scope Note**: Shift planning is managed at the **Event level** across the entire tournament weekend using a **2-level hierarchy (`ShiftTask` / *Aufgabe* → `Shift` / *Schicht*)**, separate from individual age-group tournaments (with an optional tournament link on individual shifts, e.g., for Referee pools). No separate *Bereich* CRUD hierarchy is required; an optional lightweight `category` tag provides visual grouping.

---

## `UC-22`: Create & Manage Event-Wide Shift Plan

- **Primary Actor**: Event Organizer *(equal permissions for all Event Organizers; no separate Ressortleiter app role)*
- **Preconditions**: Event exists (`UC-02`). Shift planning and sharing are permitted even while the Event is still **`PRIVATE` (draft)**.
- **Trigger**: Organizer builds or updates the volunteer and support staff schedule for the Event weekend (`UI-16`).
- **Main Success Scenario**:
  1. Organizer creates one or more **Shift Tasks (*Aufgaben*)** under the Event, specifying shared details once:
     - **Role / Title**: chosen from Swiss club presets (*Schiedsrichter*, *Festwirtschaft / Kiosk*, *Grill*, *Aufbau*, *Abbau*, *Turnierleitung / Speaker*, *Parkplatz*, *Sanität*) or a free-text custom role
     - **Optional Grouping Category**: lightweight tag (`Spielbetrieb` | `Festwirtschaft` | `Logistik` | `Sonstiges`) for filtering and visual grouping
     - **Location & Instructions** *(optional notes shared across all shifts of this task)*
     - **Optional Shift Contact (*Ressortleiter*)**: Name + optional Phone and/or Email *(displayed on `UI-09` for shifts of this task)*
     - **Assignment Mode**:
       - `OPEN_SELF_SIGNUP` — visible via the Event's unlisted parent self-signup link (`UI-08`)
       - `ORGANIZER_ASSIGNED_ONLY` — hidden from `UI-08` *(e.g., active adult club players or referees)*
     - **Default Arrival Offset** *(optional, e.g., 15 minutes before shift start)*
  2. Under each `ShiftTask`, Organizer creates one or more **Shifts (*Schichten*)** — individually, via a **"Create time-block series"** helper *(e.g., `08:00–17:00` in `3h` blocks → generates 3 consecutive shifts)*, or via a **"Create shifts for Tournaments"** helper *(generates one tournament-linked shift per selected scheduled Tournament using its exact Date, Start Time, calculated End Time, Arrival Time offset, and optional post-tournament buffer — ideal for Referees and Speakers covering a 2–3 h Tournament)* — specifying:
     - **Date**, **Start Time**, **End Time**, and **Arrival Time** *(when the volunteer must be on-site)*
     - **Headcount needed** *(number of volunteer slots)*
     - **Optional Tournament Link** *(e.g., linking a Referee shift to `Junioren D7`)*
     - **Optional Shift-Specific Note** *(e.g., "inkl. Kassenabrechnung" on the closing shift)*
  3. System saves the shift plan and displays coverage status *(confirmed, assigned/awaiting acknowledgement, pending verification holds, and open slots across the weekend)*.
  4. Organizer toggles **Shift Signup Open/Closed**, copies the Event's **unlisted self-signup link** *(backed by a rotatable cryptographic `shiftSignupToken`; never shown on public `UI-02`)*, and shares it via club channels (WhatsApp, club email, etc.).
  5. Organizer can export the shift plan as a **printable PDF** *(for wall/matchday binder)* or **CSV** *(for club Helferpflicht tracking)*.
- **Extensions / Alternative Flows**:
  - **2a. Editing shift time/arrival/location or deleting a shift with volunteers**: System prompts **"Notify affected volunteers by email"** *(checked by default)* and emails updated details or cancellation notice if confirmed.
  - **4a. Rotating the unlisted signup link**: Organizer rotates `shiftSignupToken` at any time (invalidating the previous link if shared outside the club) without affecting existing assignments or personal `UI-09` links.
  - **5a. Manual immediate volunteer data purge**: Organizer may permanently purge all Event volunteer assignment data early *(otherwise automatically purged +3 months after Event completion alongside all Event data)*.
- **Postconditions**: Event-wide shift plan is ready for direct assignments (`UC-23`) and unlisted parent self-signups (`UC-24`).

---

## `UC-23`: Directly Assign Volunteer / Referee to Shift

- **Primary Actor**: Event Organizer
- **Secondary Actors**: Volunteer / Support Staff (email recipient)
- **Preconditions**: `ShiftTask` and `Shift` exist in the Event shift plan (`UC-22`), with open capacity.
- **Trigger**: Organizer assigns a specific person *(e.g., an active adult team player or a referee)* to a shift in `UI-16`.
- **Main Success Scenario**:
  1. Organizer selects a shift and enters the volunteer's **Full Name**, **Email**, optional **Phone Number**, and optional **Child's / Club Team Affiliation**.
  2. System immediately locks the slot in status **`ASSIGNED`** *(never expires)* without requiring the volunteer to have a Pitcheetah account, and generates (or reuses for that email/Event) a **private random personal link** (`personalAccessToken`).
  3. System sends an action-triggered email containing the shift details (task, date, arrival time, start/end time, location/instructions, optional Shift Contact), an **`.ics` calendar attachment**, and their private personal link (`UI-09`) where they can click to acknowledge (`ASSIGNED → CONFIRMED`).
- **Postconditions**: Volunteer slot is permanently held (`ASSIGNED`) until acknowledged (`CONFIRMED`) or removed by an Organizer (`UC-25`).
- **Business Rules**:
  - Multiple referees can be assigned as a pool to a tournament-linked shift; referees self-organize individual pitch assignments among themselves.
  - If the volunteer already has a verified Pitcheetah account with the same email, the shift also appears in their Pitcheetah account.

---

## `UC-24`: Parent / Volunteer Self-Signup for Open Shift

- **Primary Actor**: Volunteer / Support Staff
- **Preconditions**: Event has `shiftSignupOpen = true` and at least one `OPEN_SELF_SIGNUP` task with shifts that have remaining open slots (`UC-22`).
- **Trigger**: A parent or club supporter opens the Organizer's **unlisted shift signup link** (`UI-08`).
- **Main Success Scenario**:
  1. Volunteer views open shift tasks grouped by **Task (*Aufgabe*)** *(with optional Date / Category filter)* showing role instructions, location, time slots, arrival times, and **anonymous remaining spot counts only** *(e.g., `2 of 4 spots left` — never other volunteers' names)*, with **no account required**.
  2. Volunteer selects **one or more** open shifts and submits **Full Name**, **Email**, optional **Phone Number**, and optional **Child's / Club Team Affiliation**.
  3. **If zero-account guest**:
     - System reserves the selected slot(s) in status **`PENDING_VERIFICATION`** for **30 minutes** (`expiresAt`) and sends a Brevo email verification link.
     - When the volunteer clicks the verification link within 30 minutes, the assignment(s) transition to **`CONFIRMED`**, a per-Event **private random personal link** (`UI-09`) is issued/reused, and the volunteer receives confirmation with an **`.ics` calendar attachment** and `UI-09` link.
  4. **If already signed in with a verified Pitcheetah account**:
     - System locks the selected slot(s) directly as **`CONFIRMED`**, emails confirmation with `.ics` + `UI-09` link, and displays the shift(s) inside their Pitcheetah account.
- **Extensions / Alternative Flows**:
  - **2a. Time overlap for the same email**: System detects overlapping shift times for the submitted email (either within the current selection or against existing assignments in the Event) and displays an explicit **overlap warning**, while still allowing override *(e.g., a family registering two people under one email)*.
  - **3a. Shift just filled by someone else**: System informs the volunteer that the slot is no longer available and refreshes remaining open counts.
  - **3b. Guest verification link expires (> 30 min)**: System expires the `PENDING_VERIFICATION` hold, frees the slot automatically, and informs the volunteer if they open the expired link later.
- **Postconditions**: Volunteer is confirmed for the shift(s) with a verified email address and zero account requirement.
- **Business Rules**:
  - **Self-cancellation / withdrawal is strictly disallowed**; `UI-08` prominently states before submission that changes require contacting the Organizer (or Shift Contact).

---

## `UC-25`: View Personal Shift Details & Organizer Reassignment

- **Primary Actor**: Volunteer / Support Staff, Event Organizer
- **Preconditions**: Volunteer has at least one `ASSIGNED` or `CONFIRMED` shift (`UC-23`, `UC-24`).
- **Trigger**: Volunteer opens their private personal link (`UI-09`) or signed-in Pitcheetah account view, or Organizer updates shift assignments (`UI-16`).
- **Main Success Scenario**:
  1. **Volunteer view (`UI-09`, strictly read-only)**: Volunteer opens their private random link *(no login required)* — or views their shifts while signed into a matching verified Pitcheetah account — and sees all assigned shifts for the Event chronologically, including:
     - **Task (*Aufgabe*)** & Category
     - **Date**, emphasized **Arrival Time**, and **Start–End Time**
     - **Location & Instructions** *(plus any shift-specific note)*
     - **Shift Contact (*Ressortleiter*)** if configured, falling back to Event Organizer contact email
     - **Linked Tournament Info** *(if linked, e.g., for Referees, with link to `UI-03`)*
     - **One-click "Confirm shift" action** when status is `ASSIGNED` *(marks `CONFIRMED`)*
     - **`.ics` Calendar Download** button
     - Clear informational notice to contact the Organizer / Shift Contact if unable to attend *(no self-cancel button and no replacement-request form)*.
  2. **Organizer management (`UI-16`)**: When contacted by a volunteer (or reorganizing coverage), an Event Organizer removes the volunteer from the shift (freeing the slot) or assigns another person. On removal, the Organizer is prompted **"Notify removed volunteer by email"** *(checked by default)*.
- **Postconditions**: Volunteers always have accurate arrival, contact, and calendar details; Organizers retain full control over shift coverage.
- **Data Lifecycle & Governance**:
  - Volunteer shift assignments do **not** block **Account Deletion (`UC-33`)**; existing shift records stay Event-scoped until removed by an Organizer or purged.
  - All volunteer shift data is automatically deleted **+3 months after Event completion** (or earlier via the Organizer's manual purge action).
