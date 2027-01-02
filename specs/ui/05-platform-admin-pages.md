# UI Specifications — Platform Administration & Account Governance Pages (`UI-21` – `UI-24`)

> **Release Status**: Pilot Access Slice (`UI-21`, `UI-22`) and Account Deletion (`UI-24`) are in MVP scope. Event moderation and organizer support (`UI-23`) remain Release 2.  
> **Access Model**: `UI-21` – `UI-23` require an authenticated Platform Administrator (who may separately have Event-scoped Organizer and Trainer roles). `UI-24` is accessible to any authenticated account owner from Profile / Account Settings.

---

## `UI-21`: Platform Admin — Pilot Access & Accounts

- **Linked Use Cases**: `UC-32`
- **Primary Device**: Desktop / Laptop
- **Purpose**: Issue pilot access invitations and inspect existing users and their roles without exposing private player data.

### Layout & Elements
1. **Page Header**: Uses the shared full-width light green start-page banner (`design-system.md`, matching `UI-01`) aligned to the page content container.
2. **Admin Navigation**: Standard accessible route tabs with **Users** first at `/platform-admin` and **Pilot Invitations** second at `/platform-admin/pilot-invitations`.
3. **Pilot Invitations Tab**:
   - Create an invitation for one email address. The UI states that it grants permission to create Events after acceptance and does not grant access to existing Events or Platform Admin status.
   - List invitations with email, status (`Pending`, `Accepted`, `Expired`, `Revoked`), created date, expiry, and inviter.
   - Revoke a pending invite with confirmation; expired/revoked/accepted invites cannot be reused.
4. **Users Tab**:
   - Search by name or email, filter by default club name or SFV club number, and use server-side pagination. Sort accounts by name in ascending order.
   - Use a compact data table with name/email, a summary of organized tournaments and registered teams, default club, and icon status columns for pilot/event-creation access, Platform Admin status, and email verification.
   - Put row actions in a dropdown menu with **Appoint Platform Admin** and **Invite to Pilot**. The open menu overlays table rows without clipping. Appointment requires confirmation; pilot invitations use the existing invitation flow.
   - Keep the adjacent detail pane closed initially. A double-right-chevron row control opens it, highlights that row, and narrows the table to the account column plus chevron while the wider pane expands to the right. Resize the grid and pane together so the expanding pane pushes the grid smaller and the widening grid pushes the pane out. Stagger the other columns from right to left. Right-align the chevron in a fixed-width account cell so its position stays constant while the other columns collapse. Keep the account row height consistent in both states. The control closes the pane when activated again; a close button in the pane's top-right does the same. Animate the layout and pane with CSS transitions and respect reduced-motion preferences.
   - The detail pane shows the account summary and Event-scoped roles. Do not show player data.
   - Show default club name and SFV club number when present.

### Key States
- Empty invitation and user lists, invitation send failure, invalid email, duplicate pending invite, and revoke confirmation are all explicit.
- Long-running invite sends retain the submitted email and show a localized failure/retry state.

---

## `UI-22`: Platform Admin — User & Event Role Detail

- **Linked Use Cases**: `UC-32`
- **Primary Device**: Desktop / Laptop
- **Purpose**: Review one account's global and Event-scoped access and manage its Platform Admin role.

### Layout & Elements
1. **Account Summary**: Render in the Users tab's adjacent detail pane. Show name, email, email-verification state, default club when present, and account creation date. Show only fields needed for access support; do not show phone unless later justified.
2. **Role Assignments**:
   - Global roles: Platform Admin and pilot permission to create Events.
   - Event-scoped roles: list each Event with `Organizer` and/or `Trainer` badges.
   - Trainer is derived from being the registration submitter or assigned team coach for a registration in that Event. The UI may show which relationship applies, but not player names or birthdates.
3. **Platform Admin Action**: Appoint Platform Admin status with confirmation. The role is shown as an additional global role and leaves Event-scoped roles intact.
4. **Privacy Boundary**: Platform Admin status alone does not grant access to Event workspaces, private registrations, or player lists. A user sees those only through their Event-scoped role.

---

## `UI-23`: Platform Admin — Moderation & Organizer Support *(Release 2)*

- **Linked Use Cases**: `UC-28`, `UC-29`
- **Primary Device**: Desktop / Laptop
- **Purpose**: Execute moderation actions on abusive Events/accounts and help locked-out Organizers recover access.

### Layout & Elements
1. **Event Moderation Detail**:
   - Read-only Event metadata summary *(no unnecessary exposure of private minors' player lists)*.
   - Moderation Actions *(all require confirmation dialog + optional internal audit reason)*:
     - **Unpublish Event** *(removes from public directory `UI-01`)*
     - **Suspend Event** *(disables public/registration access)*
     - **Delete Event** *(permanent destructive action with typed confirmation)*
2. **Organizer Account Support Detail**:
   - Account status, email verification state, list of owned/co-managed Events.
   - Actions:
     - **Send Password Reset Email** (`UC-29`)
     - **Reactivate / Unlock Account** (`UC-29`)
     - **Suspend / Deactivate Account** (`UC-28`, with confirmation).

---

## `UI-24`: Account Deletion & Role Handover (`UC-33`)

- **Primary Device**: Desktop / Mobile
- **Access**: Authenticated account owner, via Profile / Account Settings (`/profile` → `/account/deletion`); nominated successors accept via `/account-deletion-handovers` (requires signed-in, email-verified account matching the nominated email).
- **Purpose**: Let a user request account deletion while preserving responsibility for active Event roles through explicit successor acceptance.

### Profile & Account Settings (`/profile`)
- Use the shared full-width light green start-page banner for the page title, aligned to the profile content container.
- Display the account profile details (`First Name`, `Last Name`, `Email`, `Phone`, `Default Club`) read-only by default with an explicit **`Edit` (*Bearbeiten*)** button to enter edit mode (dirty-gated **`Save` (*Speichern*)** and **`Cancel` (*Abbrechen*)**, returning to read-only with a success notification on save), alongside the account deletion action below the banner.

### Layout & Elements
1. **Deletion Impact Summary**:
   - Explain that the account stays active until every required successor has accepted.
   - List each **Organizer** role scope *(where the user is the sole remaining Organizer on an Event that has at least one non-cancelled, non-finished Tournament)* and **Trainer** role scope *(non-cancelled registrations on non-cancelled, non-finished Tournaments)* that requires handover, showing Event name and role.
   - Exclude **`CANCELLED` and `FINISHED` Tournaments** and **`CANCELLED` registrations** from blocking deletion; explain that they do not require handover.
   - Note when an empty sole-organizer `PRIVATE` draft Event (0 Tournaments) will be automatically deleted together with the account (no handover required).
2. **Successor Selection**:
   - For each required role scope, enter the email of an existing, email-verified Pitcheetah user.
   - Show the nominated successor and acceptance state. Allow replacing a pending successor.
   - Require every role scope to have a nominated successor before submitting the request.
3. **Pending Handover State**:
   - Clearly state the account remains active and usable until all successors accept.
   - Show accepted and pending handovers. Allow the account owner to cancel the pending deletion request.
4. **Completion**:
   - After the final acceptance (or immediately when no handovers are required), delete the requesting account, its saved Trainer squads, profile data, and any empty sole-organizer `PRIVATE` draft Events (0 Tournaments). Sessions belonging to the deleted account become unusable; the accepting successor stays signed in.
   - If no handovers are required, show a final confirmation before immediate account deletion.
   - If the user is the last Platform Admin, block completion and explain that another Platform Admin must first be appointed.

### Privacy & Security States
- The deletion impact view is private to the signed-in account owner and exposes only their own Event/role scopes.
- A successor can accept only while signed in with an email-verified account matching the nominated email.
- `CANCELLED` and `FINISHED` Tournaments, `CANCELLED` registrations, and empty sole-organizer `PRIVATE` draft Events do not block account deletion or require handover.
