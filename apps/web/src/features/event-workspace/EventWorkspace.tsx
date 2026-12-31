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
  const { t } = useI18n();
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
        <Tabs
          activeId={tab}
          onChange={handleTabChange}
          items={[
            {
              id: 'overview',
              label: t.fields.tournaments,
              count: event.tournaments.length,
            },
            {
              id: 'planner',
              label: t.fields.planner,
              count: unscheduledCount > 0 ? unscheduledCount : undefined,
            },
            {
              id: 'registrations',
              label: t.fields.registrations,
              count:
                event.tournaments.reduce(
                  (sum, tournament) =>
                    sum + (tournament.pendingRegistrationsCount ?? 0),
                  0,
                ) || undefined,
            },
            {
              id: 'activity',
              label: t.fields.activityLog,
            },
            { id: 'regulations', label: t.organizer.wsTabRegulations },
            { id: 'survey', label: t.organizer.wsTabSurvey },
            { id: 'settings', label: t.organizer.wsTabSettings },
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
