# UI Page Specifications — Index & Global Standards

> **Status**: Aligned with [MVP Scope & Release Roadmap](../mvp-scope.md)  
> **Scope**: Technology-agnostic Information Architecture, Page Specifications (`UI-01` – `UI-24`), responsive priorities, and interaction standards. Every surface and page is explicitly tagged with its target release (`MVP`, `Release 2`, or `Release 3+`).

## Specification Documents

| Surface | Document | Pages | Target Release |
|---|---|---|---|
| **Public & Venue TV** | [01-public-and-tv-pages.md](./01-public-and-tv-pages.md) | `UI-01` – `UI-05` | **MVP** *(Auto-polling 10–15 s; `DE` only in MVP; WebSockets/SSE & additional languages → Release 2)* |
| **Trainer & Volunteer Portals** | [02-trainer-and-volunteer-pages.md](./02-trainer-and-volunteer-pages.md) | `UI-06` – `UI-09` | **Trainer (`UI-06`, `UI-07`, `UI-07b`): MVP** · **Trainer Feedback Survey (`UI-07c`): Deferred — Release 2** · **Volunteer (`UI-08`, `UI-09`): Deferred — Release 3+** |
| **Matchday Desk (Laptop)** | [03-matchday-desk-pages.md](./03-matchday-desk-pages.md) | `UI-10` – `UI-12` | **MVP** |
| **Event Organizer Workspace** | [04-organizer-pages.md](./04-organizer-pages.md) | `UI-13` – `UI-20` | **MVP** *(except Event/Tournament cancellation, refund tracking & `UC-30` Feedback Survey tab → Release 2; `UI-16` Shift Plan → Release 3+)* |
| **Platform Administration & Account Governance** | [05-platform-admin-pages.md](./05-platform-admin-pages.md) | `UI-21` – `UI-24` | **Pilot access (`UI-21`–`UI-22`) & Account Deletion (`UI-24`): MVP**; moderation (`UI-23`) → Release 2 |

---

## Global UI Standards

### 1. Application Areas & Navigation Shells
Pitcheetah uses a **unified editorial header** across the Public, Trainer, and Organizer areas (reflecting the Unified Pitcheetah Account model so switching between tournaments, team management, and event organization stays consistent), while keeping operational venue surfaces strictly isolated:

| Area | Route Namespace | Visual Shell Identity | Navigation Contents |
|---|---|---|---|
| **Public & Coach Area** | `/`, `/events/*`, `/tournaments/*`, `/trainer/*`, `/profile`, `/account/*` | Crisp warm-ivory editorial header (`2px` ink bottom rule) | **Desktop**: Full wordmark logo (`Pitcheetah` → `/`), **"Tournaments"** (`/`), **"Trainer"** (`/trainer` — Unified Account Coach Workspace), **"Organizer"** (`/organizer` — always visible), **"Platform Admin"** (`/platform-admin` — shown only when signed in with `PLATFORM_ADMIN` role), and signed-in user's name *(linking to Profile & Account Settings `/profile`)* + Sign Out *(or Sign In button when signed out)*. **Mobile (`< 768px`)**: Single-row compact bar with emblem-only logo (no wordmark text) and an accessible **Hamburger Menu** button opening a menu panel containing all navigation links (`Tournaments`, `Trainer`, `Organizer`, plus `Platform Admin` if applicable) and the Sign In button or signed-in user's name (`/profile`) + Sign Out action. The public footer contains the subtle Matchday Desk entry link (`Turnierleitung →`), Privacy Notice (`Datenschutzerklärung`), and Terms (`AGB`) *(anonymous `/manage/*` and Magic-Link `/my-registrations/*` routes are not used in MVP)*. |
| **Organizer Area** | `/organizer/*` | Same normalized warm-ivory editorial header as Public & Coach *(without the public footer)* | Identical responsive header navigation: Brand logo (`Pitcheetah` → `/`; emblem-only on mobile), **"Tournaments"** (`/`), **"Trainer"** (`/trainer`), **"Organizer"** (`/organizer`, highlighted when active), **"Platform Admin"** (`/platform-admin`, when applicable), and signed-in Unified Account identity (`/profile`) + Sign Out *(or Sign In button linking to unified `/login`; collapsed into the Hamburger Menu on mobile; creating a new Event lives in the content area of `UI-13`)*. |
| **Platform Admin Area** | `/platform-admin/*` | Protected desktop/laptop admin workspace | Visible only to a signed-in user with the global `PLATFORM_ADMIN` role; access is checked server-side. |
| **Matchday Desk Area** | `/desk/*` | Stark pitch-ink operations header (`3px` amber-gold bottom rule) | Event-scoped **Desk Event Hub** (`/desk`), active Event name, Sign Out. Zero public directory or Organizer links. |
| **Live Demo Area** | `/demo/*` | Isolated client-side Demo banner over Desk & TV views | Zero-backend sandbox for Scorekeeper (`/demo/scorekeeper`), Speaker (`/demo/speaker`), and TV (`/demo/tv`) with fixed sample or cloned in-memory tournament and cross-tab sync. |
| **Venue TV Display** | `/tournaments/:id/tv` | Full-screen dark broadcast display *(no nav shell)* | Fixed organizer URL only; zero public buttons linking to it. |

### 2. Language Support (`DE` Only in MVP; Additional Languages Deferred — Release 2+)
- **Pilot MVP**: Strictly **German (`DE`)** across all Public, Coach, Matchday Desk, Organizer, Platform Admin, *Turnierreglement* PDF, Receipt PDF, and transactional email views. Only the German (`DE`) string dictionary is maintained in MVP; no language switcher is rendered in the MVP header.
- **Release 2+ *(Deferred)***: Additional Swiss/international languages (`FR`, `EN`) with a persistent language switcher and localized PDF/email templates.

### 3. Device & Responsive Priorities

| Surface | Primary Device | Secondary Device | Design Priority |
|---|---|---|---|
| **Public Live Tournament (`UI-03`)** | Smartphone *(outdoors / sunlit pitch)* | Tablet / Desktop | High contrast, large tap targets, team filter pinned near top |
| **Venue TV Display (`UI-05`)** | 16:9 TV / Projector *(1080p / 4K)* | — | Distance readability (5–15 m), zero scrollbars, 10–15 s auto-polling |
| **Trainer Workspace & Registration (`UI-06`, `UI-07`, `UI-07b`)** | Smartphone | Laptop | Fast registration with saved teams/master squads, clear squad age checks |
| **Volunteer Links (`UI-08`, `UI-09`) *(Release 3+)*** | Smartphone | Laptop | Zero-friction shift signup, instant clarity on arrival times |
| **Matchday Desk (`UI-11`, `UI-12`)** | Organizer Laptop *(13"–15")* | Tablet | High-speed keyboard/click score entry, zero visual clutter, zero accidental edits in Speaker mode |
| **Organizer Workspace (`UI-13` – `UI-20`)** | Desktop / Laptop | Tablet / Mobile *(matchday overrides)* | Guided wizard for setup, clear workspace navigation, strong privacy indicators |
| **Platform Admin (`UI-21` – `UI-22`) & Account Deletion (`UI-24`)** | Desktop / Laptop | Mobile *(for `UI-24`)* | Fast account/role search, auditable invitations, clear handover impact |

### 4. Information Architecture

```mermaid
flowchart TD
    DIR["UI-01: Public Tournament Directory (MVP)"] --> EVPUB["UI-02: Public Event Overview (MVP)"]
    EVPUB --> LIVE["UI-03: Public Live Tournament (MVP)"]
    EVPUB --> REG["UI-06: Team Registration — Unified Account (MVP)"]
    LIVE --> RULES["UI-04: Turnierreglement & PDF (MVP)"]
    LIVE -.->|"TV URL"| TV["UI-05: Venue TV Display (MVP)"]

    REG --> COACH_WS["UI-07b: Coach Workspace & Master Squads (MVP)"]
    COACH_WS --> TRAINER["UI-07: Team Management, Player List & Receipt (MVP)"]
    EV_SHIFTS -.->|"Unlisted Link (Rel. 3+)"| SHIFT_PUB["UI-08: Open Volunteer Shifts (Release 3+)"]
    SHIFT_PUB -.->|"Private Link (Rel. 3+)"| VOL["UI-09: Volunteer Personal Shift Page (Release 3+)"]

    DESK_LOGIN["UI-10: Shared Desk Login (MVP)"] --> SCORE["UI-11: Scorekeeper View (MVP)"]
    DESK_LOGIN --> SPEAK["UI-12: Speaker Console — Read-Only (MVP)"]
    SCORE <--> SPEAK

    ORG_AUTH["UI-13: Unified Auth & My Events (MVP)"] --> WIZ["UI-14: Event & Tournament Wizards (MVP)"]
    ORG_AUTH --> EV_WS["UI-15: Event Workspace, Planner & Settings (MVP)"]
    EV_WS -.->|"One-Shot Email (Rel. 2)"| SURVEY["UI-07c: Trainer Feedback Survey (Release 2)"]
    EV_WS -.->|"Release 3+"| EV_SHIFTS["UI-16: Event Shift Plan Manager (Release 3+)"]
    EV_WS --> T_REG["UI-17: Registrations & Waitlist (MVP)"]
    EV_WS --> T_PL["UI-18: Private Player Lists (MVP)"]
    EV_WS --> T_SCH["UI-19: Format, Groups & Schedule Builder (MVP)"]
    EV_WS --> T_CTL["UI-20: Tournament Rules & Matchday Control (MVP)"]

    ADMIN["UI-21: Platform Admin Pilot Access & Accounts (MVP)"] --> ADMIN_DET["UI-22: User & Event Role Detail (MVP)"]
    ADMIN -.->|"Release 2"| MOD["UI-23: Event Moderation & Organizer Support"]
    ORG_AUTH --> ACCT_DEL["UI-24: Profile & Account Deletion / Handover (MVP)"]
    COACH_WS --> ACCT_DEL
```

---

## Complete Page Catalog

| Page ID | Page Name | Primary Persona(s) | Linked Use Cases | Target Release |
|---|---|---|---|---|
| `UI-01` | Public Tournament Directory | Trainer, Spectator | `UC-07` | **MVP** |
| `UI-02` | Public Event Overview | Trainer, Spectator | `UC-07`, `UC-04` | **MVP** |
| `UI-03` | Public Live Tournament Page | Spectator, Trainer | `UC-26` | **MVP** |
| `UI-04` | Public *Turnierreglement* & PDF View | Spectator, Trainer | `UC-04`, `UC-26` | **MVP** |
| `UI-05` | Venue TV Display View | Spectator *(via Organizer screen)* | `UC-27` | **MVP** |
| `UI-06` | Team Registration *(Authenticated Unified Account)* | Trainer | `UC-08` | **MVP** |
| `UI-07` | Team Management, Player List & Receipt View | Trainer | `UC-08`, `UC-11`, `UC-12b` | **MVP** |
| `UI-07b` | Coach Workspace — Saved Teams, Master Squads & Registrations | Trainer | `UC-08`, `UC-11`, `UC-12b` | **MVP** |
| `UI-07c` | Post-Tournament Trainer Feedback Survey | Trainer | `UC-30` | **Deferred — Release 2** |
| `UI-08` | Unlisted Open Volunteer Shift Signup Page | Volunteer | `UC-24` | **Deferred — Release 3+** |
| `UI-09` | Volunteer Personal Shift Page | Volunteer | `UC-25` | **Deferred — Release 3+** |
| `UI-10` | Shared Desk Login & Event Hub | Scorekeeper, Speaker | `UC-16` | **MVP** |
| `UI-11` | Scorekeeper View | Scorekeeper | `UC-17`, `UC-18` | **MVP** |
| `UI-12` | Speaker / Announcer Console (Read-Only) | Speaker | `UC-21` | **MVP** |
| `UI-12b` | Client-Side Live Demo Mode (Hub, Scorekeeper, Speaker, TV) | Event Organizer, Scorekeeper, Speaker | `UC-17`, `UC-21`, `UC-27` | **MVP** |
| `UI-13` | Unified Auth & My Events Dashboard | Event Organizer | `UC-01`, `UC-02` | **MVP** |
| `UI-14` | Guided Event & Tournament Creation Wizards | Event Organizer | `UC-02`, `UC-03`, `UC-04` | **MVP** |
| `UI-15` | Event Workspace — Overview, Day Planner, Activity Log, Regulations, Feedback Survey & Settings | Event Organizer | `UC-02`, `UC-04`, `UC-05`, `UC-06`, `UC-15`, `UC-30` | **MVP** *(Event cancellation & `UC-30` Feedback Survey → Release 2)* |
| `UI-16` | Event-Wide Shift Plan Manager | Event Organizer | `UC-22`, `UC-23`, `UC-25` | **Deferred — Release 3+** |
| `UI-17` | Tournament — Registrations, Waitlist & Entry Fee | Event Organizer | `UC-09`, `UC-10` | **MVP** *(Tournament cancel & refund flags → Release 2)* |
| `UI-18` | Tournament — Private Player Lists & Age Check | Event Organizer | `UC-12` | **MVP** |
| `UI-19` | Tournament — Format, Groups & Schedule Builder | Event Organizer | `UC-03`, `UC-13`, `UC-14`, `UC-15` | **MVP** |
| `UI-20` | Tournament — Rules & Matchday Control | Event Organizer | `UC-03`, `UC-04`, `UC-17` – `UC-20` | **MVP** |
| `UI-21` | Platform Admin — Pilot Access & Accounts | Platform Admin | `UC-32` | **MVP (Pilot Access)** |
| `UI-22` | Platform Admin — User & Event Role Detail | Platform Admin | `UC-32` | **MVP (Pilot Access)** |
| `UI-23` | Platform Admin — Moderation & Organizer Support | Platform Admin | `UC-28`, `UC-29` | **Deferred — Release 2** |
| `UI-24` | Profile & Account Deletion / Role Handover | Authenticated Account Owner, Successor | `UC-33` | **MVP** |
