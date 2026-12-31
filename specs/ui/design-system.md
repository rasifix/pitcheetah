# Swiss Matchday Programme

Use warm paper surfaces, navy rules, condensed display type and flat cards. Reserve pitch green for primary emphasis and signal red for live status. Use the dedicated TV palette on the venue display. Pair status colors with text or icons. Preserve visible focus, keyboard operation and readable contrast outdoors.

Use sentence case in ordinary navigation, controls, form labels, tabs and status badges. Use condensed uppercase for page and section titles, table headings, venue TV and speaker surfaces, where it carries the matchday programme and scoreboard character. Set primary page and print titles at weight 700, overlay titles at 600, and reserve 800 for match scores and broadcast data. Use restrained tracking and tight line height.

Keep the programme's crisp edges while giving components a clear size hierarchy: 2px for tags and broadcast details, 4px for controls and rows, 6px for cards, and 8px for larger panels. Use the 4px spacing tokens for padding and gaps, allowing small alignment nudges only where a control or display requires them. Let one red marker lead live cards, with a clear but quiet surface around it.

Use the full-width banner variant of `PageHeader` as the standard header across all Public, Trainer, Organizer, and Account/Admin pages: a light green surface spanning the viewport width with a dense, low-contrast dotted pitch-energy motif on the right (decorative only and hidden from assistive technology), text and actions aligned to the page content container, no black bottom rule on screen, compact (`sm`) action buttons, and any ancestor navigation integrated directly into the eyebrow line as a semantic `<nav aria-label="Breadcrumb">` trail (`Parent / Child` or `Grandparent / Parent / Short Context` with `/` separators and no leading back chevron) rather than adding a separate row above the eyebrow. Use plain destination nouns in breadcrumbs (always **`Alle Turniere`** for `/`, concrete entity names such as `{Event Name}` or `{Team Name}` when known, and never `"Zurück zu…"` / `"Zur …"` phrasing or long subtitles after the final `/`); reserve an optional trailing non-link segment for a short current-page or context label. Include a breadcrumb trail on `/account/deletion` (`Profil / Konto löschen`) and uniformly across all authentication and invitation screens (`Alle Turniere / …`, and `Alle Turniere / Anmeldung` on `/reset-password`). Strip the banner fill, decorative motif, clickable breadcrumb links, and separators in `@media print` so printed documents (Regulations, Receipts) remain crisp and ink-friendly. Keep Matchday Desk operational views (`/desk/*`) and narrow authentication utility screens (`/login`, `/register`, `/reset-password`, `/verify-email`, `/invitations`) on the standard compact ruled `PageHeader`.

The compact square date stamp always shows the day and month without a year. Chronological views keep dates within a bounded time window so the year remains clear from context.

## Implementation

Use plain CSS Modules and the [token definitions](../../apps/web/src/styles/tokens.css). Choose semantic colors, typography, spacing, control heights, radii, shadows and stacking levels from the existing scales. Add a token for a missing reusable value. Keep static styling in CSS and reserve inline styles for runtime geometry.

Use Font Awesome's React component for standard interface icons. Import only the named icons used by a component from the Free Solid package; set decorative icons to `aria-hidden` and provide accessible labels on their controls. Keep domain-specific visualizations such as the Swiss association map and the `DateColumn` as purpose-built components.

## Primitive inventory

Check the [public exports](../../apps/web/src/components/ui/index.ts) for current props and variants.

| Purpose | Components |
| --- | --- |
| Composition | Container, Stack, Inline, Grid, Card, CardHeader, CardBody, CardFooter, PageHeader, WorkspaceSidebarLayout |
| Navigation | NavigationBar, NavUserStatus, Tabs, Accordion, AccordionItem, WizardProgress |
| Controls | Button, Input, Select, Textarea, Checkbox, MultiSelect, ChoiceCard, ScoreStepper, DropdownMenu |
| Feedback | Alert, Badge, CheckCircle, EmptyState, Modal, Drawer, Toast |
| Data | Table, DateColumn, Text |

Compose existing controls first. Native semantic structure is welcome. Document exceptions for specialized interactions such as timeline dragging and map selection. Extend a variant or export a new generic primitive when multiple views need the same behavior. Keep domain formatting and workflow orchestration outside primitives. Only NavigationBar and PageHeader may import the router's Link component.

### Backend actions and failure recovery

Every user-triggered backend action must keep its initiating control disabled and visibly busy until the request settles. Keep the accessible button name and expose the busy state to assistive technology. Disable conflicting submissions while allowing independent actions. A successful response may close the dialog, clear the draft or navigate, and must surface a localized `"success"` notification (e.g., via `Toast`, in addition to any persistent inline confirmation badge) so every persisted change is clearly confirmed. A failed request keeps the current context and draft, displays a localized error within the active view or dialog, and enables retry. Failed reads must show an error distinct from loading or empty results.

### Form & modal hygiene

- **Dirty-state Save gating**: Edit forms and edit modals must disable their Save/Apply action until the user has changed at least one value from the current persisted state (and all fields are valid).
- **Save button emphasis & label**: Every Save action uses the `primary` button variant (never `secondary`) and the standardized label **`Speichern`** (`t.actions.save`) — never verbose entity-prefixed variants such as *"Spielerliste speichern"*, *"Profil speichern"*, or *"Stammdaten speichern"*.
- **Modal & drawer cancel/close controls**: Every `Modal` and `Drawer` top-right header dismiss button renders an icon-only **`×`** (using `closeLabel` as its accessible `aria-label`, never visible `"Schliessen"` text). Every modal's secondary cancel footer button uses the standardized label **`Abbrechen`** (`t.actions.cancel`).

When several rows use the same mutation, associate the busy indicator with both the submitted record and the requested operation. If a read fails before data is available, offer a retry in place. Keep dedicated authentication and missing-resource flows for their corresponding responses.

Wizard actions that save and start another entry must wait for persistence before resetting the form. For score steppers, disable conflicting score edits while a write is pending and show progress on the increment or decrement that initiated the change.
