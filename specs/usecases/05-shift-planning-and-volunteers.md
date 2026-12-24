# Area E — Event-Wide Shift Planning & Volunteers (`UC-22` – `UC-25`)

> **Release Status**: **Deferred — Release 3+** *(Out of scope for Pilot MVP — see [mvp-scope.md](../mvp-scope.md))*  
> **Scope Note**: Shift planning is managed at the **Event level** across the entire tournament weekend, separate from individual age-group tournaments (with an optional tournament link for roles such as Referees).

---

## `UC-22`: Create & Manage Event-Wide Shift Plan

- **Primary Actor**: Event Organizer
- **Preconditions**: Event exists (`UC-02`).
- **Trigger**: Organizer builds the volunteer and support staff schedule for the Event weekend.
- **Main Success Scenario**:
  1. Organizer creates one or more **Shifts** under the Event, specifying for each shift:
     - **Role / Category** *(e.g., Referee, Speaker, Setup, Teardown, Kiosk, or custom role)*
     - **Date**, **Start Time**, and **End Time**
     - **Arrival Time** *(when the volunteer must be on-site)*
     - **Location / Instructions** *(optional notes)*
     - **Headcount needed** *(number of volunteer slots)*
     - **Assignment Mode**:
       - *Open for parent / volunteer self-signup*
       - *Organizer-assigned only* *(e.g., for active adult team players or referees)*
     - **Optional Tournament Link** *(e.g., linking a Referee shift to a specific age-group Tournament)*
  2. System saves the shift plan and displays coverage status *(filled vs. open slots across the weekend)*.
  3. Organizer shares the Event's open-shift signup link with parents/club members for any self-signup shifts.
- **Postconditions**: Event-wide shift plan is live and ready for direct assignments (`UC-23`) and parent self-signups (`UC-24`).

---

## `UC-23`: Directly Assign Volunteer / Referee to Shift

- **Primary Actor**: Event Organizer
- **Secondary Actors**: Volunteer / Support Staff (email recipient)
- **Preconditions**: Shift exists in the Event shift plan (`UC-22`).
- **Trigger**: Organizer assigns a specific person *(e.g., an active adult team player or a referee)* to a shift.
- **Main Success Scenario**:
  1. Organizer selects a shift and enters the volunteer's **Name** and **Email**.
  2. System assigns the volunteer to the shift (without requiring them to have an account) and generates a **private random personal link**.
  3. System sends an action-triggered email containing the shift details (role, date, arrival time, start/end time, location/instructions) and their private personal link.
- **Postconditions**: Volunteer slot is filled and the volunteer has direct access to their shift details (`UC-25`).
- **Business Rules**:
  - Multiple referees can be assigned as a pool to a tournament shift; referees self-organize individual pitch assignments among themselves.

---

## `UC-24`: Parent / Volunteer Self-Signup for Open Shift

- **Primary Actor**: Volunteer / Support Staff
- **Preconditions**: Event has shifts marked *Open for parent self-signup* with remaining open slots (`UC-22`).
- **Trigger**: A parent or club supporter opens the Event's shift signup link to claim an open shift.
- **Main Success Scenario**:
  1. Volunteer views available open shifts across the Event (role, date, start/end time, arrival time, location, remaining spots) with **no account required**.
  2. Volunteer selects an open shift and submits their **Name** and **Email**.
  3. System reserves the slot, decrements remaining capacity, and generates (or reuses for that email/Event) a **private random personal link**.
  4. System sends an action-triggered confirmation email with the shift details and private personal link, and confirms on-screen that changes/cancellations require contacting the Organizer.
- **Extensions / Alternative Flows**:
  - **3a. Shift just filled by someone else**: System informs the volunteer that the shift is full and refreshes available open shifts.
- **Postconditions**: Volunteer is registered for the shift without creating an account.
- **Business Rules**:
  - **Self-cancellation / withdrawal is not allowed**; volunteers must contact the Organizer to be removed or reassigned.

---

## `UC-25`: View Personal Shift Details & Organizer Reassignment

- **Primary Actor**: Volunteer / Support Staff, Event Organizer
- **Preconditions**: Volunteer is assigned to at least one shift (`UC-23`, `UC-24`).
- **Trigger**: Volunteer opens their private personal link, or Organizer updates shift assignments.
- **Main Success Scenario**:
  1. **Volunteer view**: Volunteer opens their private random link (no login required) and sees all shifts they are assigned to for the Event, including:
     - Role / Category
     - Date, **Arrival Time**, Start Time, and End Time
     - Location / Instructions
     - Linked Tournament info *(e.g., for Referees)*
     - Clear instruction to contact the Organizer if they cannot attend (no self-cancel button).
  2. **Organizer management**: When contacted by a volunteer (or reorganizing coverage), an Event Organizer removes the volunteer from the shift (freeing the slot) or reassigns another person.
- **Postconditions**: Volunteers always have accurate arrival and shift info; Organizers retain full control over shift coverage.
