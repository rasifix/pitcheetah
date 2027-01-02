import { Link, useSearchParams } from 'react-router-dom';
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
import { TournamentCancelButton } from './TournamentCancelButton';

type TournamentManageTab =
  | 'registrations'
  | 'players'
  | 'format'
  | 'schedule'
  | 'rules'
  | 'matchday';

function parseTournamentManageTab(value: string | null): TournamentManageTab {
  switch (value) {
    case 'players':
    case 'format':
    case 'schedule':
    case 'rules':
    case 'matchday':
      return value;
    default:
      return 'registrations';
  }
}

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
  const [searchParams, setSearchParams] = useSearchParams();
  const model = useTournamentManagement(event, tournament);
  const { actionError } = model;
  const isCancelled =
    Boolean(event.cancelled) ||
    Boolean(tournament.cancelled) ||
    tournament.registrationStatus === 'CANCELLED';
  const cancellationReason =
    tournament.cancellationReason ?? event.cancellationReason;
  const tab = parseTournamentManageTab(searchParams.get('tab'));
  const showPlayersTab = tournament.playerListRequired;
  const showMatchdayTab = isTournamentMatchdayVisible(tournament);
  const activeTab =
    !showPlayersTab && tab === 'players'
      ? 'registrations'
      : !showMatchdayTab && tab === 'matchday'
        ? 'rules'
        : tab;
  const handleTabChange = (next: TournamentManageTab) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'registrations') params.delete('tab');
    else params.set('tab', next);
    setSearchParams(params, { replace: true });
  };
  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="lg"
        breadcrumbs={[
          { to: '/organizer', label: t.organizer.dashboardTitle },
          { to: `/organizer/events/${event.id}`, label: event.name },
        ]}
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
            {isCancelled ? (
              <Badge tone="danger">{t.common.cancelled}</Badge>
            ) : (
              tournament.schedulePublished && (
                <Badge tone="primary">
                  {t.organizer.schedulePublishedBadge}
                </Badge>
              )
            )}
          </>
        }
        actions={
          <Inline gap={2} wrap>
            <TournamentCancelButton
              event={event}
              tournament={tournament}
              registrations={registrations}
            />
            {!isCancelled && (
              <Link
                to={`/demo?eventId=${encodeURIComponent(event.id)}&tournamentId=${encodeURIComponent(tournament.id)}`}
              >
                <Button variant="secondary" size="sm">
                  {t.demo.launchFromOrganizerBtn}
                </Button>
              </Link>
            )}
            {(tournament.schedulePublished || isCancelled) && event.published && (
              <Link to={`/tournaments/${tournament.id}`}>
                <Button variant="secondary" size="sm">
                  {t.common.viewLive}
                </Button>
              </Link>
            )}
          </Inline>
        }
      />
      <Container size="lg">
        <Stack gap={5}>
          {isCancelled && (
            <Alert tone="danger" title={t.organizer.tournamentCancelledBannerTitle}>
              {cancellationReason
                ? `${t.organizer.cancellationReasonPrefix}: ${cancellationReason} — `
                : ''}
              {t.organizer.tournamentCancelledBannerDesc}
            </Alert>
          )}
          {actionError && <Alert tone="danger">{actionError}</Alert>}

        <Tabs
          activeId={activeTab}
          onChange={handleTabChange}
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
            isCancelled,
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
    </>
  );
}
