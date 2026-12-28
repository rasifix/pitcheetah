# React Component Design — Common Anti-Patterns & Preferred Patterns

Concrete patterns seen in Pitcheetah (`apps/web/src`) and how to structure them cleanly.

## 1. Raw Mutation / Hook-Return Prop Drilling

**Avoid:** Passing a hook's full `ReturnType<typeof use...>` or raw TanStack Query `UseMutationResult` objects through tabs into cards/modals:
```tsx
// Couples leaf UI to TanStack Query's mutation shape & HttpApiError
function RegistrationCard({ updateReg, handleApiError, reg }: Pick<Management, 'updateReg' | 'handleApiError'> & { reg: ApiRegistrationDto }) {
  const pending = updateReg.isPending && updateReg.variables.registrationId === reg.id;
  return <Button loading={pending} onClick={() => updateReg.mutate(..., { onError: handleApiError })} />;
}
```

**Prefer:** Either a narrow presentational callback contract:
```tsx
interface RegistrationCardProps {
  registration: RegistrationSummary;
  pendingStatus?: TeamRegistrationStatus;
  onChangeStatus: (status: TeamRegistrationStatus) => void;
  onEditCoach: () => void;
}
```
or a self-contained feature card that owns its own mutation hook and reports errors via a single `onError` callback.

## 2. Wide Flat Prop Lists (> 5 Props)

**Avoid:** Spreading 10–17 flat fields and raw React state setters (`<DirectoryFilters {...filters} />` or `SpeakerConsoleBar` with 12 scalar/callback props).

**Prefer:** Group cohesive inputs into a typed view-model and unify sibling callbacks:
```tsx
interface SpeakerConsoleBarProps {
  round: RoundStatusSummary;
  activeTab: 'standings' | 'matches';
  onJump: (target: 'fields' | 'next' | 'standings' | 'matches') => void;
}
```

## 3. Calculations & Repeated `.filter()` Inside Presentational Render

**Avoid:** Computing derived projections (`resolveDtoMatches`, `buildTournamentRounds`, `clubCounts`, 7 `.filter()` passes for tab badges) inline inside view JSX.

**Prefer:** Extract a pure, unit-testable selector (`selectSpeakerViewModel`, `countRegistrationsByStatus`, `groupTeamsWithClashes`) called once in the container or hook, and pass ready-to-render data to the view.

## 4. `useEffect` State Sync vs. Explicit Override State

**Avoid:** Synchronizing async/derived defaults into local state inside `useEffect`:
```tsx
const [selectedCategories, setSelectedCategories] = useState<SfvCategory[]>([]);
useEffect(() => {
  setSelectedCategories(trainerCategories);
}, [trainerCategoryKey]);
```

**Prefer:** Track only the user's explicit override (`null` = fall back to default):
```tsx
const [categoryOverride, setCategoryOverride] = useState<SfvCategory[] | null>(null);
const selectedCategories = categoryOverride ?? trainerCategories;
```

## 5. Stale Route-Param State Across Navigations

**Avoid:** Initializing `useState(() => sessionStorage.getItem(key))` directly inside a route component that stays mounted when `:tournamentId` changes.

**Prefer:** Key the stateful subtree by the route parameter (`<TournamentContent key={tournamentId} ... />`), matching `EventWorkspacePage` and `TournamentManagePage`.
