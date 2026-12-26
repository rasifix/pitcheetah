import { useState } from 'react';
import type { MatchStatus, ResolvedMatch } from '@pitcheetah/shared/domain/types';
import { HttpApiError } from '../../api/client';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  Inline,
  ScoreStepper,
  Select,
  Stack,
  Text,
} from '../../components/ui';
import type { Management } from './useTournamentManagement';

export function MatchOverrideCard({
  resolvedMatches,
  overrideMatch,
  handleApiError,
}: Pick<Management, 'resolvedMatches' | 'overrideMatch' | 'handleApiError'>) {
  const { t, s2 } = useI18n();
  const [forfeitTarget, setForfeitTarget] = useState<{
    match: ResolvedMatch;
    side: 'HOME' | 'AWAY';
  } | null>(null);

  if (resolvedMatches.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {s2.organizer.overrideHeading}
        </Text>
      </CardHeader>
      <CardBody compact>
        <Stack gap={3}>
          <Text size="xs" tone="muted">
            {s2.organizer.overrideDesc}
          </Text>
          {resolvedMatches.map((m) => {
            const score = m.regularScore ?? { home: 0, away: 0 };
            const isKnockout = m.stage !== 'GROUP';
            const isDraw = score.home === score.away;
            const showPenalties =
              isKnockout &&
              (Boolean(m.penaltyScore) ||
                (m.regularScore !== undefined && isDraw));
            const penScore = m.penaltyScore ?? { home: 0, away: 0 };
            const isThisPending =
              overrideMatch.isPending &&
              overrideMatch.variables.matchId === m.id;

            const saveScore = (home: number, away: number) => {
              const nextStatus: MatchStatus =
                m.status === 'SCHEDULED' ? 'FINISHED' : m.status;
              overrideMatch.mutate(
                {
                  matchId: m.id,
                  body: {
                    status: nextStatus,
                    regularScore: { home, away },
                    ...(isKnockout && home !== away
                      ? { penaltyScore: null }
                      : {}),
                  },
                },
                { onError: handleApiError },
              );
            };

            const savePenalty = (home: number, away: number) => {
              overrideMatch.mutate(
                {
                  matchId: m.id,
                  body: {
                    status: 'FINISHED',
                    regularScore: score,
                    penaltyScore: { home, away },
                  },
                },
                { onError: handleApiError },
              );
            };

            const saveStatus = (status: MatchStatus) => {
              overrideMatch.mutate(
                {
                  matchId: m.id,
                  body: {
                    status,
                    ...(status === 'FINISHED'
                      ? {
                          regularScore: score,
                          ...(m.penaltyScore
                            ? { penaltyScore: m.penaltyScore }
                            : {}),
                        }
                      : {}),
                  },
                },
                { onError: handleApiError },
              );
            };

            return (
              <Stack key={m.id} gap={2}>
                <Inline justify="between" wrap gap={3}>
                  <Inline gap={2} wrap>
                    <Badge tone="field">
                      {t.common.field} {m.fieldNumber}
                    </Badge>
                    <Text as="span" size="xs" tabular>
                      {m.kickoffTime}
                    </Text>
                    <Text as="span" size="sm" weight="semibold">
                      {m.homeDisplayName} — {m.awayDisplayName}
                    </Text>
                  </Inline>

                  <Inline gap={2} wrap align="center">
                    <Select
                      size="sm"
                      aria-label={`${s2.organizer.matchStatusLabel} ${m.homeDisplayName} — ${m.awayDisplayName}`}
                      value={m.status}
                      disabled={overrideMatch.isPending}
                      onChange={(e) =>
                        saveStatus(e.target.value as MatchStatus)
                      }
                    >
                      <option value="SCHEDULED">{t.common.scheduled}</option>
                      <option value="LIVE">{t.common.live}</option>
                      <option value="FINISHED">{t.common.finished}</option>
                      {m.status === 'FORFEITED' && (
                        <option value="FORFEITED">{t.common.forfeit}</option>
                      )}
                    </Select>
                    <ScoreStepper
                      disabled={overrideMatch.isPending}
                      ariaLabel={`${m.homeDisplayName} override`}
                      value={score.home}
                      pendingValue={
                        isThisPending
                          ? overrideMatch.variables.body.regularScore?.home
                          : undefined
                      }
                      onChange={(home) => saveScore(home, score.away)}
                    />
                    <Text as="span" weight="bold">
                      :
                    </Text>
                    <ScoreStepper
                      disabled={overrideMatch.isPending}
                      ariaLabel={`${m.awayDisplayName} override`}
                      value={score.away}
                      pendingValue={
                        isThisPending
                          ? overrideMatch.variables.body.regularScore?.away
                          : undefined
                      }
                      onChange={(away) => saveScore(score.home, away)}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={overrideMatch.isPending}
                      onClick={() => {
                        overrideMatch.reset();
                        setForfeitTarget({ match: m, side: 'HOME' });
                      }}
                    >
                      {s2.organizer.forfeitHome}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={overrideMatch.isPending}
                      onClick={() => {
                        overrideMatch.reset();
                        setForfeitTarget({ match: m, side: 'AWAY' });
                      }}
                    >
                      {s2.organizer.forfeitAway}
                    </Button>
                  </Inline>
                </Inline>

                {showPenalties && (
                  <Inline justify="end" gap={2} align="center" wrap>
                    <Text size="xs" tone="muted" weight="semibold">
                      {s2.organizer.penaltyScoreLabel}:
                    </Text>
                    <ScoreStepper
                      disabled={overrideMatch.isPending}
                      ariaLabel={`${m.homeDisplayName} penalty`}
                      value={penScore.home}
                      pendingValue={
                        isThisPending
                          ? overrideMatch.variables.body.penaltyScore?.home
                          : undefined
                      }
                      onChange={(home) => savePenalty(home, penScore.away)}
                    />
                    <Text as="span" weight="bold">
                      :
                    </Text>
                    <ScoreStepper
                      disabled={overrideMatch.isPending}
                      ariaLabel={`${m.awayDisplayName} penalty`}
                      value={penScore.away}
                      pendingValue={
                        isThisPending
                          ? overrideMatch.variables.body.penaltyScore?.away
                          : undefined
                      }
                      onChange={(away) => savePenalty(penScore.home, away)}
                    />
                  </Inline>
                )}
              </Stack>
            );
          })}
        </Stack>
      </CardBody>

      <ConfirmDialog
        open={Boolean(forfeitTarget)}
        busy={overrideMatch.isPending}
        title={s2.organizer.forfeitMatchConfirmTitle}
        confirmLabel={
          forfeitTarget?.side === 'HOME'
            ? s2.organizer.forfeitHome
            : s2.organizer.forfeitAway
        }
        cancelLabel={t.common.cancel}
        error={
          overrideMatch.error
            ? overrideMatch.error instanceof HttpApiError
              ? overrideMatch.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setForfeitTarget(null)}
        onConfirm={() => {
          if (!forfeitTarget) return;
          overrideMatch.mutate(
            {
              matchId: forfeitTarget.match.id,
              body: { forfeitedSide: forfeitTarget.side },
            },
            {
              onSuccess: () => setForfeitTarget(null),
              onError: handleApiError,
            },
          );
        }}
      >
        <Text size="sm">
          {s2.organizer.forfeitMatchConfirmBody
            .replace('{home}', forfeitTarget?.match.homeDisplayName ?? '')
            .replace('{away}', forfeitTarget?.match.awayDisplayName ?? '')
            .replace(
              '{side}',
              forfeitTarget?.side === 'HOME'
                ? (forfeitTarget?.match.homeDisplayName ?? '')
                : (forfeitTarget?.match.awayDisplayName ?? ''),
            )}
        </Text>
      </ConfirmDialog>
    </Card>
  );
}
