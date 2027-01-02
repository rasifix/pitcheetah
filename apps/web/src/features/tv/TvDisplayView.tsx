import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { getNextScheduledMatchesPerField } from '@pitcheetah/shared/domain/rounds';
import { resolvePublicSnapshotMatches } from '../../api/projections';
import type { PublicTournamentSnapshotDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  formatScoreDisplay,
  formatSlotPlaceholder,
  formatStageLabel,
  formatTournamentLabel,
} from '../../components/domain/formatHelpers';
import { TvStandingsSlide } from './TvStandingsSlide';
import styles from './TvDisplayView.module.css';

function formatClock(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export interface TvDisplayViewProps {
  snapshot: PublicTournamentSnapshotDto;
  exit: {
    to: string;
    label?: string;
  };
  qrUrl?: string;
  extras?: {
    topBar?: ReactNode;
    bottomBar?: ReactNode;
  };
}

export function TvDisplayView({
  snapshot,
  exit,
  qrUrl,
  extras,
}: TvDisplayViewProps) {
  const { to: exitTo, label: exitLabel } = exit;
  const topBarExtra = extras?.topBar;
  const bottomBarExtra = extras?.bottomBar;
  const { t } = useI18n();
  const [now, setNow] = useState(() => new Date());
  const [slide, setSlide] = useState<'matches' | 'standings'>('matches');
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const resolvedMatches = useMemo(
    () =>
      resolvePublicSnapshotMatches(snapshot, (slot, groups) =>
        formatSlotPlaceholder(slot, groups, t),
      ),
    [snapshot, t],
  );

  const groupStandings = snapshot.groupStandings ?? [];
  const canRotateStandings = Boolean(
    snapshot.tournament.showScoresPublicly && groupStandings.length > 0,
  );

  useEffect(() => {
    if (!canRotateStandings || paused) return;
    const interval = window.setInterval(() => {
      setSlide((prev) => (prev === 'matches' ? 'standings' : 'matches'));
    }, 12_000);
    return () => window.clearInterval(interval);
  }, [canRotateStandings, paused]);

  const { event, tournament } = snapshot;
  const isCancelled =
    Boolean(tournament.cancelled) ||
    tournament.registrationStatus === 'CANCELLED' ||
    (Boolean(event.cancelled) && tournament.registrationStatus !== 'FINISHED');
  const cancelReason = tournament.cancellationReason ?? event.cancellationReason;
  const liveMatches = useMemo(
    () =>
      resolvedMatches
        .filter((m) => m.status === 'LIVE')
        .sort((a, b) => a.fieldNumber - b.fieldNumber),
    [resolvedMatches],
  );
  const upcomingMatches = useMemo(
    () => getNextScheduledMatchesPerField(resolvedMatches, tournament.fieldCount),
    [resolvedMatches, tournament.fieldCount],
  );

  const isDenseFields = liveMatches.length >= 3 || tournament.fieldCount >= 3;
  const isDenseGroups = groupStandings.length >= 3;
  const effectiveSlide = canRotateStandings ? slide : 'matches';
  const publicMobileUrl =
    qrUrl ?? `${window.location.origin}/tournaments/${tournament.id}`;

  return (
    <div className={styles.screen}>
      <header className={styles.topBar}>
        <div className={styles.titleBlock}>
          <span className={styles.eventName}>{event.name}</span>
          <h1 className={styles.tournamentTitle}>
            {formatTournamentLabel(tournament, t)}
          </h1>
        </div>
        <div className={styles.clockBlock}>
          {topBarExtra}
          <span className={styles.clock}>{formatClock(now)}</span>
        </div>
      </header>

      <div className={styles.main}>
        <div className={styles.mainContent}>
          {isCancelled ? (
            <div className={`${styles.tvCard} ${styles.emptyLiveCard}`}>
              <strong>{t.tv.cancelledTitle}</strong>
              <div>
                {cancelReason
                  ? `${t.event.cancellationReasonPrefix}: ${cancelReason}`
                  : t.tv.cancelledSubtitle}
              </div>
            </div>
          ) : effectiveSlide === 'matches' ? (
            <>
              <div className={styles.sectionTitle}>{t.tv.liveNow}</div>
              {liveMatches.length === 0 ? (
                <div className={`${styles.tvCard} ${styles.emptyLiveCard}`}>
                  {t.tv.noLiveMatches}
                </div>
              ) : (
                <div
                  className={`${styles.liveGrid} ${liveMatches.length > 1 ? styles.liveGridMulti : ''} ${isDenseFields ? styles.liveGridDense : ''}`}
                >
                  {liveMatches.map((m) => {
                    const score = tournament.showScoresPublicly
                      ? formatScoreDisplay(m, t)
                      : null;
                    return (
                      <div
                        key={m.id}
                        className={`${styles.liveCard} ${isDenseFields ? styles.liveCardDense : ''}`}
                      >
                        <div className={styles.liveHeader}>
                          <div className={styles.liveHeaderLeft}>
                            <span className={styles.fieldPill}>
                              {t.fields.field} {m.fieldNumber}
                            </span>
                            <span className={styles.liveStage}>
                              {formatStageLabel(m, snapshot.groups, t)}
                            </span>
                          </div>
                          <span className={styles.livePill}>{t.common.live}</span>
                        </div>
                        <div
                          className={`${styles.matchTeams} ${isDenseFields ? styles.matchTeamsDense : ''}`}
                        >
                          <span
                            className={styles.teamLabel}
                            title={m.homeDisplayName}
                          >
                            {m.homeDisplayName}
                          </span>
                          <span
                            className={`${styles.bigScore} ${isDenseFields ? styles.bigScoreDense : ''}`}
                          >
                            {score ?? 'vs'}
                          </span>
                          <span
                            className={`${styles.teamLabel} ${styles.awayTeam}`}
                            title={m.awayDisplayName}
                          >
                            {m.awayDisplayName}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {upcomingMatches.length > 0 && (
                <>
                  <div className={styles.sectionTitle}>{t.tv.upNext}</div>
                  <div className={styles.upcomingList}>
                    {upcomingMatches.map((m) => (
                      <div
                        key={m.id}
                        className={`${styles.upcomingRow} ${isDenseFields ? styles.upcomingRowDense : ''}`}
                      >
                        <span className={styles.upcomingTime}>
                          {m.kickoffTime}
                        </span>
                        <span className={styles.upcomingField}>
                          {t.fields.field} {m.fieldNumber}
                        </span>
                        <div
                          className={`${styles.upcomingMatchup} ${isDenseFields ? styles.upcomingMatchupDense : ''}`}
                        >
                          <span
                            className={styles.upcomingTeam}
                            title={m.homeDisplayName}
                          >
                            {m.homeDisplayName}
                          </span>
                          <span className={styles.upcomingDash} aria-hidden="true">
                            —
                          </span>
                          <span
                            className={styles.upcomingTeam}
                            title={m.awayDisplayName}
                          >
                            {m.awayDisplayName}
                          </span>
                        </div>
                        <span className={styles.upcomingStage}>
                          {formatStageLabel(m, snapshot.groups, t)}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <TvStandingsSlide
              groupStandings={groupStandings}
              isDenseGroups={isDenseGroups}
            />
          )}
        </div>

        <aside className={styles.qrCard}>
          <QRCodeSVG value={publicMobileUrl} size={148} level="M" />
          <span className={styles.qrCaption}>{t.tv.qrCaption}</span>
        </aside>
      </div>

      <footer className={styles.bottomBar}>
        <div className={styles.controls}>
          {canRotateStandings && (
            <>
              <button
                type="button"
                className={`${styles.tvButton} ${effectiveSlide === 'matches' ? styles.tvButtonActive : ''}`}
                onClick={() => setSlide('matches')}
              >
                {t.fields.matches}
              </button>
              <button
                type="button"
                className={`${styles.tvButton} ${effectiveSlide === 'standings' ? styles.tvButtonActive : ''}`}
                onClick={() => setSlide('standings')}
              >
                {t.fields.standings}
              </button>
              <button
                type="button"
                className={styles.tvButton}
                onClick={() => setPaused((p) => !p)}
              >
                {paused ? t.tv.paused : t.tv.autoRotating}
              </button>
            </>
          )}
          {bottomBarExtra}
        </div>

        <Link to={exitTo} className={styles.tvButton}>
          {exitLabel ?? t.tv.exitTv}
        </Link>
      </footer>
    </div>
  );
}
