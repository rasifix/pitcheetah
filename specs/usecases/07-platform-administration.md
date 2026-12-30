# Area G — Platform Administration & Account Governance (`UC-28` – `UC-29`, `UC-32` – `UC-33`)

> **Release Status**: Pilot Access (`UC-32`) and Account Deletion with Role Handover (`UC-33`) are active **MVP** scope. Event moderation and account recovery remain deferred (`UC-28`–`UC-29`, Release 2).

## `UC-32`: Manage Pilot Access, Users & Platform Administrators

- **Primary Actor**: Platform Administrator
- **Preconditions**: Platform Administrator has an authenticated, email-verified Unified Account and the global `PLATFORM_ADMIN` role.
- **Trigger**: A tournament lead requests pilot access, a Platform Administrator needs to inspect account access, or another Platform Administrator must be appointed.
- **Main Success Scenario**:
  1. Platform Admin opens the protected Platform Admin area.
  2. Admin creates a pilot invitation for a specific email address. The invitation is time-limited, single-use, revocable, and can only be accepted by an account with the invited email.
  3. Invitee follows the emailed link, creates an account or signs in, and accepts the invitation. Acceptance grants permission to create and manage Events; it does not grant Platform Admin or access to any existing Event.
  4. Platform Admin views a paginated list of existing accounts and their scoped roles. The view shows global Platform Admin status and, per Event, Organizer membership and Trainer participation. Trainer participation is derived from the account being the registration submitter or from a verified registration coach email matching the account email.
  5. Platform Admin can appoint an existing verified account as another Platform Admin. The appointed user retains all existing Organizer and Trainer roles; `PLATFORM_ADMIN` is an additional global role, not a replacement.
  6. Platform Admin can revoke a pending pilot invitation.
- **Alternative Flows**:
  - **2a. Existing account**: The invitee signs in with the invited email and accepts without creating a duplicate account.
  - **2b. Invalid, expired, revoked, or already accepted invite**: Acceptance is rejected without granting Event creation access.
  - **2c. Email conflict**: An account created or signed in with an email other than the invited address cannot accept the invitation.
  - **2d. Invitation email delivery fails**: The invitation is revoked and cannot be accepted; the admin receives an explicit delivery error.
  - **4a. No Event role**: The account remains visible with no Organizer or Trainer Event assignments.
- **Postconditions**: Pilot access and global/scoped roles are visible and enforced server-side. Invitation and administrator changes are auditable.
- **Privacy & Security Rules**:
  - Only Platform Administrators can use these endpoints or view the directory.
  - The directory includes the minimum account information needed for access administration and contains no player names or dates of birth.
  - A Platform Administrator may also be an Organizer or Trainer. Global admin authority does not imply access to an Event's private player lists or other Event data unless the user also has the relevant Event role.
  - Pilot invites and Platform Admin appointments/revocations are recorded in an audit log.

### Initial Platform Administrator Bootstrap (Decision)

- **Recommended**: Designated operator first creates and verifies a normal account. An authorized operator then runs a one-time, auditable bootstrap command/job using Google Cloud IAM to grant `PLATFORM_ADMIN` to that exact verified account. The bootstrap operation is disabled/removed after success and cannot be invoked by public HTTP.
- **Alternative A — deployment email allowlist**: Set an initial admin email in a protected deployment secret and grant the role at startup. Easier to automate, but creates repeated startup/configuration coupling and must be removed safely.
- **Alternative B — first-user-wins**: Let the first registered user become admin. **Rejected** because public registration or a race could capture the role before the intended operator.
- **Alternative C — hard-coded seed account**: **Rejected** because credentials/identity become coupled to code or seed data and are difficult to audit safely.
- **Pilot status**: The initial operator and bootstrap mechanism have been selected and executed through the `npm` bootstrap script. No pre-existing accounts or Events require a separate pilot enablement rule. Never expose an unauthenticated “make me admin” route.

### Pilot Access Regression Coverage

- Trainer self-registration and team registration remain available without a pilot invitation; the invitation gate applies only to Event creation.
- Automated regression coverage verifies expired, revoked, and email-mismatched pilot invitations are rejected without granting Event creation access.
- Automated regression coverage verifies an invitation email delivery failure revokes the pending invitation and reports a delivery error.

## `UC-28`: Oversee & Moderate Platform Events and Organizers *(Release 2)*

- **Primary Actor**: Platform Administrator
- **Preconditions**: Platform Administrator is authenticated.
- **Trigger**: Routine platform oversight or report of spam/abusive content.
- **Main Success Scenario**:
  1. Platform Admin views a searchable overview of all Events and Organizer accounts on the platform.
  2. When spam, abuse, or policy violations occur, Platform Admin can:
     - **Unpublish** an Event from the public directory
     - **Suspend or delete** an abusive Event
     - **Suspend or deactivate** an abusive Organizer account
- **Postconditions**: Platform remains clean and trustworthy. Pilot Event creation requires invitation-based access; broader self-service onboarding may be enabled after the pilot.

---

## `UC-29`: Support Locked-Out Organizers *(Release 2)*

- **Primary Actor**: Platform Administrator
- **Secondary Actors**: Event Organizer
- **Preconditions**: Platform Administrator is authenticated; an Organizer requests account recovery assistance.
- **Trigger**: An Organizer is locked out of their account and contacts platform support.
- **Main Success Scenario**:
  1. Platform Admin locates the Organizer account.
  2. Platform Admin triggers a password recovery email or reactivates a locked account so the Organizer can regain access to their Event.
- **Postconditions**: Organizer regains access without disrupting an active tournament weekend.

---

## `UC-33`: Request Account Deletion and Transfer Event Roles *(MVP)*

- **Primary Actor**: Account owner
- **Secondary Actors**: Successor Trainer or Event Organizer *(when active roles require handover)*
- **Preconditions**: The user is authenticated. *(Zero handovers may be required, in which case deletion completes immediately after confirmation.)*
- **Trigger**: The user requests deletion of their account from Profile / Account settings (`UI-24`).
- **Main Success Scenario**:
  1. System calculates active handover requirements:
     - **Excluded from blocking deletion**: **`CANCELLED`** Tournaments, **`FINISHED`** Tournaments, **`CANCELLED`** team registrations, and *(Release 3+)* **Volunteer shift assignments** never require handover.
     - **Empty sole-organizer `PRIVATE` draft Events** (0 Tournaments) are **auto-deleted** with the account and do not require handover.
     - Any remaining active (non-cancelled, non-finished) Organizer role (where the user is the sole Organizer of the Event) or active non-cancelled Trainer registration requires nominating a successor email.
  2. The user reviews the consequences, enters any required successor email(s), and submits the request. While handovers are pending, the account stays active.
  3. Each successor reviews the specific Event/Role details and explicitly accepts the corresponding role handover.
  4. Once all required handovers are accepted (or immediately when none are required), account deactivation and deletion are completed together. Login, new registrations, and Event organization are blocked, empty sole-organizer `PRIVATE` draft Events are deleted, and the account's remaining personal data is deleted, including all saved Trainer squads.
- **Alternative Flows**:
  - **1a. No successor can be nominated**: The deletion request cannot proceed; provide a support-assisted nomination process.
  - **3a. Successor declines or does not respond**: Account remains active and deletion does not proceed. A replacement successor can be nominated.
  - **2a. Cancelled or Finished Tournament / Cancelled Registration**: No handover is required for Organizer or Trainer roles tied only to `CANCELLED` or `FINISHED` Tournaments, or to `CANCELLED` registrations. If the same Event still has an active (non-cancelled, non-finished) Tournament needing the Organizer, or the Trainer has an active non-cancelled registration in an active Tournament, those active roles still require handover.
  - **3b. Role already ended or Event data purged**: No handover is required for that expired role.
  - **3c. Requester is the last Platform Administrator**: Another verified Platform Administrator must be appointed before deletion can complete.
- **Postconditions**: The account cannot authenticate. Accepted roles belong to the successor. Event data is retained only until its scheduled 3-month purge after completion, subject to a documented legal retention exception.
- **Privacy & Security Rules**:
  - No account deactivation or deletion occurs until every required successor has accepted. If there are no required handovers, deletion may complete immediately after confirmation.
  - A handover transfers only the specified Event role and its permitted access; the successor must not receive data outside that role's scope.
  - An account deletion request does not automatically erase shared historical Event records that remain necessary and lawful; the product's default purge removes all Event data 3 months after completion. Identifiers should be removed or restricted where feasible if records must temporarily remain.
  - Legal review must confirm the mandatory handover condition and define a support path if no successor can be found.
  - User profile data currently consists of first name, last name, email, optional phone, and optional default club name. Remove the profile and saved Trainer squads when deletion completes; remove/de-identify historical Event role references where they are no longer required. Contact data independently stored on Event registrations follows the Event retention rules.
