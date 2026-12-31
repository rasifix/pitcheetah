import { useState } from 'react';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import { Alert, Container, Stack } from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import { EventHeader } from './EventHeader';
import { ContactVerification } from './ContactVerification';
import { OverviewTab } from './OverviewTab';
import { DayPlannerTab } from './DayPlannerTab';
import { ActivityLogTab } from './ActivityLogTab';
import { RegulationsTab } from './RegulationsTab';
import { SettingsTab } from './SettingsTab';
import { RegistrationsTab } from './RegistrationsTab';
import { SurveyTab } from './survey/SurveyTab';

export type WorkspaceTab =
  | 'overview'
  | 'registrations'
  | 'planner'
  | 'activity'
  | 'regulations'
  | 'survey'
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
  const [actionError, setActionError] = useState<string | null>(null);
  const unscheduledCount = event.tournaments.filter(
    (tour) => !isTournamentScheduled(tour),
  ).length;
  return (
    <>
      <EventHeader event={event} setActionError={setActionError} />
      <Container size="lg">
        <Stack gap={5}>
          {actionError && <Alert tone="danger">{actionError}</Alert>}
          <ContactVerification event={event} />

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
          <SurveyTab event={event} active={tab === 'survey'} />
          <SettingsTab
            event={event}
            active={tab === 'settings'}
            setActionError={setActionError}
          />
        </Stack>
      </Container>
    </>
  );
}
