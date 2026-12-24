import { Badge, Button, Inline } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import styles from './ScorekeeperPage.module.css';

type Props = { roundLabel: string; kickoffTime: string; finishedCount: number; matchCount: number; hasStartableMatches: boolean; hasNextRound: boolean; allCurrentRoundDone: boolean; pendingStatus?: 'LIVE' | 'COMPLETED'; onStart: () => void; onAdvance: () => void };
export function ScorekeeperRoundControls({ roundLabel, kickoffTime, finishedCount, matchCount, hasStartableMatches, hasNextRound, allCurrentRoundDone, pendingStatus, onStart, onAdvance }: Props) {
  const { t } = useI18n();
  return (
              <div className={styles.roundBar}>
                <Inline gap={4} wrap>
                  <span className={styles.roundTitle}>{roundLabel}</span>
                  <span className={styles.roundTime}>
                    {kickoffTime}
                  </span>
                  <Badge tone="neutral">
                    {finishedCount} / {matchCount}{' '}
                    {t.common.finished}
                  </Badge>
                </Inline>

                <Inline gap={2} wrap>
                  {hasStartableMatches && (
                    <Button
                      variant="primary"
                      size="md"
                      disabled={Boolean(pendingStatus)}
                      loading={pendingStatus === 'LIVE'}
                      onClick={onStart}
                    >
                      {t.desk.startAllMatches}
                    </Button>
                  )}

                  {hasNextRound && (
                    <Button
                      variant={allCurrentRoundDone ? 'primary' : 'secondary'}
                      size="md"
                      disabled={!allCurrentRoundDone || Boolean(pendingStatus)}
                      loading={pendingStatus === 'COMPLETED'}
                      onClick={onAdvance}
                      title={
                        allCurrentRoundDone
                          ? undefined
                          : t.desk.finishAllBeforeAdvance
                      }
                    >
                      {t.desk.endRoundNext}
                    </Button>
                  )}
                </Inline>
              </div>
  );
}
