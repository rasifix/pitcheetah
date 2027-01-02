import { Link } from 'react-router-dom';
import { deriveEffectivePublicRegistrationStatus } from '@pitcheetah/shared/domain/sfv';
import type {
  PublicEventSnapshotDto,
  TrainerRegistrationEntryDto,
} from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  formatEntryFeeChf,
  formatTournamentLabel,
} from '../../components/domain/formatHelpers';
import { Badge, Card, CardBody, Inline, Stack, Text } from '../../components/ui';
import {
  EventTournamentActions,
  type EventRegistrationWindowState,
} from './EventTournamentActions';

export function PublicEventTournamentList({
  event,
  registrationNow,
  registrationWindow,
  myRegsByTournament,
}: {
  event: PublicEventSnapshotDto;
  registrationNow: number;
  registrationWindow: EventRegistrationWindowState;
  myRegsByTournament: Map<string, TrainerRegistrationEntryDto[]>;
}) {
  const { t } = useI18n();

  return (
    <>
      {event.tournaments.map((tour) => {
        const effectiveStatus = deriveEffectivePublicRegistrationStatus(
          event,
          tour,
          new Date(registrationNow),
        );
        const remaining = Math.max(0, tour.maxTeams - tour.confirmedTeamsCount);
        const myRegs = myRegsByTournament.get(tour.id) ?? [];
        const myRegsLabel =
          myRegs.length === 1
            ? t.registration.registeredOneTeamBadge
            : t.registration.registeredMultiTeamsBadge.replace(
                '{count}',
                String(myRegs.length),
              );

        return (
          <Card key={tour.id} interactive>
            <CardBody>
              <Stack gap={3}>
                <Inline justify="between" wrap gap={3}>
                  <Stack gap={1}>
                    <Inline gap={2} wrap>
                      <Text as="h3" size="lg" weight="bold">
                        {formatTournamentLabel(tour, t)}
                      </Text>
                      {effectiveStatus === 'CANCELLED' && (
                        <Badge tone="danger">{t.common.cancelled}</Badge>
                      )}
                      {effectiveStatus === 'LIVE' && (
                        <Badge tone="live">{t.common.live}</Badge>
                      )}
                      {effectiveStatus === 'OPEN' && (
                        <Badge tone="success">
                          {remaining} {t.directory.spotsLeft}
                        </Badge>
                      )}
                      {effectiveStatus === 'WAITLIST' && (
                        <Badge tone="warning">
                          {t.registrationStatuses.WAITLISTED}
                        </Badge>
                      )}
                      {myRegs.length > 0 && (
                        <Link
                          to={`/trainer/registrations/${myRegs[0].registration.id}`}
                          data-testid={`event-trainer-registered-badge-${tour.id}`}
                        >
                          <Badge tone="primary">✓ {myRegsLabel}</Badge>
                        </Link>
                      )}
                    </Inline>
                    <Text size="sm" tone="muted" tabular>
                      {tour.date} · {tour.startTime} · {tour.playersOnPitch} ·{' '}
                      {t.common.maxSquad}: {tour.maxSquadSize} ·{' '}
                      {tour.playTimeMinutes} {t.common.minPlay} /{' '}
                      {tour.pauseMinutes} {t.common.minPause}
                    </Text>
                    <Text size="xs" tone="subtle">
                      {tour.withReferee
                        ? t.fields.withReferee
                        : t.fields.withoutReferee}
                      {formatEntryFeeChf(tour.entryFeeChf)
                        ? ` · ${formatEntryFeeChf(tour.entryFeeChf)}`
                        : ''}
                    </Text>
                    {effectiveStatus === 'CANCELLED' &&
                      (tour.cancellationReason ?? event.cancellationReason) && (
                        <Text size="xs" tone="danger">
                          {t.event.cancellationReasonPrefix}:{' '}
                          {tour.cancellationReason ?? event.cancellationReason}
                        </Text>
                      )}
                  </Stack>

                  <EventTournamentActions
                    eventId={event.id}
                    tournament={tour}
                    registrationWindow={registrationWindow}
                  />
                </Inline>
              </Stack>
            </CardBody>
          </Card>
        );
      })}
    </>
  );
}
