import {
  failedRead,
  QueryFailure,
  QueryLoading,
  QueryRefreshNotice,
} from '../features/query-feedback';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock, faLocationDot } from '@fortawesome/free-solid-svg-icons';
import { resolveDtoMatches } from '../api/projections';
import { useTournamentSnapshot } from '../api/queries';
import { isRegistrationWindowOpen } from '@pitcheetah/shared/domain/sfv';
import { PublicTournamentSchedule } from '../features/public-tournament/PublicTournamentSchedule';
import { useRegistrationWindowClock } from '../features/team-registration';
import { TournamentRules } from '../features/regulations/TournamentRules';
import { useI18n } from '../i18n/I18nContext';
import { formatSlotPlaceholder } from '../components/domain/formatHelpers';
import {
  Badge,
  Container,
  EmptyState,
  PageHeader,
  Stack,
  Tabs,
  Text,
} from '../components/ui';
import styles from './PublicTournamentPage.module.css';

export function PublicTournamentPage() {
  const { tournamentId } = useParams<{ tournamentId: string }>();
  const { t } = useI18n();
  const snapshotQuery = useTournamentSnapshot(tournamentId);
  const snapshot = snapshotQuery.data;
  const registrationNow = useRegistrationWindowClock(
    snapshot?.event.registrationOpensAt,
    snapshot?.event.registrationClosesAt,
  );
  const sessionKey = `pitcheetah_team_filter_${tournamentId ?? ''}`;

  const [selectedTeamId, setSelectedTeamId] = useState<string>(() => {
    try {
      return window.sessionStorage.getItem(sessionKey) ?? 'ALL';
    } catch {
      return 'ALL';
    }
  });
  const [activeTab, setActiveTab] = useState<'matches' | 'rules'>('matches');

  const resolvedMatches = useMemo(() => {
    if (!snapshot) return [];
    const resolved = resolveDtoMatches(
      snapshot,
      snapshot.groupStandings ?? [],
      (slot, groups) => formatSlotPlaceholder(slot, groups, t),
    );
    if (snapshot.tournament.showScoresPublicly) return resolved;
    return resolved.map((match) => ({
      ...match,
      regularScore: undefined,
      penaltyScore: undefined,
    }));
  }, [snapshot, t]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(sessionKey, selectedTeamId);
    } catch {
      // ignore unavailable storage
    }
  }, [sessionKey, selectedTeamId]);

  if (failedRead(snapshotQuery, [404])) return <QueryFailure query={snapshotQuery} />;
  if (snapshotQuery.isLoading) return <QueryLoading />;

  if (!snapshot) {
    return (
      <Container size="md">
        <PageHeader
          backTo="/"
          backLabel={t.common.backToDirectory}
          title={t.publicTournament.notFound}
        />
        <EmptyState title={t.publicTournament.notFound} />
      </Container>
    );
  }

  const { event, tournament } = snapshot;
  const categoryLabel = t.categories[tournament.sfvCategory].replace(
    /^(Junioren|Juniorinnen|Juniors|Juniores|Girls)\s+/i,
    '',
  );
  const registrationWindowOpen = isRegistrationWindowOpen({
    published: true,
    registrationOpensAt: event.registrationOpensAt,
    registrationClosesAt: event.registrationClosesAt,
  }, new Date(registrationNow));
  const canRegister =
    registrationWindowOpen &&
    tournament.registrationOpen &&
    !tournament.schedulePublished &&
    (tournament.registrationStatus === 'OPEN' ||
      tournament.registrationStatus === 'WAITLIST');
  const tournamentForRules = {
    ...tournament,
    customName: categoryLabel,
    rules: snapshot.rules,
  };

  return (
    <Container size="md">
      <Stack gap={4}>
        <PageHeader
          backTo={`/events/${event.id}`}
          backLabel={t.common.backToEvent}
          eyebrow={event.name}
          title={categoryLabel}
          subtitle={`${event.clubName} · ${event.venue}`}
          actions={
            canRegister ? (
              <Link
                className={styles.registrationButton}
                to={`/events/${event.id}/register?tournament=${tournament.id}`}
              >
                {tournament.registrationStatus === 'WAITLIST'
                  ? t.publicTournament.registrationWaitlist
                  : t.publicTournament.registrationButton}
              </Link>
            ) : (
              <Badge tone="neutral">{t.common.closed}</Badge>
            )
          }
          meta={
            <>
              {tournament.strengthLevels.map((level) => (
                <Badge key={level} tone="category">{t.strengthLevels[level]}</Badge>
              ))}
              <Badge tone="neutral">{tournament.playersOnPitch}</Badge>
              {tournament.registrationStatus === 'LIVE' && (
                <Badge tone="live">{t.common.live}</Badge>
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

        <QueryRefreshNotice query={snapshotQuery} />

        <Tabs
          fullWidth
          activeId={activeTab}
          onChange={setActiveTab}
          items={[
            { id: 'matches', label: t.publicTournament.tabMatches, count: resolvedMatches.length },
            { id: 'rules', label: t.publicTournament.tabRules },
          ]}
        />
        {activeTab === 'matches' ? (
          <PublicTournamentSchedule
            snapshot={snapshot}
            resolvedMatches={resolvedMatches}
            selectedTeamId={selectedTeamId}
            onSelectedTeamChange={setSelectedTeamId}
          />
        ) : (
          <TournamentRules tournaments={[tournamentForRules]} />
        )}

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
  );
}
