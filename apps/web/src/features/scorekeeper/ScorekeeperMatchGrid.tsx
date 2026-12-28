import { isMatchDone } from '@pitcheetah/shared/domain/rounds';
import { isKnockoutOrPlacementStage } from '@pitcheetah/shared/domain/standings';
import type { Group, ResolvedMatch } from '@pitcheetah/shared/domain/types';
import { formatStageLabel } from '../../components/domain/formatHelpers';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Badge, Button, Card, CardBody, CardFooter, CardHeader, Grid, Inline, ScoreStepper, Stack, Text } from '../../components/ui';
import styles from './ScorekeeperPage.module.css';
import type { ScorekeeperMatchUpdateInput } from './types';

export interface ScorekeeperMatchEditState {
  editingFinishedId: string | null;
  validationErrorId: string | null;
  pendingUpdate?: ScorekeeperMatchUpdateInput;
}

export interface ScorekeeperMatchActions {
  onScoreChange: (input: ScorekeeperMatchUpdateInput) => void;
  onFinishMatch: (match: ResolvedMatch) => void;
  onEditFinished: (id: string) => void;
}

type Props = {
  fieldCount: number;
  matches: ResolvedMatch[];
  groups: Group[];
  editState: ScorekeeperMatchEditState;
  actions: ScorekeeperMatchActions;
};

export function ScorekeeperMatchGrid({
  fieldCount,
  matches,
  groups,
  editState,
  actions,
}: Props) {
  const { t } = useI18n();
  const { editingFinishedId, validationErrorId, pendingUpdate } = editState;
  const { onScoreChange, onFinishMatch, onEditFinished } = actions;
  const fields = Array.from({ length: fieldCount }, (_, i) => i + 1);
  const columns: 1 | 2 | 3 =
    fieldCount >= 3 ? 3 : fieldCount === 2 ? 2 : 1;
  const updatePending = Boolean(pendingUpdate);
  return (
              <Grid columns={columns} gap={5}>
                {fields.map((fieldNumber) => {
                  const match = matches.find(
                    (m) => m.fieldNumber === fieldNumber,
                  );

                  if (!match) {
                    return (
                      <Card key={fieldNumber} tone="subtle">
                        <CardHeader>
                          <Badge tone="field">
                            {t.fields.field} {fieldNumber}
                          </Badge>
                        </CardHeader>
                        <CardBody>
                          <Text tone="muted">{t.desk.noMatchOnField}</Text>
                        </CardBody>
                      </Card>
                    );
                  }

                  const done = isMatchDone(match);
                  const isEditable =
                    match.status === 'LIVE' || editingFinishedId === match.id;
                  const score = match.regularScore ?? { home: 0, away: 0 };
                  const needsPenalty =
                    isKnockoutOrPlacementStage(match) &&
                    isEditable &&
                    score.home === score.away;
                  const pens = match.penaltyScore ?? { home: 0, away: 0 };

                  return (
                    <Card
                      key={fieldNumber}
                      tone={match.status === 'LIVE' ? 'live' : 'default'}
                    >
                      <CardHeader>
                        <Inline gap={2}>
                          <Badge tone="field">
                            {t.fields.field} {fieldNumber}
                          </Badge>
                          <Text as="span" size="xs" tone="muted" weight="semibold">
                            {formatStageLabel(match, groups, t)}
                          </Text>
                        </Inline>
                        {match.status === 'LIVE' && (
                          <Badge tone="live">{t.common.live}</Badge>
                        )}
                        {match.status === 'FORFEITED' && (
                          <Badge tone="warning">{t.common.forfeit}</Badge>
                        )}
                        {match.status === 'SCHEDULED' && (
                          <Badge tone="neutral">{t.common.scheduled}</Badge>
                        )}
                      </CardHeader>

                      <CardBody>
                        <div className={styles.teamScoreRow}>
                          <span className={styles.teamLabel}>
                            {match.homeDisplayName}
                          </span>
                          {isEditable ? (
                            <ScoreStepper
                              ariaLabel={`${match.homeDisplayName} score`}
                              value={score.home}
                              disabled={updatePending}
                              pendingValue={pendingUpdate?.matchId === match.id ? pendingUpdate.body.regularScore?.home : undefined}
                              onChange={(home) => {
                                onScoreChange({ matchId: match.id, body: { regularScore: { home, away: score.away } } });
                              }}
                            />
                          ) : (
                            <span className={styles.lockedScore}>
                              {match.regularScore ? match.regularScore.home : '—'}
                            </span>
                          )}
                        </div>

                        <div className={styles.teamScoreRow}>
                          <span className={styles.teamLabel}>
                            {match.awayDisplayName}
                          </span>
                          {isEditable ? (
                            <ScoreStepper
                              ariaLabel={`${match.awayDisplayName} score`}
                              value={score.away}
                              disabled={updatePending}
                              pendingValue={pendingUpdate?.matchId === match.id ? pendingUpdate.body.regularScore?.away : undefined}
                              onChange={(away) => {
                                onScoreChange({ matchId: match.id, body: { regularScore: { home: score.home, away } } });
                              }}
                            />
                          ) : (
                            <span className={styles.lockedScore}>
                              {match.regularScore ? match.regularScore.away : '—'}
                            </span>
                          )}
                        </div>

                        {match.penaltyScore && !isEditable && (
                          <Text size="xs" tone="muted" tabular>
                            {t.desk.penaltyRowLabel}: {match.penaltyScore.home}:
                            {match.penaltyScore.away} {t.common.pensShort}
                          </Text>
                        )}

                        {needsPenalty && (
                          <div className={styles.penaltyBox}>
                            <Text size="xs" weight="bold">
                              {t.desk.penaltyRowLabel}
                            </Text>
                            <div className={styles.penaltyControls}>
                              <ScoreStepper
                                ariaLabel={`${match.homeDisplayName} penalties`}
                                value={pens.home}
                              disabled={updatePending}
                              pendingValue={pendingUpdate?.matchId === match.id ? pendingUpdate.body.penaltyScore?.home : undefined}
                                onChange={(home) => {
                                  onScoreChange({ matchId: match.id, body: { penaltyScore: { home, away: pens.away } } });
                                }}
                              />
                              <Text as="span" weight="bold">
                                :
                              </Text>
                              <ScoreStepper
                                ariaLabel={`${match.awayDisplayName} penalties`}
                                value={pens.away}
                              disabled={updatePending}
                              pendingValue={pendingUpdate?.matchId === match.id ? pendingUpdate.body.penaltyScore?.away : undefined}
                                onChange={(away) => {
                                  onScoreChange({ matchId: match.id, body: { penaltyScore: { home: pens.home, away } } });
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {validationErrorId === match.id && (
                          <Stack gap={2}>
                            <Alert tone="danger">
                              {t.desk.penaltyValidationError}
                            </Alert>
                          </Stack>
                        )}
                      </CardBody>

                      <CardFooter>
                        <Inline justify="end" gap={2}>
                          {match.status === 'LIVE' && (
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={updatePending}
                              loading={pendingUpdate?.matchId === match.id && pendingUpdate.body.status === 'FINISHED'}
                              onClick={() => onFinishMatch(match)}
                            >
                              {t.desk.finishMatch}
                            </Button>
                          )}
                          {done && editingFinishedId !== match.id && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => onEditFinished(match.id)}
                            >
                              {t.desk.reopenEdit}
                            </Button>
                          )}
                          {done && editingFinishedId === match.id && (
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={updatePending}
                              loading={pendingUpdate?.matchId === match.id && pendingUpdate.body.status === 'FINISHED'}
                              onClick={() => onFinishMatch(match)}
                            >
                              {t.desk.finishMatch}
                            </Button>
                          )}
                        </Inline>
                      </CardFooter>
                    </Card>
                  );
                })}
              </Grid>
  );
}
