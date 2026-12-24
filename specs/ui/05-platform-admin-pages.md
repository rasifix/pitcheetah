# UI Specifications — Platform Administration Pages (`UI-21` – `UI-23`)

> **Release Status**: Pilot Access Slice (`UI-21`, `UI-22`) is in scope. Event moderation and organizer support (`UI-23`) remain Release 2.  
> **Access Model**: Authenticated Platform Administrator only. A Platform Admin may separately have Event-scoped Organizer and Trainer roles.

---

## `UI-21`: Platform Admin — Pilot Access & Accounts

- **Linked Use Cases**: `UC-32`
- **Primary Device**: Desktop / Laptop
- **Purpose**: Issue pilot access invitations and inspect existing users and their roles without exposing private player data.

### Layout & Elements
1. **Admin Navigation**: **Pilot Invitations** | **Users & Roles** | **Platform Admins**.
2. **Pilot Invitations Tab**:
   - Create an invitation for one email address. The UI states that it grants permission to create Events after acceptance and does not grant access to existing Events or Platform Admin status.
   - List invitations with email, status (`Pending`, `Accepted`, `Expired`, `Revoked`), created date, expiry, and inviter.
   - Revoke a pending invite with confirmation; expired/revoked/accepted invites cannot be reused.
3. **Users & Roles Tab**:
   - Search by name or email; use server-side pagination.
   - User table shows name, email, email-verification status, Platform Admin status, and a summary/count of Event-scoped roles. Do not show player data.
   - Selecting a user opens `UI-22`.
4. **Platform Admins Tab**:
   - Show active Platform Admin users and appoint an existing verified user as a Platform Admin.
   - Explain that this is an additional global role; it does not remove Organizer or Trainer roles.

### Key States
- Empty invitation and user lists, invitation send failure, invalid email, duplicate pending invite, and revoke confirmation are all explicit.
- Long-running invite sends retain the submitted email and show a localized failure/retry state.

---

## `UI-22`: Platform Admin — User & Event Role Detail

- **Linked Use Cases**: `UC-32`
- **Primary Device**: Desktop / Laptop
- **Purpose**: Review one account's global and Event-scoped access and manage its Platform Admin role.

### Layout & Elements
1. **Account Summary**: Name, email, email-verification state, account status, and account creation date. Show only fields needed for access support; do not show phone unless later justified.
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
- **Access**: Authenticated account owner, from account/profile settings.
- **Purpose**: Let a user request account deletion while preserving responsibility for active Event roles through explicit successor acceptance.

### Layout & Elements
1. **Deletion Impact Summary**:
   - Explain that the account stays active until every required successor has accepted.
   - List each Organizer and Trainer role scope that still applies to at least one non-cancelled Tournament, with Event name and role.
   - Do not list roles tied only to cancelled Tournaments; explain that they do not need handover and their data is purged 3 months after cancellation.
2. **Successor Selection**:
   - For each required role scope, enter the email of an existing, email-verified Pitcheetah user.
   - Show the nominated successor and acceptance state. Allow replacing a pending successor.
   - Require every role scope to have a nominated successor before submitting the request.
3. **Pending Handover State**:
   - Clearly state the account remains active and usable until all successors accept.
   - Show accepted and pending handovers. Allow the account owner to cancel the pending deletion request.
4. **Completion**:
   - After the final acceptance, delete the requesting account, its saved Trainer squads, and profile data. Sessions belonging to the deleted account become unusable; the accepting successor stays signed in.
   - If no handovers are required, show a final confirmation before immediate account deletion.
   - If the user is the last Platform Admin, block completion and explain that another Platform Admin must first be appointed.

### Privacy & Security States
- The deletion impact view is private to the signed-in account owner and exposes only their own Event/role scopes.
- A successor can accept only while signed in with an email-verified account matching the nominated email.
- Cancelled Tournament data and canceled-only roles are excluded from the handover requirement.
