import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers } from '@fortawesome/free-solid-svg-icons';
import type { FieldSpeakerSnapshot } from '@pitcheetah/shared/domain/rounds';
import type { Group } from '@pitcheetah/shared/domain/types';
import { formatStageLabel } from '../../components/domain/formatHelpers';
import { Badge, Card, CardHeader, Text } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import styles from './SpeakerView.module.css';

interface SpeakerFieldGridProps {
  fieldSnapshots: FieldSpeakerSnapshot[];
  groups: Group[];
  onSelectTeam?: (teamId: string) => void;
}

function getGridClass(fieldCount: number): string {
  if (fieldCount <= 1) return styles.fieldsGrid;
  if (fieldCount === 2) return `${styles.fieldsGrid} ${styles.fieldsGrid2}`;
  if (fieldCount === 4) return `${styles.fieldsGrid} ${styles.fieldsGrid4}`;
  return `${styles.fieldsGrid} ${styles.fieldsGrid3}`;
}

export function SpeakerFieldGrid({
  fieldSnapshots,
  groups,
  onSelectTeam,
}: SpeakerFieldGridProps) {
  const { t } = useI18n();

  const renderTeam = (name: string, teamId?: string) => {
    if (onSelectTeam && teamId) {
      return (
        <button
          type="button"
          className={styles.teamButton}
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
    return <span className={styles.teamName}>{name}</span>;
  };

  return (
    <div>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionHeading}>
          {t.desk.speakerSectionNowPlaying}
        </h2>
        {onSelectTeam && (
          <Text size="xs" tone="subtle">
            {t.desk.speakerRosterTapHint}
          </Text>
        )}
      </div>

      <div className={getGridClass(fieldSnapshots.length)}>
        {fieldSnapshots.map(({ fieldNumber, currentMatch }) => {
          const isLive = currentMatch?.status === 'LIVE';
          const regularScore = currentMatch?.regularScore
            ? `${currentMatch.regularScore.home} : ${currentMatch.regularScore.away}`
            : null;
          const penaltyText = currentMatch?.penaltyScore
            ? `${currentMatch.penaltyScore.home}:${currentMatch.penaltyScore.away} ${t.common.pensShort}`
            : null;

          return (
            <Card key={fieldNumber} tone={isLive ? 'live' : 'default'}>
              <CardHeader>
                <div className={styles.cardHeaderLeft}>
                  <Badge tone="field">
                    {t.fields.field} {fieldNumber}
                  </Badge>
                  {currentMatch && (
                    <span className={styles.stageTag}>
                      {formatStageLabel(currentMatch, groups, t)}
                    </span>
                  )}
                </div>

                <div className={styles.cardHeaderRight}>
                  {currentMatch && (
                    <span className={styles.kickoff}>
                      {currentMatch.kickoffTime}
                    </span>
                  )}
                  {currentMatch?.status === 'LIVE' && (
                    <Badge tone="live">{t.common.live}</Badge>
                  )}
                  {currentMatch?.status === 'FINISHED' && (
                    <Badge tone="success">{t.common.finished}</Badge>
                  )}
                  {currentMatch?.status === 'FORFEITED' && (
                    <Badge tone="warning">{t.common.forfeit}</Badge>
                  )}
                  {currentMatch?.status === 'SCHEDULED' && (
                    <Badge tone="neutral">{t.common.scheduled}</Badge>
                  )}
                </div>
              </CardHeader>

              <div className={styles.currentBody}>
                {currentMatch ? (
                  <>
                    <div className={styles.teamsStack}>
                      {renderTeam(
                        currentMatch.homeDisplayName,
                        currentMatch.homeTeamId,
                      )}
                      {renderTeam(
                        currentMatch.awayDisplayName,
                        currentMatch.awayTeamId,
                      )}
                    </div>

                    <div className={styles.scoreColumn}>
                      {regularScore ? (
                        <span
                          className={`${styles.scoreBox} ${isLive ? styles.scoreBoxLive : ''}`}
                        >
                          {regularScore}
                        </span>
                      ) : (
                        <span
                          className={`${styles.scoreBox} ${styles.scoreBoxEmpty}`}
                          aria-label={t.common.scheduled}
                        >
                          — : —
                        </span>
                      )}
                      {penaltyText && (
                        <span className={styles.penaltySubline}>
                          ({penaltyText})
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <Text tone="muted">{t.desk.noMatchOnField}</Text>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
