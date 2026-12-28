import { useEffect, useRef, useState } from 'react';
import {
  useCurrentUser,
  useOrganizerEvent,
  useOrganizerEvents,
} from '../../api/queries';
import type {
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../api/types';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Select,
  Stack,
  Text,
} from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import type { DemoSource } from './demoFixture';

interface DemoCloneCardProps {
  activeSource: DemoSource;
  activeTournamentLabel: string;
  initialEventId?: string;
  initialTournamentId?: string;
  onClone: (
    event: OrganizerEventDetailDto,
    tournament: OrganizerTournamentDto,
  ) => void;
}

export function DemoCloneCard({
  activeSource,
  activeTournamentLabel,
  initialEventId,
  initialTournamentId,
  onClone,
}: DemoCloneCardProps) {
  const { t } = useI18n();
  const userQuery = useCurrentUser();
  const isSignedIn = Boolean(userQuery.data);
  const eventsQuery = useOrganizerEvents(isSignedIn);
  const events = eventsQuery.data ?? [];

  const [selectedEventId, setSelectedEventId] = useState(initialEventId ?? '');
  const effectiveEventId =
    selectedEventId && events.some((e) => e.id === selectedEventId)
      ? selectedEventId
      : (initialEventId && events.some((e) => e.id === initialEventId)
          ? initialEventId
          : events[0]?.id) ?? '';

  const eventDetailQuery = useOrganizerEvent(effectiveEventId || undefined);
  const activeEvent = eventDetailQuery.data;
  const tournaments = activeEvent?.tournaments ?? [];

  const [selectedTournamentId, setSelectedTournamentId] = useState(
    initialTournamentId ?? '',
  );
  const effectiveTournamentId =
    selectedTournamentId &&
    tournaments.some((tour) => tour.id === selectedTournamentId)
      ? selectedTournamentId
      : (initialTournamentId &&
          tournaments.some((tour) => tour.id === initialTournamentId)
          ? initialTournamentId
          : tournaments[0]?.id) ?? '';

  const autoClonedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!initialEventId || !initialTournamentId || !activeEvent) return;
    if (activeEvent.id !== initialEventId) return;
    const key = `${initialEventId}:${initialTournamentId}`;
    if (autoClonedRef.current === key) return;
    const target = activeEvent.tournaments.find(
      (tour) => tour.id === initialTournamentId,
    );
    if (!target) return;
    autoClonedRef.current = key;
    onClone(activeEvent, target);
  }, [activeEvent, initialEventId, initialTournamentId, onClone]);

  const selectedTournament = tournaments.find(
    (tour) => tour.id === effectiveTournamentId,
  );

  return (
    <Card>
      <CardHeader>
        <Text as="h3" size="base" weight="bold">
          {t.demo.cloneCardTitle}
        </Text>
      </CardHeader>
      <CardBody>
        <Stack gap={3}>
          <Text size="sm" tone="muted">
            {t.demo.cloneCardDesc}
          </Text>

          {activeSource.kind === 'cloned' && (
            <Alert tone="success">
              {t.demo.cloneAutoNotice.replace(
                '{tournament}',
                activeTournamentLabel,
              )}
            </Alert>
          )}

          {!isSignedIn ? (
            <Text size="sm" tone="subtle">
              {t.demo.cloneSignInHint}
            </Text>
          ) : eventsQuery.isLoading ? (
            <Text size="sm" tone="muted">
              {t.demo.cloneLoading}
            </Text>
          ) : events.length === 0 ? (
            <Text size="sm" tone="subtle">
              {t.demo.cloneNoEventsHint}
            </Text>
          ) : (
            <Stack gap={3}>
              <Select
                label={t.demo.cloneEventLabel}
                value={effectiveEventId}
                onChange={(e) => {
                  setSelectedEventId(e.target.value);
                  setSelectedTournamentId('');
                }}
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name}
                  </option>
                ))}
              </Select>

              {eventDetailQuery.isLoading ? (
                <Text size="sm" tone="muted">
                  {t.demo.cloneLoading}
                </Text>
              ) : (
                <Select
                  label={t.demo.cloneTournamentLabel}
                  value={effectiveTournamentId}
                  onChange={(e) => setSelectedTournamentId(e.target.value)}
                  disabled={tournaments.length === 0}
                >
                  {tournaments.map((tour) => (
                    <option key={tour.id} value={tour.id}>
                      {formatTournamentLabel(tour, t)}
                    </option>
                  ))}
                </Select>
              )}

              <Inline justify="start">
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!activeEvent || !selectedTournament}
                  onClick={() => {
                    if (activeEvent && selectedTournament) {
                      onClone(activeEvent, selectedTournament);
                    }
                  }}
                >
                  {t.demo.cloneBtn}
                </Button>
              </Inline>
            </Stack>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
