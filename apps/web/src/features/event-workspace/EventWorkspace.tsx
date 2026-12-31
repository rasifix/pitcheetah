import { useState } from 'react';
import { Alert, Container, Stack } from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import { EventHeader } from './EventHeader';
import { ContactVerification } from './ContactVerification';
import { OverviewTab } from './OverviewTab';
import { DayPlannerTab } from './DayPlannerTab';
import { AccessTab } from './AccessTab';
import { ActivityLogTab } from './ActivityLogTab';
import { RegulationsTab } from './RegulationsTab';
import { SettingsTab } from './SettingsTab';
import { RegistrationsTab } from './RegistrationsTab';
import { ShiftPlanTab } from './shifts/ShiftPlanTab';
import { SurveyTab } from './survey/SurveyTab';

export type WorkspaceTab =
  | 'overview'
  | 'registrations'
  | 'planner'
  | 'shifts'
  | 'activity'
  | 'regulations'
  | 'survey'
  | 'settings'
  | 'access';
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
  return (
    <>
      <EventHeader event={event} setActionError={setActionError} />
      <Container size="lg">
        <Stack gap={5}>
          {actionError && <Alert tone="danger">{actionError}</Alert>}
          <ContactVerification event={event} />

          {tab === 'overview' && (
            <OverviewTab event={event} onSelectSection={handleTabChange} />
          )}
          {tab === 'planner' && <DayPlannerTab event={event} />}
          {tab === 'registrations' && <RegistrationsTab event={event} />}
          <ShiftPlanTab event={event} active={tab === 'shifts'} />
          <ActivityLogTab event={event} active={tab === 'activity'} />
          <RegulationsTab event={event} active={tab === 'regulations'} />
          <SurveyTab event={event} active={tab === 'survey'} />
          <SettingsTab event={event} active={tab === 'settings'} />
          <AccessTab
            event={event}
            active={tab === 'access'}
            setActionError={setActionError}
          />
        </Stack>
      </Container>
    </>
  );
}
