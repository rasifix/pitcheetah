import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Container,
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
import { ScheduleTab } from './ScheduleTab';
import { RulesAndControlTab } from './RulesAndControlTab';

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
  const { t, s2 } = useI18n();
  const model = useTournamentManagement(event, tournament);
  const { actionError } = model;
  const [tab, setTab] = useState<
    'registrations' | 'players' | 'schedule' | 'rules'
  >('registrations');
  return (
    <Container size="lg">
      <Stack gap={5}>
        <PageHeader
          backTo={`/organizer/events/${event.id}`}
          backLabel={event.name}
          eyebrow={`${event.name} · ${t.categories[tournament.sfvCategory]}`}
          title={tournament.customName}
          meta={
            <>
              <Badge tone="neutral">
                {isTournamentScheduled(tournament)
                  ? `${tournament.date} · ${tournament.startTime}`
                  : s2.organizer.wizard.startTimeOpenBadge}
              </Badge>
              <Badge tone="neutral">
                {tournament.confirmedTeamsCount} / {tournament.maxTeams}{' '}
                {s2.regStatus.CONFIRMED}
              </Badge>
              {tournament.schedulePublished && (
                <Badge tone="primary">
                  {s2.organizer.schedulePublishedBadge}
                </Badge>
              )}
            </>
          }
          actions={
            tournament.schedulePublished ? (
              <Link to={`/tournaments/${tournament.id}`}>
                <Button variant="secondary" size="sm">
                  {t.common.viewLive}
                </Button>
              </Link>
            ) : undefined
          }
        />

        {actionError && <Alert tone="danger">{actionError}</Alert>}

        <Tabs
          activeId={tab}
          onChange={setTab}
          items={[
            {
              id: 'registrations',
              label: s2.organizer.tTabRegistrations,
              count: registrations.filter((r) => r.status !== 'CANCELLED')
                .length,
            },
            { id: 'players', label: s2.organizer.tTabPlayers },
            { id: 'schedule', label: s2.organizer.tTabSchedule },
            { id: 'rules', label: s2.organizer.tTabRulesMatchday },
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
          active={tab === 'registrations'}
        />
        {tab === 'players' && (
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
        {tab === 'schedule' && (
          <ScheduleTab
            event={event}
            tournament={tournament}
            hasStarted={model.hasStarted}
            generateSchedule={model.generateSchedule}
            publishSchedule={model.publishSchedule}
            replaceGroups={model.replaceGroups}
            updateTournament={model.updateTournament}
            previewSchedule={model.previewSchedule}
            resolvedMatches={model.resolvedMatches}
            handleApiError={model.handleApiError}
          />
        )}
        <RulesAndControlTab
          tournament={tournament}
          registrations={registrations}
          updateReg={model.updateReg}
          overrideMatch={model.overrideMatch}
          handleApiError={model.handleApiError}
          resolvedMatches={model.resolvedMatches}
          updateGroupOrder={model.updateGroupOrder}
          updateTournament={model.updateTournament}
          standings={model.standings}
          active={tab === 'rules'}
        />
      </Stack>
    </Container>
  );
}
