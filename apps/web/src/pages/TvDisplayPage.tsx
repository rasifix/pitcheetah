import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { resolveDtoMatches } from '../api/projections';
import { useTournamentSnapshot } from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import {
  formatScoreDisplay,
  formatSlotPlaceholder,
  formatStageLabel,
} from '../components/domain/formatHelpers';
import styles from './TvDisplayPage.module.css';

function formatClock(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function TvDisplayPage() {
  const { tournamentId } = useParams<{ tournamentId: string }>();
  const { t } = useI18n();
  const snapshotQuery = useTournamentSnapshot(tournamentId, { tvMode: true });
  const snapshot = snapshotQuery.data;

  const [now, setNow] = useState(() => new Date());
  const [slide, setSlide] = useState<'matches' | 'standings'>('matches');
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const resolvedMatches = useMemo(() => {
    if (!snapshot) return [];
    const standings = snapshot.groupStandings ?? [];
    const resolved = resolveDtoMatches(snapshot, standings, (slot, groups) =>
      formatSlotPlaceholder(slot, groups, t),
    );
    if (snapshot.tournament.showScoresPublicly) return resolved;
    return resolved.map((m) => ({
      ...m,
      regularScore: undefined,
      penaltyScore: undefined,
    }));
  }, [snapshot, t]);

  const groupStandings = snapshot?.groupStandings ?? [];
  const canRotateStandings = Boolean(
    snapshot?.tournament.showScoresPublicly && groupStandings.length > 0,
  );

  useEffect(() => {
    if (!canRotateStandings || paused) return;
    const interval = window.setInterval(() => {
      setSlide((prev) => (prev === 'matches' ? 'standings' : 'matches'));
    }, 12_000);
    return () => window.clearInterval(interval);
  }, [canRotateStandings, paused]);

  if (failedRead(snapshotQuery, [404])) return <QueryFailure query={snapshotQuery} />;
  if (snapshotQuery.isLoading) return <QueryLoading />;

  if (!snapshot) {
    return (
      <div className={styles.screen}>
        <div>Turnier nicht gefunden</div>
      </div>
    );
  }

  const { event, tournament } = snapshot;
  const liveMatches = resolvedMatches.filter((m) => m.status === 'LIVE');
  const upcomingMatches = resolvedMatches
    .filter((m) => m.status === 'SCHEDULED')
    .slice(0, 6);

  const effectiveSlide = canRotateStandings ? slide : 'matches';
  const publicMobileUrl = `${window.location.origin}/tournaments/${tournament.id}`;

  return (
    <div className={styles.screen}>
      <header className={styles.topBar}>
        <div className={styles.titleBlock}>
          <span className={styles.eventName}>
            {event.name} · {t.categories[tournament.sfvCategory]}
          </span>
          <h1 className={styles.tournamentTitle}>{tournament.customName}</h1>
        </div>
        <div className={styles.clockBlock}>
          <span className={styles.clock}>{formatClock(now)}</span>
        </div>
      </header>

      <div className={styles.main}>
        <div>
          {effectiveSlide === 'matches' ? (
            <>
              <div className={styles.sectionTitle}>{t.tv.liveNow}</div>
              {liveMatches.length === 0 ? (
                <div className={`${styles.tvCard} ${styles.emptyLiveCard}`}>
                  {t.tv.noLiveMatches}
                </div>
              ) : (
                <div className={styles.liveGrid}>
                  {liveMatches.map((m) => {
                    const score = tournament.showScoresPublicly
                      ? formatScoreDisplay(m, t)
                      : null;
                    return (
                      <div key={m.id} className={styles.liveCard}>
                        <div className={styles.liveHeader}>
                          <span className={styles.fieldPill}>
                            {t.common.field} {m.fieldNumber}
                          </span>
                          <span className={styles.livePill}>{t.common.live}</span>
                        </div>
                        <div className={styles.matchTeams}>
                          <span>{m.homeDisplayName}</span>
                          <span className={styles.bigScore}>
                            {score ?? 'vs'}
                          </span>
                          <span className={styles.awayTeam}>
                            {m.awayDisplayName}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className={styles.sectionTitle}>{t.tv.upNext}</div>
              <div className={styles.upcomingList}>
                {upcomingMatches.map((m) => (
                  <div key={m.id} className={styles.upcomingRow}>
                    <span className={styles.upcomingTime}>{m.kickoffTime}</span>
                    <span className={styles.upcomingField}>
                      {t.common.field} {m.fieldNumber}
                    </span>
                    <span>
                      {m.homeDisplayName} — {m.awayDisplayName}
                    </span>
                    <span className={styles.upcomingStage}>
                      {formatStageLabel(m, snapshot.groups, t)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className={styles.sectionTitle}>{t.tv.standingsTitle}</div>
              <div className={styles.standingsGrid}>
                {groupStandings.map((gs) => (
                  <div key={gs.groupId} className={styles.tvCard}>
                    <div className={styles.sectionTitle}>
                      {t.common.group} {gs.groupName}
                    </div>
                    <table className={styles.tvTable}>
                      <thead>
                        <tr>
                          <th>{t.publicTournament.tableHeaders.pos}</th>
                          <th>{t.publicTournament.tableHeaders.team}</th>
                          <th className={styles.numCell}>
                            {t.publicTournament.tableHeaders.played}
                          </th>
                          <th className={styles.numCell}>
                            {t.publicTournament.tableHeaders.goals}
                          </th>
                          <th className={styles.numCell}>
                            {t.publicTournament.tableHeaders.gd}
                          </th>
                          <th className={styles.numCell}>
                            {t.publicTournament.tableHeaders.pts}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {gs.rows.map((r) => (
                          <tr key={r.teamId}>
                            <td>{r.rank}</td>
                            <td>{r.teamName}</td>
                            <td className={styles.numCell}>{r.played}</td>
                            <td className={styles.numCell}>
                              {r.goalsFor}:{r.goalsAgainst}
                            </td>
                            <td className={styles.numCell}>
                              {r.goalDifference > 0
                                ? `+${r.goalDifference}`
                                : r.goalDifference}
                            </td>
                            <td className={`${styles.numCell} ${styles.ptsCell}`}>
                              {r.points}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <aside className={styles.qrCard}>
          <QRCodeSVG value={publicMobileUrl} size={156} level="M" />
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
                {t.tv.slideMatches}
              </button>
              <button
                type="button"
                className={`${styles.tvButton} ${effectiveSlide === 'standings' ? styles.tvButtonActive : ''}`}
                onClick={() => setSlide('standings')}
              >
                {t.tv.slideStandings}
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
        </div>

        <Link to={`/tournaments/${tournament.id}`} className={styles.tvButton}>
          {t.tv.exitTv}
        </Link>
      </footer>
    </div>
  );
}
