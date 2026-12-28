import type { Group, ResolvedMatch } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { Badge } from '../ui';
import { formatScoreDisplay, formatStageLabel } from './formatHelpers';
import styles from './MatchRow.module.css';

export interface MatchRowProps {
  match: ResolvedMatch;
  groups: Group[];
  showScore: boolean;
  onSelectTeam?: (teamId: string) => void;
}

export function MatchRow({
  match,
  groups,
  showScore,
  onSelectTeam,
}: MatchRowProps) {
  const { t } = useI18n();
  const scoreText = showScore ? formatScoreDisplay(match, t) : null;

  const renderTeam = (name: string, teamId?: string) => {
    if (onSelectTeam && teamId) {
      return (
        <button
          type="button"
          className={styles.teamButton}
          onClick={() => onSelectTeam(teamId)}
        >
          {name}
        </button>
      );
    }
    return <span className={styles.teamName}>{name}</span>;
  };

  return (
    <div className={`${styles.row} ${match.status === 'LIVE' ? styles.rowLive : ''}`}>
      <div className={styles.metaCol}>
        <span className={styles.kickoff}>{match.kickoffTime}</span>
      </div>

      <div className={styles.teamsCol}>
        <div className={styles.stageMeta}>
          <span className={styles.stageLine}>
            {formatStageLabel(match, groups, t)}
          </span>
          <span className={styles.stageMetaRight}>
            <Badge tone="field">
              {t.fields.field} {match.fieldNumber}
            </Badge>
            {match.status === 'LIVE' && (
              <span className={styles.mobileLiveStatus}>
                <Badge tone="live">{t.common.live}</Badge>
              </span>
            )}
          </span>
        </div>
        <div className={styles.matchup}>
          {renderTeam(match.homeDisplayName, match.homeTeamId)}
          <span className={styles.vs}>—</span>
          {renderTeam(match.awayDisplayName, match.awayTeamId)}
        </div>
      </div>

      <div className={styles.scoreCol}>
        {scoreText && <span className={styles.score}>{scoreText}</span>}
        {match.status === 'LIVE' && (
          <span className={styles.desktopLiveStatus}>
            <Badge tone="live">{t.common.live}</Badge>
          </span>
        )}
        {match.status === 'FORFEITED' && (
          <Badge tone="warning">{t.common.forfeit}</Badge>
        )}
        {match.status === 'SCHEDULED' && (
          <Badge tone="neutral">{t.common.scheduled}</Badge>
        )}
      </div>
    </div>
  );
}
