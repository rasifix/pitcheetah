import { useState } from 'react';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Container, Stack, Tabs } from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import { EventHeader } from './EventHeader';
import { ContactVerification } from './ContactVerification';
import { OverviewTab } from './OverviewTab';
import { DayPlannerTab } from './DayPlannerTab';
import { ActivityLogTab } from './ActivityLogTab';
import { RegulationsTab } from './RegulationsTab';
import { SettingsTab } from './SettingsTab';
import { RegistrationsTab } from './RegistrationsTab';

export type WorkspaceTab =
  | 'overview'
  | 'registrations'
  | 'planner'
  | 'activity'
  | 'regulations'
  | 'settings';
export function EventWorkspace({
  event,
  tab,
  handleTabChange,
}: {
  event: OrganizerEventDetailDto;
  tab: WorkspaceTab;
  handleTabChange: (tab: WorkspaceTab) => void;
}) {
  const { s2 } = useI18n();
  const [actionError, setActionError] = useState<string | null>(null);
  const unscheduledCount = event.tournaments.filter(
    (tour) => !isTournamentScheduled(tour),
  ).length;
  return (
    <Container size="lg">
      <Stack gap={5}>
        <EventHeader event={event} setActionError={setActionError} />
        {actionError && <Alert tone="danger">{actionError}</Alert>}
        <ContactVerification event={event} />
        <Tabs
          activeId={tab}
          onChange={handleTabChange}
          items={[
            {
              id: 'overview',
              label: s2.organizer.wsTabOverview,
              count: event.tournaments.length,
            },
            {
              id: 'planner',
              label: s2.organizer.wsTabPlanner,
              count: unscheduledCount > 0 ? unscheduledCount : undefined,
            },
            {
              id: 'registrations',
              label: s2.organizer.wsTabRegistrations,
              count:
                event.tournaments.reduce(
                  (sum, tournament) =>
                    sum + (tournament.pendingRegistrationsCount ?? 0),
                  0,
                ) || undefined,
            },
            {
              id: 'activity',
              label: s2.organizer.wsTabActivity,
            },
            { id: 'regulations', label: s2.organizer.wsTabRegulations },
            { id: 'settings', label: s2.organizer.wsTabSettings },
          ]}
        />

        {tab === 'overview' && (
          <OverviewTab
            event={event}
            unscheduledCount={unscheduledCount}
            onOpenPlanner={() => handleTabChange('planner')}
          />
        )}
        {tab === 'planner' && <DayPlannerTab event={event} />}
        {tab === 'registrations' && <RegistrationsTab event={event} />}
        <ActivityLogTab event={event} active={tab === 'activity'} />
        <RegulationsTab event={event} active={tab === 'regulations'} />
        <SettingsTab
          event={event}
          active={tab === 'settings'}
          setActionError={setActionError}
        />
      </Stack>
    </Container>
  );
}
