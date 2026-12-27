import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBullhorn,
  faCalendarDays,
  faFutbol,
  faListOl,
} from '@fortawesome/free-solid-svg-icons';
import { Badge } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import styles from './SpeakerView.module.css';

export interface SpeakerConsoleBarProps {
  roundLabel?: string;
  kickoffTime?: string;
  liveCount: number;
  finishedCount: number;
  matchCount: number;
  allRoundsFinished: boolean;
  nextKickoffTime?: string;
  activeTab: 'standings' | 'matches';
  onJumpFields: () => void;
  onJumpNext: () => void;
  onJumpStandings: () => void;
  onJumpMatches: () => void;
}

export function SpeakerConsoleBar({
  roundLabel,
  kickoffTime,
  liveCount,
  finishedCount,
  matchCount,
  allRoundsFinished,
  nextKickoffTime,
  activeTab,
  onJumpFields,
  onJumpNext,
  onJumpStandings,
  onJumpMatches,
}: SpeakerConsoleBarProps) {
  const { t } = useI18n();

  return (
    <nav className={styles.consoleBar} aria-label={t.desk.speakerBadge}>
      <div className={styles.roundMeta}>
        {roundLabel && <span className={styles.roundTitle}>{roundLabel}</span>}
        {kickoffTime && <span className={styles.roundTime}>{kickoffTime}</span>}
        {allRoundsFinished ? (
          <Badge tone="success">{t.desk.tournamentCompleteTitle}</Badge>
        ) : liveCount > 0 ? (
          <Badge tone="live">
            {t.desk.speakerLiveCount.replace('{count}', String(liveCount))}
          </Badge>
        ) : (
          matchCount > 0 && (
            <Badge tone="neutral">
              {finishedCount} / {matchCount} {t.common.finished}
            </Badge>
          )
        )}
      </div>

      <div className={styles.quickNav}>
        <button
          type="button"
          className={styles.quickBtn}
          onClick={onJumpFields}
        >
          <FontAwesomeIcon icon={faFutbol} aria-hidden="true" />
          <span>{t.desk.speakerJumpNow}</span>
        </button>

        <button
          type="button"
          className={`${styles.quickBtn} ${nextKickoffTime ? styles.quickBtnNext : ''}`}
          onClick={onJumpNext}
        >
          <FontAwesomeIcon icon={faBullhorn} aria-hidden="true" />
          <span>{t.desk.speakerJumpNext}</span>
          {nextKickoffTime && (
            <span className={styles.quickTimeTag}>{nextKickoffTime}</span>
          )}
        </button>

        <button
          type="button"
          className={`${styles.quickBtn} ${activeTab === 'standings' ? styles.quickBtnActive : ''}`}
          onClick={onJumpStandings}
        >
          <FontAwesomeIcon icon={faListOl} aria-hidden="true" />
          <span>{t.desk.speakerJumpStandings}</span>
        </button>

        <button
          type="button"
          className={`${styles.quickBtn} ${activeTab === 'matches' ? styles.quickBtnActive : ''}`}
          onClick={onJumpMatches}
        >
          <FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" />
          <span>{t.desk.speakerJumpMatches}</span>
        </button>
      </div>
    </nav>
  );
}
