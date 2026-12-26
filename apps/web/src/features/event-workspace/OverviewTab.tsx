import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import { evaluateTournamentTimeGuidelines } from '@pitcheetah/shared/domain/schedule';
import { HttpApiError } from '../../api/client';
import { useDeleteTournament } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { formatDurationHoursMinutes } from '../../components/domain/formatHelpers';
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
  const { t, s2 } = useI18n();
  const deleteTournament = useDeleteTournament(event.id);
  const [deleteTarget, setDeleteTarget] =
    useState<OrganizerTournamentDto | null>(null);

  return (
    <Stack gap={4}>
      {event.tournaments.length === 0 ? (
        <EmptyState
          title={s2.organizer.wizard.emptyTournamentsTitle}
          description={s2.organizer.wizard.emptyTournamentsDesc}
          action={
            !event.published ? (
              <Link to={`/organizer/events/${event.id}/tournaments/new`}>
                <Button variant="primary">
                  {s2.organizer.wizard.addFirstTournamentBtn}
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
                  {s2.organizer.wizard.openPlannerBtn}
                </Button>
              )}
              {!event.published && (
                <Link to={`/organizer/events/${event.id}/tournaments/new`}>
                  <Button variant="primary" size="sm">
                    {s2.organizer.addTournamentBtn}
                  </Button>
                </Link>
              )}
            </Inline>
          )}

          {unscheduledCount > 0 && (
            <Alert tone="info">
              <Inline justify="between" align="center" wrap gap={3}>
                <span>
                  {s2.organizer.wizard.unscheduledBanner.replace(
                    '{count}',
                    String(unscheduledCount),
                  )}
                </span>
                <Button variant="primary" size="sm" onClick={onOpenPlanner}>
                  {s2.organizer.wizard.openPlannerBtn}
                </Button>
              </Inline>
            </Alert>
          )}

          {event.tournaments.some(
            (tour) => evaluateTournamentTimeGuidelines(tour).hasWarning,
          ) && (
            <Alert tone="warning">
              {s2.organizer.timeGuidelines.overviewWarningBanner}
            </Alert>
          )}

          {event.tournaments.map((tour) => {
            const pendingCount = tour.pendingRegistrationsCount ?? 0;
            const waitlistCount = tour.waitlistedRegistrationsCount ?? 0;
            const guidelines = evaluateTournamentTimeGuidelines(tour);
            const presenceText = formatDurationHoursMinutes(
              guidelines.maxPresenceMinutes,
            );
            const tg = s2.organizer.timeGuidelines;
            return (
              <Card key={tour.id} interactive>
                <CardBody>
                  <Inline justify="between" wrap gap={4}>
                    <Stack gap={1}>
                      <Inline gap={2} wrap>
                        <Text as="h3" size="lg" weight="bold">
                          {tour.customName}
                        </Text>
                        <Badge tone="category">
                          {t.categories[tour.sfvCategory]}
                        </Badge>
                        {tour.schedulePublished && (
                          <Badge tone="primary">
                            {s2.organizer.schedulePublishedBadge}
                          </Badge>
                        )}
                        {!isTournamentScheduled(tour) && (
                          <Badge tone="neutral">
                            {s2.organizer.wizard.startTimeOpenBadge}
                          </Badge>
                        )}
                        {guidelines.isPlayTimeTooShort && (
                          <Badge tone="warning">
                            {tg.minPlayTimeShortBadge.replace(
                              '{min}',
                              String(guidelines.minPlayTimeMinutes),
                            )}
                          </Badge>
                        )}
                        {guidelines.isPresenceTimeTooLong && (
                          <Badge tone="warning">
                            {tg.maxPresenceLongBadge.replace(
                              '{presence}',
                              presenceText,
                            )}
                          </Badge>
                        )}
                      </Inline>
                      <Text size="sm" tone="muted" tabular>
                        {isTournamentScheduled(tour)
                          ? `${tour.date} · ${tour.startTime}`
                          : s2.organizer.wizard.startTimeOpenBadge}{' '}
                        · {tour.playersOnPitch} · {tour.confirmedTeamsCount}/
                        {tour.maxTeams} {s2.regStatus.CONFIRMED}
                        {pendingCount > 0
                          ? ` · ${pendingCount} ${s2.regStatus.PENDING}`
                          : ''}
                        {waitlistCount > 0
                          ? ` · ${waitlistCount} ${s2.regStatus.WAITLISTED}`
                          : ''}
                      </Text>
                      <Text size="xs" tone="subtle" tabular>
                        {tg.summaryStats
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
                            {s2.organizer.deleteTournamentBtn}
                          </Button>
                          <Link
                            to={`/organizer/events/${event.id}/tournaments/new?template=${tour.id}`}
                          >
                            <Button variant="secondary" size="sm">
                              {s2.organizer.duplicateTournamentBtn}
                            </Button>
                          </Link>
                        </>
                      )}
                      <Link
                        to={`/organizer/events/${event.id}/tournaments/${tour.id}`}
                      >
                        <Button variant="primary" size="sm">
                          {s2.organizer.manageTournament}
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
        title={s2.organizer.deleteTournamentConfirmTitle}
        confirmLabel={s2.organizer.deleteTournamentBtn}
        cancelLabel={t.common.cancel}
        error={
          deleteTournament.error
            ? deleteTournament.error instanceof HttpApiError
              ? deleteTournament.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteTournament.mutate(deleteTarget.id, {
            onSuccess: () => setDeleteTarget(null),
          });
        }}
      >
        <Text size="sm">
          {s2.organizer.deleteTournamentConfirmBody.replace(
            '{name}',
            deleteTarget?.customName ?? '',
          )}
        </Text>
      </ConfirmDialog>
    </Stack>
  );
}
