import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HttpApiError } from '../../api/client';
import {
  useCancelTournament,
  useDeleteTournament,
  useEventTournamentRegistrations,
  useOrganizerEventSurvey,
} from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import { CancellationConfirmDialog } from '../../components/domain/CancellationConfirmDialog';
import type { WorkspaceTab } from './EventWorkspace';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  Stack,
  Text,
  useToast,
} from '../../components/ui';
import type {
  ApiRegistrationDto,
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../api/types';
import { buildEventOverviewDashboard } from './overview/overviewDashboardModel';
import { OverviewKpiStrip } from './overview/OverviewKpiStrip';
import { OverviewActionQueue } from './overview/OverviewActionQueue';
import { OverviewReadinessTable } from './overview/OverviewReadinessTable';

export function OverviewTab({
  event,
  onSelectSection,
}: {
  event: OrganizerEventDetailDto;
  onSelectSection: (section: WorkspaceTab) => void;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const deleteTournament = useDeleteTournament(event.id);
  const cancelTournament = useCancelTournament(event.id);
  const [deleteTarget, setDeleteTarget] =
    useState<OrganizerTournamentDto | null>(null);
  const [cancelTarget, setCancelTarget] =
    useState<OrganizerTournamentDto | null>(null);

  const activeTournaments = useMemo(
    () =>
      event.tournaments.filter(
        (tour) => tour.registrationStatus !== 'CANCELLED',
      ),
    [event.tournaments],
  );
  const registrationTourIds = useMemo(
    () => (event.published ? event.tournaments.map((tour) => tour.id) : []),
    [event.published, event.tournaments],
  );
  const registrationQueries = useEventTournamentRegistrations(registrationTourIds);

  const allFinished =
    event.published &&
    !event.cancelled &&
    activeTournaments.length > 0 &&
    activeTournaments.every((tour) => tour.registrationStatus === 'FINISHED');
  const surveyQuery = useOrganizerEventSurvey(event.id, allFinished);

  const registrationsByTournament = useMemo(() => {
    const map: Record<string, ApiRegistrationDto[] | undefined> = {};
    registrationTourIds.forEach((id, index) => {
      map[id] = registrationQueries[index]?.data;
    });
    return map;
  }, [registrationTourIds, registrationQueries]);

  const dashboard = useMemo(
    () =>
      buildEventOverviewDashboard({
        event,
        registrationsByTournament,
        survey: surveyQuery.data,
      }),
    [event, registrationsByTournament, surveyQuery.data],
  );

  if (event.tournaments.length === 0) {
    return (
      <EmptyState
        title={t.organizer.wizard.emptyTournamentsTitle}
        description={t.organizer.wizard.emptyTournamentsDesc}
        action={
          !event.published ? (
            <Link to={`/organizer/events/${event.id}/tournaments/new`}>
              <Button variant="primary">
                {t.organizer.wizard.addFirstTournamentBtn}
              </Button>
            </Link>
          ) : undefined
        }
      />
    );
  }

  return (
    <Stack gap={4} data-testid="event-overview-dashboard">
      <OverviewKpiStrip phase={dashboard.phase} kpis={dashboard.kpis} />

      <OverviewActionQueue
        event={event}
        items={dashboard.actionItems}
        onSelectSection={onSelectSection}
      />

      <OverviewReadinessTable
        event={event}
        rows={dashboard.rows}
        onRequestDelete={(tour) => {
          deleteTournament.reset();
          setDeleteTarget(tour);
        }}
        onRequestCancel={(tour) => {
          cancelTournament.reset();
          setCancelTarget(tour);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        busy={deleteTournament.isPending}
        title={t.organizer.deleteTournamentConfirmTitle}
        confirm={{
          label: t.actions.delete,
          onConfirm: () => {
            if (!deleteTarget) return;
            deleteTournament.mutate(deleteTarget.id, {
              onSuccess: () => {
                setDeleteTarget(null);
                notifySuccess(t.common.changesSaved);
              },
            });
          },
        }}
        cancelLabel={t.actions.cancel}
        error={
          deleteTournament.error
            ? deleteTournament.error instanceof HttpApiError
              ? deleteTournament.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setDeleteTarget(null)}
      >
        <Text size="sm">
          {t.organizer.deleteTournamentConfirmBody.replace(
            '{name}',
            deleteTarget ? formatTournamentLabel(deleteTarget, t) : '',
          )}
        </Text>
      </ConfirmDialog>

      {cancelTarget && (() => {
        const targetRegs = registrationsByTournament[cancelTarget.id] ?? [];
        const activeCount = targetRegs.filter(
          (r) => r.status !== 'CANCELLED' && r.status !== 'NO_SHOW',
        ).length;
        const paidCount = targetRegs.filter((r) => r.status === 'PAID').length;
        const displayActiveCount =
          targetRegs.length > 0
            ? activeCount
            : cancelTarget.confirmedTeamsCount +
              (cancelTarget.pendingRegistrationsCount ?? 0) +
              (cancelTarget.waitlistedRegistrationsCount ?? 0);
        return (
          <CancellationConfirmDialog
            open={Boolean(cancelTarget)}
            copy={{
              title: t.organizer.cancelTournamentConfirmTitle,
              body: t.organizer.cancelTournamentConfirmBody
                .replace('{name}', formatTournamentLabel(cancelTarget, t))
                .replace('{registrations}', String(displayActiveCount)),
              confirmLabel: t.organizer.cancelTournamentBtn,
              cancelLabel: t.actions.cancel,
              reasonLabel: t.organizer.cancellationReasonLabel,
              reasonPlaceholder: t.organizer.cancellationReasonPlaceholder,
              warningText:
                cancelTarget.registrationStatus === 'LIVE'
                  ? t.organizer.cancelTournamentLiveWarning
                  : undefined,
              refundsNote:
                paidCount > 0
                  ? t.organizer.cancelTournamentRefundsNote.replace(
                      '{count}',
                      String(paidCount),
                    )
                  : undefined,
            }}
            state={{
              busy: cancelTournament.isPending,
              error: cancelTournament.error
                ? cancelTournament.error instanceof HttpApiError
                  ? cancelTournament.error.message
                  : t.common.actionFailed
                : null,
            }}
            onConfirm={(reason) => {
              cancelTournament.mutate(
                { tournamentId: cancelTarget.id, reason },
                {
                  onSuccess: (res) => {
                    setCancelTarget(null);
                    notifySuccess(
                      t.organizer.cancelTournamentSuccess.replace(
                        '{notified}',
                        String(res.notifiedRecipientsCount),
                      ),
                    );
                  },
                },
              );
            }}
            onClose={() => setCancelTarget(null)}
          />
        );
      })()}
    </Stack>
  );
}
