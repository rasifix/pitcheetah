# Swiss Matchday Programme

Use warm paper surfaces, navy rules, condensed display type and flat cards. Reserve pitch green for primary emphasis and signal red for live status. Use the dedicated TV palette on the venue display. Pair status colors with text or icons. Preserve visible focus, keyboard operation and readable contrast outdoors.

## Implementation

Use plain CSS Modules and the [token definitions](../../apps/web/src/styles/tokens.css). Choose semantic colors, typography, spacing, control heights, radii, shadows and stacking levels from the existing scales. Add a token for a missing reusable value. Keep static styling in CSS and reserve inline styles for runtime geometry.

## Primitive inventory

Check the [public exports](../../apps/web/src/components/ui/index.ts) for current props and variants.

| Purpose | Components |
| --- | --- |
| Composition | Container, Stack, Inline, Grid, Card, CardHeader, CardBody, CardFooter, PageHeader |
| Navigation | NavigationBar, NavUserStatus, Tabs, Accordion, AccordionItem, WizardProgress |
| Controls | Button, Input, Select, Textarea, Checkbox, MultiSelect, ChoiceCard, ScoreStepper, DropdownMenu |
| Feedback | Alert, Badge, CheckCircle, EmptyState, Modal, Drawer |
| Data | Table, DateColumn, Text |

Compose existing controls first. Native semantic structure is welcome. Document exceptions for specialized interactions such as timeline dragging and map selection. Extend a variant or export a new generic primitive when multiple views need the same behavior. Keep domain formatting and workflow orchestration outside primitives. Only NavigationBar and PageHeader may import the router's Link component.

### Backend actions and failure recovery

Every user-triggered backend action must keep its initiating control disabled and visibly busy until the request settles. Keep the accessible button name and expose the busy state to assistive technology. Disable conflicting submissions while allowing independent actions. A successful response may close the dialog, clear the draft or navigate. A failed request keeps the current context and draft, displays a localized error within the active view or dialog, and enables retry. Failed reads must show an error distinct from loading or empty results.

When several rows use the same mutation, associate the busy indicator with both the submitted record and the requested operation. If a read fails before data is available, offer a retry in place. Keep dedicated authentication and missing-resource flows for their corresponding responses.

Wizard actions that save and start another entry must wait for persistence before resetting the form. For score steppers, disable conflicting score edits while a write is pending and show progress on the increment or decrement that initiated the change.
