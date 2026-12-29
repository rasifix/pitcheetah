import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import { evaluateTournamentTimeGuidelines } from '@pitcheetah/shared/domain/schedule';
import { HttpApiError } from '../../api/client';
import { useDeleteTournament } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  formatDurationHoursMinutes,
  formatTournamentLabel,
} from '../../components/domain/formatHelpers';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  ConfirmDialog,
  EmptyState,
  Inline,
  Stack,
  Text,
  useToast,
} from '../../components/ui';
import type { OrganizerEventDetailDto, OrganizerTournamentDto } from '../../api/types';

export function OverviewTab({
  event,
  unscheduledCount,
  onOpenPlanner,
}: {
  event: OrganizerEventDetailDto;
  unscheduledCount: number;
  onOpenPlanner: () => void;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const deleteTournament = useDeleteTournament(event.id);
  const [deleteTarget, setDeleteTarget] =
    useState<OrganizerTournamentDto | null>(null);

  return (
    <Stack gap={4}>
      {event.tournaments.length === 0 ? (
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
      ) : (
        <>
          {(!event.published || unscheduledCount > 0) && (
            <Inline justify="end" gap={2} wrap>
              {unscheduledCount > 0 && (
                <Button variant="secondary" size="sm" onClick={onOpenPlanner}>
                  {t.organizer.wizard.openPlannerBtn}
                </Button>
              )}
              {!event.published && (
                <Link to={`/organizer/events/${event.id}/tournaments/new`}>
                  <Button variant="primary" size="sm">
                    {t.organizer.addTournamentBtn}
                  </Button>
                </Link>
              )}
            </Inline>
          )}

          {unscheduledCount > 0 && (
            <Alert tone="info">
              <Inline justify="between" align="center" wrap gap={3}>
                <span>
                  {t.organizer.wizard.unscheduledBanner.replace(
                    '{count}',
                    String(unscheduledCount),
                  )}
                </span>
                <Button variant="primary" size="sm" onClick={onOpenPlanner}>
                  {t.organizer.wizard.openPlannerBtn}
                </Button>
              </Inline>
            </Alert>
          )}

          {event.tournaments.some(
            (tour) => evaluateTournamentTimeGuidelines(tour).hasWarning,
          ) && (
            <Alert tone="warning">
              {t.organizer.timeGuidelines.overviewWarningBanner}
            </Alert>
          )}

          {event.tournaments.map((tour) => {
            const pendingCount = tour.pendingRegistrationsCount ?? 0;
            const waitlistCount = tour.waitlistedRegistrationsCount ?? 0;
            const guidelines = evaluateTournamentTimeGuidelines(tour);
            const presenceText = formatDurationHoursMinutes(
              guidelines.maxPresenceMinutes,
            );
            return (
              <Card key={tour.id} interactive>
                <CardBody>
                  <Inline justify="between" wrap gap={4}>
                    <Stack gap={1}>
                      <Inline gap={2} wrap>
                        <Text as="h3" size="lg" weight="bold">
                          {formatTournamentLabel(tour, t)}
                        </Text>
                        {tour.schedulePublished && (
                          <Badge tone="primary">
                            {t.organizer.schedulePublishedBadge}
                          </Badge>
                        )}
                        {!isTournamentScheduled(tour) && (
                          <Badge tone="neutral">
                            {t.organizer.wizard.startTimeOpenBadge}
                          </Badge>
                        )}
                        {guidelines.isPlayTimeTooShort && (
                          <Badge tone="warning">
                            {t.organizer.timeGuidelines.minPlayTimeShortBadge.replace(
                              '{min}',
                              String(guidelines.minPlayTimeMinutes),
                            )}
                          </Badge>
                        )}
                        {guidelines.isPresenceTimeTooLong && (
                          <Badge tone="warning">
                            {t.organizer.timeGuidelines.maxPresenceLongBadge.replace(
                              '{presence}',
                              presenceText,
                            )}
                          </Badge>
                        )}
                      </Inline>
                      <Text size="sm" tone="muted" tabular>
                        {isTournamentScheduled(tour)
                          ? `${tour.date} · ${tour.startTime}`
                          : t.organizer.wizard.startTimeOpenBadge}{' '}
                        · {tour.playersOnPitch} · {tour.confirmedTeamsCount}/
                        {tour.maxTeams} {t.registrationStatuses.CONFIRMED}
                        {pendingCount > 0
                          ? ` · ${pendingCount} ${t.registrationStatuses.PENDING}`
                          : ''}
                        {waitlistCount > 0
                          ? ` · ${waitlistCount} ${t.registrationStatuses.WAITLISTED}`
                          : ''}
                      </Text>
                      <Text size="xs" tone="subtle" tabular>
                        {t.organizer.timeGuidelines.summaryStats
                          .replace(
                            '{min}',
                            String(guidelines.minPlayTimeMinutes),
                          )
                          .replace('{presence}', presenceText)}
                      </Text>
                    </Stack>

                    <Inline gap={2} wrap>
                      {!event.published && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              deleteTournament.reset();
                              setDeleteTarget(tour);
                            }}
                          >
                            {t.actions.delete}
                          </Button>
                          <Link
                            to={`/organizer/events/${event.id}/tournaments/new?template=${tour.id}`}
                          >
                            <Button variant="secondary" size="sm">
                              {t.organizer.duplicateTournamentBtn}
                            </Button>
                          </Link>
                        </>
                      )}
                      <Link
                        to={`/organizer/events/${event.id}/tournaments/${tour.id}`}
                      >
                        <Button variant="primary" size="sm">
                          {t.organizer.manageTournament}
                        </Button>
                      </Link>
                    </Inline>
                  </Inline>
                </CardBody>
              </Card>
            );
          })}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        busy={deleteTournament.isPending}
        title={t.organizer.deleteTournamentConfirmTitle}
        confirm={{ label: t.actions.delete, onConfirm: () => {
          if (!deleteTarget) return;
          deleteTournament.mutate(deleteTarget.id, {
            onSuccess: () => {
              setDeleteTarget(null);
              notifySuccess(t.common.changesSaved);
            },
          });
        } }}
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
    </Stack>
  );
}
