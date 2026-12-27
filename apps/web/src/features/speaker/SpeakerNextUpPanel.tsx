import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBullhorn, faUsers } from '@fortawesome/free-solid-svg-icons';
import type { FieldSpeakerSnapshot } from '@pitcheetah/shared/domain/rounds';
import type { Group } from '@pitcheetah/shared/domain/types';
import { formatStageLabel } from '../../components/domain/formatHelpers';
import { Badge, Text } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import styles from './SpeakerView.module.css';

export interface SpeakerNextUpPanelProps {
  fieldSnapshots: FieldSpeakerSnapshot[];
  groups: Group[];
  nextRoundLabel?: string;
  onSelectTeam?: (teamId: string) => void;
}

export function SpeakerNextUpPanel({
  fieldSnapshots,
  groups,
  nextRoundLabel,
  onSelectTeam,
}: SpeakerNextUpPanelProps) {
  const { t } = useI18n();

  const upcomingMatches = fieldSnapshots
    .map((f) => f.nextMatch)
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const distinctTimes = Array.from(
    new Set(upcomingMatches.map((m) => m.kickoffTime)),
  ).sort((a, b) => a.localeCompare(b));

  const headerTime =
    distinctTimes.length === 1
      ? distinctTimes[0]
      : distinctTimes.length > 1
        ? t.desk.speakerNextFromTime.replace('{time}', distinctTimes[0])
        : undefined;

  const renderTeam = (name: string, teamId?: string) => {
    if (onSelectTeam && teamId) {
      return (
        <button
          type="button"
          className={styles.nextTeamButton}
          onClick={() => onSelectTeam(teamId)}
          title={t.desk.speakerRosterDrawerTitle}
        >
          <span>{name}</span>
          <FontAwesomeIcon
            icon={faUsers}
            className={styles.rosterCue}
            aria-hidden="true"
          />
        </button>
      );
    }
    return <span className={styles.nextTeamName}>{name}</span>;
  };

  return (
    <div className={styles.nextPanel}>
      <div className={styles.nextPanelHeader}>
        <div className={styles.nextTitleGroup}>
          <FontAwesomeIcon
            icon={faBullhorn}
            className={styles.nextIcon}
            aria-hidden="true"
          />
          <h2 className={styles.nextTitle}>
            {t.desk.speakerNextAnnouncementTitle}
          </h2>
          {nextRoundLabel && upcomingMatches.length > 0 && (
            <Badge tone="neutral">{nextRoundLabel}</Badge>
          )}
        </div>

        {headerTime && (
          <span className={styles.nextKickoffHero}>{headerTime}</span>
        )}
      </div>

      {upcomingMatches.length === 0 ? (
        <div className={styles.nextEmpty}>
          <Text size="sm" tone="muted">
            {t.desk.speakerNoUpcomingMatches}
          </Text>
        </div>
      ) : (
        <div className={styles.nextRows}>
          {fieldSnapshots.map(({ fieldNumber, nextMatch }) => (
            <div key={fieldNumber} className={styles.nextRow}>
              <div>
                <Badge tone="field">
                  {t.fields.field} {fieldNumber}
                </Badge>
              </div>

              <span className={styles.nextRowKickoff}>
                {nextMatch ? nextMatch.kickoffTime : '—'}
              </span>

              <span className={styles.nextRowStage}>
                {nextMatch ? formatStageLabel(nextMatch, groups, t) : ''}
              </span>

              <div className={styles.nextMatchup}>
                {nextMatch ? (
                  <>
                    {renderTeam(nextMatch.homeDisplayName, nextMatch.homeTeamId)}
                    <span className={styles.vsDash} aria-hidden="true">
                      —
                    </span>
                    {renderTeam(nextMatch.awayDisplayName, nextMatch.awayTeamId)}
                  </>
                ) : (
                  <Text size="sm" tone="muted">
                    {t.desk.noNextMatchOnField}
                  </Text>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
