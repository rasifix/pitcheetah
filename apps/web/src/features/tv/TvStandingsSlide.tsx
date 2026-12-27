import type { GroupStandingResult } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import styles from './TvDisplayView.module.css';

interface TvStandingsSlideProps {
  groupStandings: GroupStandingResult[];
  isDenseGroups: boolean;
}

export function TvStandingsSlide({
  groupStandings,
  isDenseGroups,
}: TvStandingsSlideProps) {
  const { t } = useI18n();

  return (
    <>
      <div className={styles.sectionTitle}>{t.fields.liveStandings}</div>
      <div
        className={`${styles.standingsGrid} ${groupStandings.length > 1 ? styles.standingsGridMulti : ''} ${isDenseGroups ? styles.standingsGridDense : ''}`}
      >
        {groupStandings.map((gs) => (
          <div
            key={gs.groupId}
            className={`${styles.tvCard} ${isDenseGroups ? styles.tvCardDense : ''}`}
          >
            <div className={styles.groupHeading}>
              {t.fields.group} {gs.groupName}
            </div>
            <table
              className={`${styles.tvTable} ${isDenseGroups ? styles.tvTableDense : ''}`}
            >
              <thead>
                <tr>
                  <th className={styles.rankCell}>
                    {t.publicTournament.tableHeaders.pos}
                  </th>
                  <th className={styles.teamCell}>{t.fields.team}</th>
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
                    <td className={styles.rankCell}>{r.rank}</td>
                    <td className={styles.teamCell} title={r.teamName}>
                      {r.teamName}
                    </td>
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
  );
}
