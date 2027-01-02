import {
  failedRead,
  QueryFailure,
  QueryLoading,
  QueryRefreshNotice,
} from '../features/query-feedback';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock, faLocationDot } from '@fortawesome/free-solid-svg-icons';
import { resolvePublicSnapshotMatches } from '../api/projections';
import { useTournamentSnapshot } from '../api/queries';
import type { PublicTournamentSnapshotDto } from '../api/types';
import { deriveEffectivePublicRegistrationStatus } from '@pitcheetah/shared/domain/sfv';
import { PublicTournamentSchedule } from '../features/public-tournament';
import { useRegistrationWindowClock } from '../features/team-registration';
import { TournamentRules } from '../features/regulations';
import { useI18n } from '../i18n/I18nContext';
import {
  formatSlotPlaceholder,
  formatTournamentLabel,
} from '../components/domain/formatHelpers';
import {
  Badge,
  Button,
  Container,
  EmptyState,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';
import styles from './PublicTournamentPage.module.css';

function readSavedTeamFilter(sessionKey: string): string {
  try {
    return window.sessionStorage.getItem(sessionKey) ?? 'ALL';
  } catch {
    return 'ALL';
  }
}

export function PublicTournamentPage() {
  const { tournamentId } = useParams<{ tournamentId: string }>();
  const { t } = useI18n();
  const snapshotQuery = useTournamentSnapshot(tournamentId);
  const snapshot = snapshotQuery.data;

  if (failedRead(snapshotQuery, [404])) return <QueryFailure query={snapshotQuery} />;
  if (snapshotQuery.isLoading) return <QueryLoading />;

  if (!snapshot) {
    return (
      <>
        <PageHeader
          variant="banner"
          containerSize="md"
          breadcrumbs={[{ to: '/', label: t.common.allTournaments }]}
          title={t.common.tournamentNotFound}
        />
        <Container size="md">
          <EmptyState title={t.common.tournamentNotFound} />
        </Container>
      </>
    );
  }

  return (
    <PublicTournamentContent
      key={snapshot.tournament.id}
      snapshot={snapshot}
      refreshNotice={<QueryRefreshNotice query={snapshotQuery} />}
    />
  );
}

function PublicTournamentContent({
  snapshot,
  refreshNotice,
}: {
  snapshot: PublicTournamentSnapshotDto;
  refreshNotice: ReactNode;
}) {
  const { t } = useI18n();
  const { event, tournament } = snapshot;
  const registrationNow = useRegistrationWindowClock(
    event.registrationOpensAt,
    event.registrationClosesAt,
  );
  const sessionKey = `pitcheetah_team_filter_${tournament.id}`;
  const [selectedTeamId, setSelectedTeamId] = useState<string>(() =>
    readSavedTeamFilter(sessionKey),
  );

  const handleSelectedTeamChange = (nextTeamId: string) => {
    setSelectedTeamId(nextTeamId);
    try {
      window.sessionStorage.setItem(sessionKey, nextTeamId);
    } catch {
      // ignore unavailable storage
    }
  };

  const resolvedMatches = useMemo(
    () =>
      resolvePublicSnapshotMatches(snapshot, (slot, groups) =>
        formatSlotPlaceholder(slot, groups, t),
      ),
    [snapshot, t],
  );

  const displayTitle = formatTournamentLabel(tournament, t);
  const effectiveStatus = deriveEffectivePublicRegistrationStatus(
    event,
    tournament,
    new Date(registrationNow),
  );
  const canRegister =
    effectiveStatus === 'OPEN' || effectiveStatus === 'WAITLIST';
  const tournamentForRules = {
    ...tournament,
    rules: snapshot.rules,
  };

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="md"
        breadcrumbs={[
          { to: '/', label: t.common.allTournaments },
          { to: `/events/${event.id}`, label: event.name },
        ]}
        title={displayTitle}
        subtitle={`${event.clubName} · ${event.venue}`}
        actions={
          canRegister ? (
            <Link to={`/events/${event.id}/register?tournament=${tournament.id}`}>
              <Button variant="primary" size="sm">
                {effectiveStatus === 'WAITLIST'
                  ? t.publicTournament.registrationWaitlist
                  : t.publicTournament.registerAction}
              </Button>
            </Link>
          ) : effectiveStatus === 'CANCELLED' ? (
            <Badge tone="danger">{t.common.cancelled}</Badge>
          ) : effectiveStatus !== 'LIVE' && effectiveStatus !== 'FINISHED' ? (
            <Badge tone="neutral">{t.common.closed}</Badge>
          ) : undefined
        }
        meta={
          <>
            <Badge tone="neutral">{tournament.playersOnPitch}</Badge>
            {effectiveStatus === 'LIVE' && (
              <Badge tone="live">{t.common.live}</Badge>
            )}
            {effectiveStatus === 'FINISHED' && (
              <Badge tone="neutral">{t.common.finished}</Badge>
            )}
            <Badge tone="neutral">
              <FontAwesomeIcon icon={faClock} aria-hidden="true" />{' '}
              {tournament.date} · {tournament.startTime}
            </Badge>
            <Badge tone="neutral">
              <FontAwesomeIcon icon={faLocationDot} aria-hidden="true" />{' '}
              {event.venue}
            </Badge>
          </>
        }
      />
      <Container size="md">
        <Stack gap={4}>

        {refreshNotice}

        <PublicTournamentSchedule
          snapshot={snapshot}
          resolvedMatches={resolvedMatches}
          selectedTeamId={selectedTeamId}
          onSelectedTeamChange={handleSelectedTeamChange}
          rulesContent={<TournamentRules tournaments={[tournamentForRules]} />}
        />

        <footer className={styles.footerLinks}>
          <Link to={`/events/${event.id}/regulations`}>
            <Text as="span" size="xs" tone="primary" weight="semibold">
              {t.publicTournament.regulationsFooterLink} →
            </Text>
          </Link>
          <Text size="xs" tone="subtle">
            {event.clubName} · {event.venue}
          </Text>
        </footer>
      </Stack>
    </Container>
    </>
  );
}
