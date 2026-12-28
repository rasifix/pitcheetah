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
          backTo={`/organizer/events/${event.id}`}
          backLabel={event.name}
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
          isFull={model.isFull}
          updateReg={model.updateReg}
          handleApiError={model.handleApiError}
          tournament={tournament}
          hasStarted={model.hasStarted}
          registrations={registrations}
          registrationsLoading={registrationsLoading}
          capacityFullMsg={model.capacityFullMsg}
          addManualReg={model.addManualReg}
          active={activeTab === 'registrations'}
        />
        {showPlayersTab && activeTab === 'players' && (
          <PlayerListsTab
            event={event}
            tournament={tournament}
            registrations={registrations}
            hasStarted={model.hasStarted}
            updateTournament={model.updateTournament}
            purgePlayerLists={model.purgePlayerLists}
            handleApiError={model.handleApiError}
          />
        )}
        {activeTab === 'format' && (
          <FormatTab
            tournament={tournament}
            hasStarted={model.hasStarted}
            updateTournament={model.updateTournament}
            handleApiError={model.handleApiError}
            ruleTemplates={model.ruleTemplates}
          />
        )}
        {activeTab === 'schedule' && (
          <ScheduleTab
            tournament={tournament}
            hasStarted={model.hasStarted}
            generateSchedule={model.generateSchedule}
            publishSchedule={model.publishSchedule}
            replaceGroups={model.replaceGroups}
            previewSchedule={model.previewSchedule}
            resolvedMatches={model.resolvedMatches}
            handleApiError={model.handleApiError}
          />
        )}
        {activeTab === 'rules' && (
          <RulesTab
            tournament={tournament}
            updateTournament={model.updateTournament}
            handleApiError={model.handleApiError}
          />
        )}
        {showMatchdayTab && (
          <MatchdayTab
            tournament={tournament}
            registrations={registrations}
            updateReg={model.updateReg}
            overrideMatch={model.overrideMatch}
            handleApiError={model.handleApiError}
            resolvedMatches={model.resolvedMatches}
            updateGroupOrder={model.updateGroupOrder}
            standings={model.standings}
            active={activeTab === 'matchday'}
          />
        )}
      </Stack>
    </Container>
  );
}
