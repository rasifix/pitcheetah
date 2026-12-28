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

export type SpeakerJumpTarget = 'fields' | 'next' | 'standings' | 'matches';

export interface SpeakerRoundSummary {
  roundLabel?: string;
  kickoffTime?: string;
  liveCount: number;
  finishedCount: number;
  matchCount: number;
  allRoundsFinished: boolean;
  nextKickoffTime?: string;
}

export interface SpeakerConsoleBarProps {
  round: SpeakerRoundSummary;
  activeTab: 'standings' | 'matches';
  onJump: (target: SpeakerJumpTarget) => void;
}

export function SpeakerConsoleBar({
  round,
  activeTab,
  onJump,
}: SpeakerConsoleBarProps) {
  const { t } = useI18n();
  const {
    roundLabel,
    kickoffTime,
    liveCount,
    finishedCount,
    matchCount,
    allRoundsFinished,
    nextKickoffTime,
  } = round;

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
          onClick={() => onJump('fields')}
        >
          <FontAwesomeIcon icon={faFutbol} aria-hidden="true" />
          <span>{t.fields.fields}</span>
        </button>

        <button
          type="button"
          className={`${styles.quickBtn} ${nextKickoffTime ? styles.quickBtnNext : ''}`}
          onClick={() => onJump('next')}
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
          onClick={() => onJump('standings')}
        >
          <FontAwesomeIcon icon={faListOl} aria-hidden="true" />
          <span>{t.desk.speakerJumpStandings}</span>
        </button>

        <button
          type="button"
          className={`${styles.quickBtn} ${activeTab === 'matches' ? styles.quickBtnActive : ''}`}
          onClick={() => onJump('matches')}
        >
          <FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" />
          <span>{t.fields.schedule}</span>
        </button>
      </div>
    </nav>
  );
}
