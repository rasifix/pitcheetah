import { Link } from 'react-router-dom';
import { canCancelTournament } from '@pitcheetah/shared/domain/sfv';
import type {
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../../api/types';
import {
  formatDurationHoursMinutes,
  formatTournamentLabel,
} from '../../../components/domain/formatHelpers';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Stack,
  Text,
} from '../../../components/ui';
import type { TournamentReadinessRow } from './overviewDashboardModel';
import styles from './OverviewDashboard.module.css';

export interface OverviewReadinessTableProps {
  event: OrganizerEventDetailDto;
  rows: TournamentReadinessRow[];
  onRequestDelete: (tournament: OrganizerTournamentDto) => void;
  onRequestCancel: (tournament: OrganizerTournamentDto) => void;
}

export function OverviewReadinessTable({
  event,
  rows,
  onRequestDelete,
  onRequestCancel,
}: OverviewReadinessTableProps) {
  const { t } = useI18n();
  const mx = t.dashboard.matrix;

  return (
    <Card data-testid="overview-readiness-table">
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {mx.title}
        </Text>
        {!event.published && !event.cancelled && (
          <Link to={`/organizer/events/${event.id}/tournaments/new`}>
            <Button variant="primary" size="sm">
              {t.organizer.addTournamentBtn}
            </Button>
          </Link>
        )}
      </CardHeader>
      <CardBody compact>
        <div className={styles.tableWrap}>
          <table className={styles.matrixTable}>
            <thead>
              <tr>
                <th>{mx.colTournament}</th>
                <th>{mx.colTime}</th>
                <th>{mx.colTeams}</th>
                <th>{mx.colPayments}</th>
                <th>{mx.colRosters}</th>
                <th>{mx.colSchedule}</th>
                <th className={styles.actionsCell}>{mx.colActions}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const { tournament: tour } = row;
                const presenceText = formatDurationHoursMinutes(
                  row.guidelines.maxPresenceMinutes,
                );
                const scheduleBadge =
                  tour.registrationStatus === 'CANCELLED' ? (
                    <Badge tone="danger">{mx.scheduleCancelled}</Badge>
                  ) : tour.registrationStatus === 'LIVE' ? (
                    <Badge tone="danger">{mx.scheduleLive}</Badge>
                  ) : tour.registrationStatus === 'FINISHED' ? (
                    <Badge tone="neutral">{mx.scheduleFinished}</Badge>
                  ) : tour.schedulePublished ? (
                    <Badge tone="success">{mx.schedulePublished}</Badge>
                  ) : (
                    <Badge tone="warning">{mx.scheduleDraft}</Badge>
                  );

                return (
                  <tr key={tour.id}>
                    <td>
                      <Stack gap={1}>
                        <Link
                          to={`/organizer/events/${event.id}/tournaments/${tour.id}`}
                          className={styles.tournamentLink}
                        >
                          {formatTournamentLabel(tour, t)}
                        </Link>
                        {row.guidelines.hasWarning && (
                          <Inline gap={1} wrap>
                            {row.guidelines.isPlayTimeTooShort && (
                              <Badge tone="warning">
                                {t.organizer.timeGuidelines.minPlayTimeShortBadge.replace(
                                  '{min}',
                                  String(row.guidelines.minPlayTimeMinutes),
                                )}
                              </Badge>
                            )}
                            {row.guidelines.isPresenceTimeTooLong && (
                              <Badge tone="warning">
                                {t.organizer.timeGuidelines.maxPresenceLongBadge.replace(
                                  '{presence}',
                                  presenceText,
                                )}
                              </Badge>
                            )}
                          </Inline>
                        )}
                      </Stack>
                    </td>
                    <td className={styles.mono}>
                      {row.scheduled ? (
                        `${tour.date} ${tour.startTime}`
                      ) : (
                        <Badge tone="neutral">
                          {t.organizer.wizard.startTimeOpenBadge}
                        </Badge>
                      )}
                    </td>
                    <td className={styles.mono}>
                      <Inline gap={1} align="center" wrap>
                        <span>
                          {row.confirmedCount}/{row.maxTeams}
                        </span>
                        {row.pendingCount > 0 && (
                          <Badge tone="warning">+{row.pendingCount}</Badge>
                        )}
                      </Inline>
                    </td>
                    <td className={styles.mono}>
                      {!row.hasEntryFee ? (
                        mx.notRequired
                      ) : row.unpaidCount === 0 && row.confirmedCount > 0 ? (
                        <Badge tone="success">
                          {mx.paidRatio
                            .replace('{paid}', String(row.paidCount))
                            .replace('{total}', String(row.confirmedCount))}
                        </Badge>
                      ) : (
                        <Badge tone={row.unpaidCount > 0 ? 'warning' : 'neutral'}>
                          {mx.paidRatio
                            .replace('{paid}', String(row.paidCount))
                            .replace('{total}', String(row.confirmedCount))}
                        </Badge>
                      )}
                    </td>
                    <td className={styles.mono}>
                      {!row.rosterRequired ? (
                        mx.notRequired
                      ) : (
                        <Inline gap={1} align="center" wrap>
                          <span>
                            {mx.rosterRatio
                              .replace('{submitted}', String(row.rosterSubmittedCount))
                              .replace('{total}', String(row.confirmedCount))}
                          </span>
                          {row.rosterMissingCount > 0 && (
                            <Badge tone="warning">
                              {mx.rosterMissingTag.replace(
                                '{count}',
                                String(row.rosterMissingCount),
                              )}
                            </Badge>
                          )}
                          {row.rosterWarningCount > 0 && (
                            <Badge tone="danger">
                              {mx.rosterWarningTag.replace(
                                '{count}',
                                String(row.rosterWarningCount),
                              )}
                            </Badge>
                          )}
                        </Inline>
                      )}
                    </td>
                    <td>{scheduleBadge}</td>
                    <td className={styles.actionsCell}>
                      <Inline gap={1} justify="end" wrap>
                        {!event.published && !event.cancelled && (
                          <>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => onRequestDelete(tour)}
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
                        {event.published && canCancelTournament(event, tour) && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => onRequestCancel(tour)}
                          >
                            {t.organizer.cancelTournamentShortBtn}
                          </Button>
                        )}
                        <Link
                          to={`/organizer/events/${event.id}/tournaments/${tour.id}`}
                        >
                          <Button variant="ghost" size="sm">
                            {mx.openBtn}
                          </Button>
                        </Link>
                      </Inline>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}
