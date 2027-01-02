import { Link } from 'react-router-dom';
import type { PublicEventSnapshotDto, PublicTournamentSummaryDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import { Badge, Button, Inline } from '../../components/ui';

export interface EventRegistrationWindowState {
  isOpen: boolean;
  deadlinePassed: boolean;
  opensAt?: PublicEventSnapshotDto['registrationOpensAt'];
  closesAt?: PublicEventSnapshotDto['registrationClosesAt'];
}

export function EventTournamentActions({
  eventId,
  tournament,
  registrationWindow,
}: {
  eventId: string;
  tournament: PublicTournamentSummaryDto;
  registrationWindow: EventRegistrationWindowState;
}) {
  const { t } = useI18n();
  const isCancelled =
    Boolean(tournament.cancelled) ||
    tournament.registrationStatus === 'CANCELLED';

  return (
    <Inline gap={2} wrap>
      {!isCancelled &&
        tournament.registrationOpen &&
        !tournament.schedulePublished &&
        (registrationWindow.isOpen ? (
          <Link to={`/events/${eventId}/register?tournament=${tournament.id}`}>
            <Button variant="primary" size="sm">
              {t.directory.registerShort}
            </Button>
          </Link>
        ) : registrationWindow.deadlinePassed ? (
          <Badge tone="neutral">
            {registrationWindow.closesAt
              ? `${t.registration.closedNotice} ${registrationWindow.closesAt.replace('T', ' ').slice(0, 16)}`
              : t.registration.closedWithoutDeadline}
          </Badge>
        ) : (
          <Badge tone="neutral">
            {t.fields.registrationOpensAt}{' '}
            {registrationWindow.opensAt?.replace('T', ' ').slice(0, 16)}
          </Badge>
        ))}
      {tournament.schedulePublished && (
        <Link to={`/tournaments/${tournament.id}`}>
          <Button
            variant={tournament.registrationStatus === 'LIVE' ? 'primary' : 'secondary'}
            size="sm"
          >
            {tournament.registrationStatus === 'LIVE'
              ? t.common.viewLive
              : tournament.registrationStatus === 'FINISHED'
                ? tournament.showScoresPublicly
                  ? t.fields.standings
                  : t.fields.schedule
                : t.fields.schedule}
          </Button>
        </Link>
      )}
    </Inline>
  );
}
