import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import { isTournamentMatchdayVisible } from '@pitcheetah/shared/domain/rounds';
import { useI18n } from '../../i18n/I18nContext';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import {
  Alert,
  Badge,
  Button,
  Container,
  Inline,
  PageHeader,
  Stack,
  Tabs,
} from '../../components/ui';
import type {
  ApiRegistrationDto,
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../api/types';
import { useTournamentManagement } from './useTournamentManagement';
import { RegistrationsTab } from './RegistrationsTab';
import { PlayerListsTab } from './PlayerListsTab';
import { FormatTab } from './FormatTab';
import { ScheduleTab } from './ScheduleTab';
import { RulesTab } from './RulesTab';
import { MatchdayTab } from './MatchdayTab';

export function TournamentManage({
  registrations,
  registrationsLoading,
  event,
  tournament,
}: {
  registrations: ApiRegistrationDto[];
  registrationsLoading: boolean;
  event: OrganizerEventDetailDto;
  tournament: OrganizerTournamentDto;
}) {
  const { t } = useI18n();
  const model = useTournamentManagement(event, tournament);
  const { actionError } = model;
  const [tab, setTab] = useState<
    'registrations' | 'players' | 'format' | 'schedule' | 'rules' | 'matchday'
  >('registrations');
  const showPlayersTab = tournament.playerListRequired;
  const showMatchdayTab = isTournamentMatchdayVisible(tournament);
  const activeTab =
    !showPlayersTab && tab === 'players'
      ? 'registrations'
      : !showMatchdayTab && tab === 'matchday'
        ? 'rules'
        : tab;
  return (
    <Container size="lg">
      <Stack gap={5}>
        <PageHeader
          back={{ to: `/organizer/events/${event.id}`, label: event.name }}
          eyebrow={event.name}
          title={formatTournamentLabel(tournament, t)}
          meta={
            <>
              <Badge tone="neutral">
                {isTournamentScheduled(tournament)
                  ? `${tournament.date} · ${tournament.startTime}`
                  : t.organizer.wizard.startTimeOpenBadge}
              </Badge>
              <Badge tone="neutral">
                {tournament.confirmedTeamsCount} / {tournament.maxTeams}{' '}
                {t.registrationStatuses.CONFIRMED}
              </Badge>
              {tournament.schedulePublished && (
                <Badge tone="primary">
                  {t.organizer.schedulePublishedBadge}
                </Badge>
              )}
            </>
          }
          actions={
            <Inline gap={2} wrap>
              <Link
                to={`/demo?eventId=${encodeURIComponent(event.id)}&tournamentId=${encodeURIComponent(tournament.id)}`}
              >
                <Button variant="secondary" size="sm">
                  {t.demo.launchFromOrganizerBtn}
                </Button>
              </Link>
              {tournament.schedulePublished && (
                <Link to={`/tournaments/${tournament.id}`}>
                  <Button variant="secondary" size="sm">
                    {t.common.viewLive}
                  </Button>
                </Link>
              )}
            </Inline>
          }
        />

        {actionError && <Alert tone="danger">{actionError}</Alert>}

        <Tabs
          activeId={activeTab}
          onChange={setTab}
          items={[
            {
              id: 'registrations',
              label: t.fields.registrations,
              count: registrations.filter((r) => r.status !== 'CANCELLED')
                .length,
            },
            ...(showPlayersTab
              ? [{ id: 'players' as const, label: t.fields.playerLists }]
              : []),
            { id: 'format', label: t.organizer.tTabFormat },
            { id: 'schedule', label: t.organizer.tTabSchedule },
            { id: 'rules', label: t.organizer.tTabRules },
            ...(showMatchdayTab
              ? [{ id: 'matchday' as const, label: t.organizer.tTabMatchday }]
              : []),
          ]}
        />

        <RegistrationsTab
          tournament={tournament}
          list={{ items: registrations, isLoading: registrationsLoading }}
          statusFlags={{
            isFull: model.isFull,
            hasStarted: model.hasStarted,
            capacityFullMsg: model.capacityFullMsg,
          }}
          mutations={{
            registration: model.registrationActions,
            manualAdd: model.manualAdd,
          }}
          active={activeTab === 'registrations'}
        />
        {showPlayersTab && activeTab === 'players' && (
          <PlayerListsTab
            event={event}
            tournament={tournament}
            registrations={registrations}
            tournamentUpdate={{
              hasStarted: model.hasStarted,
              isUpdating: model.isUpdatingTournament,
              onUpdate: model.onUpdateTournament,
            }}
            purge={model.purge}
          />
        )}
        {activeTab === 'format' && (
          <FormatTab
            tournament={tournament}
            hasStarted={model.hasStarted}
            isUpdating={model.isUpdatingTournament}
            onUpdateTournament={model.onUpdateTournament}
            ruleTemplates={model.ruleTemplates}
          />
        )}
        {activeTab === 'schedule' && (
          <ScheduleTab
            tournament={tournament}
            hasStarted={model.hasStarted}
            previewSchedule={model.previewSchedule}
            resolvedMatches={model.resolvedMatches}
            actions={model.scheduleActions}
          />
        )}
        {activeTab === 'rules' && (
          <RulesTab
            tournament={tournament}
            isUpdating={model.isUpdatingTournament}
            onUpdateTournament={model.onUpdateTournament}
          />
        )}
        {showMatchdayTab && (
          <MatchdayTab
            tournament={tournament}
            registrations={registrations}
            projection={{
              resolvedMatches: model.resolvedMatches,
              standings: model.standings,
            }}
            actions={model.matchdayActions}
            active={activeTab === 'matchday'}
          />
        )}
      </Stack>
    </Container>
  );
}
