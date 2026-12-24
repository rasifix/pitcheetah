# Product Vision — Pitcheetah

> **Status**: Draft v1 (Aligned with [MVP Scope & Release Roadmap](./mvp-scope.md))  
> **Scope**: Strictly technology-agnostic product vision. Features deferred beyond the Pilot MVP are explicitly tagged by target release (`Release 2` / `Release 3+`).

## Vision Statement

**Simplify the complete organization and matchday execution of youth football (children and teenagers) tournament weekends in one unified, multi-club platform—bringing competition management and club volunteer operations together under one roof.**

## Problem Statement

Today, grassroots football clubs organizing youth tournament weekends stitch together disconnected tools: emails and forms for team registrations, spreadsheets for rosters and volunteer shifts, single-purpose bracket planners for schedules and tables, and chat groups for matchday coordination. No single application covers the full lifecycle—from event setup and team registrations to live results, venue TV displays, and event-wide support staff planning.

## North Star (Success Signal)

> **"The event goes smoothly, teams are on the right field at the right time, results are updated fast, and standings are always correct."**

Every specification decision—personas, use cases, UI pages, and APIs—is evaluated against this operational outcome on matchday.

## Core Pillars

1. **Multi-Club Self-Service Platform**
   - Visiting trainers can self-register; during the Pilot MVP, new Event Organizers receive invitation-based access from a Platform Administrator before creating Events. Broader self-service Organizer onboarding can follow the pilot.
   - Visiting trainers and clubs browse a public tournament directory and register their teams frictionlessly.
   - Events are independent entities—there is no permanent Club Admin hierarchy across separate events.

2. **Event → Multi-Tournament Hierarchy**
   - An **Event** (e.g., a tournament weekend) is the parent container holding multiple **age-group Tournaments** (e.g., U9, U11, U13) running sequentially across the Event's dates.
   - Venue type (indoor vs. outdoor) is irrelevant to the domain model; fields are numbered generically (`Field 1`, `Field 2`, ...).

3. **Event-Wide Support Staff & Shift Planning *(Deferred — Release 3+)***
   - Shift planning for referees, speakers, setup/teardown helpers, kiosk staff, and other volunteers is managed at the **Event level** across the whole weekend—separate from individual tournaments (with optional links to specific tournaments, e.g., assigning a referee pool).
   - Supports both **direct organizer assignment** (e.g., drafting active adult team players) and **open parent self-signup**.

4. **Complete Tournament Lifecycle & Guided Regulations**
   - Covers Event & Tournament setup, guided **Turnierreglement** (Tournament Regulations) creation, team self-registration with **waitlist** and organizer confirmation (including a manual *"entry fee paid"* status flag), optional player lists, automatic group & schedule generation, and live matchday scoring.

5. **Flexible Competitive Formats, Live Tables & Venue TV Display**
   - Supports multiple competitive playing modes (group stage only, group + knockout, group + direct placement games), configurable ordered tiebreaker rules, and knockout penalty shootouts.
   - **Live tables** and a dedicated **TV / venue display view** (showing live & upcoming matches, live standings between/alongside matches, and a QR code) are first-class features.
   - Showing or hiding live scores and standings publicly is an **administrator decision per tournament**, allowing clubs to run both competitive teen tournaments and non-competitive younger-kid festivals.

6. **Child Privacy by Design**
   - The Event Organizer decides per tournament whether a **player list** (First Name, Last Name, Date of Birth, Jersey Number) is **mandatory** (for age verification and optional speaker announcements) or **not requested** (in which case no player list can be entered at all).
   - When collected, player names and personal details remain **private to Event Organizers**—never exposed on public pages or TV displays. The **Speaker** can always view player names & jersey numbers (without birthdates) whenever a tournament uses player lists.

7. **Frictionless Access at the Edges & Unified Club Accounts**
   - **Spectators, parents, and players**: zero-login access via public link, QR code, and venue TV display (**MVP**).
   - **Event Organizers & Team Coaches / Trainers**: one **Unified Pitcheetah Account** (mandatory email + password) — any signed-in user can both register/manage teams with reusable master squads and organize Events (**MVP**). *(Anonymous guest registration tokens and passwordless Magic Links are dropped to eliminate complexity.)*
   - **Matchday desk (Scorekeeper / Speaker)**: Event-scoped shared login on an organizer-provided laptop (**MVP**).
   - **Volunteers / support staff *(Deferred — Release 3+)***: zero-account participation (name + email + private personal link).

8. **Multi-Language Ready (German `DE` in MVP; `FR` & `EN` in Release 2)**
   - Designed with an i18n-ready architecture from day one. The Pilot MVP launches in **German (`DE`)** across UI, *Turnierreglement* PDFs, and transactional emails; **French (`FR`)** and **English (`EN`)** follow in **Release 2**.

## Explicit Non-Goals (Out of Scope for v1)

To keep the product focused and reliable on matchday, the following are explicitly **out of scope** for v1:

- **Online payment processing and invoicing** *(only a manual *"entry fee paid"* status flag is tracked)*
- **Multi-week leagues or full-season management** *(strictly tournament events)*
- **In-app direct messaging or chat** *(only action-triggered automated emails)*
- **Scheduled reminder emails** *(only action-triggered emails in v1)*
- **Parallel / overlapping tournaments** running simultaneously within the same Event
- **Manual swapping/reordering of individual matches** in a generated schedule *(moving teams between groups before kickoff is supported)*
- **Matchday mass time-shifting** of remaining matches for delays
- **Volunteer self-cancellation** of assigned/claimed shifts *(volunteers must contact the Organizer)*
- **TV display branding overlays, sponsor banners, or announcement tickers**
- **Club Admin hierarchy** *(each Event manages its own Organizers independently)*
