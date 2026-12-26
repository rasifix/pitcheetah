import { useState } from 'react';
import { isActiveConfirmedRegistration } from '@pitcheetah/shared/domain/sfv';
import type { ApiRegistrationDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Inline,
  ScoreStepper,
  Select,
  Stack,
  Text,
} from '../../components/ui';
import type { Management } from './useTournamentManagement';
import { TournamentRulesCard } from './TournamentRulesCard';

export function RulesAndControlTab({
  tournament,
  registrations,
  updateReg,
  overrideMatch,
  handleApiError,
  resolvedMatches,
  updateGroupOrder,
  updateTournament,
  standings,
  active,
}: Pick<
  Management,
  | 'tournament'
  | 'updateReg'
  | 'overrideMatch'
  | 'handleApiError'
  | 'resolvedMatches'
  | 'updateGroupOrder'
  | 'updateTournament'
  | 'standings'
> & { registrations: ApiRegistrationDto[]; active: boolean }) {
  const { t, s2 } = useI18n();
  // No-Show selector (holds real registrationId, never slot ID)
  const [noShowRegistrationId, setNoShowRegistrationId] = useState('');
  const noShowCandidates = registrations.filter((reg) =>
    isActiveConfirmedRegistration(reg.status),
  );

  // Tiebreak draft orders per groupId
  const [tieDrafts, setTieDrafts] = useState<Record<string, string[]>>({});
  const unresolvedGroups = standings.filter((gs) => gs.hasUnresolvedTie);
  if (!active) return null;
  return (
    <Stack gap={5}>
      {unresolvedGroups.map((gs) => {
        const currentOrder =
          tieDrafts[gs.groupId] ?? gs.rows.map((r) => r.teamId);

        const swapOrder = (idxA: number, idxB: number) => {
          const next = [...currentOrder];
          const tmp = next[idxA];
          next[idxA] = next[idxB];
          next[idxB] = tmp;
          setTieDrafts((prev) => ({ ...prev, [gs.groupId]: next }));
        };

        return (
          <Card key={gs.groupId} tone="live">
            <CardHeader>
              <Text as="h3" size="base" weight="bold">
                {s2.organizer.tieResolverTitle} — {t.common.group}{' '}
                {gs.groupName}
              </Text>
            </CardHeader>
            <CardBody>
              <Stack gap={3}>
                <Text size="sm" tone="muted">
                  {s2.organizer.tieResolverDesc}
                </Text>
                {currentOrder.map((teamId, idx) => {
                  const row = gs.rows.find((r) => r.teamId === teamId);
                  return (
                    <Inline key={teamId} justify="between">
                      <Text weight="semibold">
                        {idx + 1}. {row?.teamName ?? teamId}
                      </Text>
                      <Inline gap={1}>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={idx === 0}
                          onClick={() => swapOrder(idx, idx - 1)}
                        >
                          {s2.organizer.moveUp}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={idx === currentOrder.length - 1}
                          onClick={() => swapOrder(idx, idx + 1)}
                        >
                          {s2.organizer.moveDown}
                        </Button>
                      </Inline>
                    </Inline>
                  );
                })}
                <Inline justify="end">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={updateGroupOrder.isPending}
                    loading={updateGroupOrder.isPending && updateGroupOrder.variables.groupId === gs.groupId}
                    onClick={() =>
                      updateGroupOrder.mutate(
                        {
                          groupId: gs.groupId,
                          manualRankOrder: currentOrder,
                        },
                        { onError: handleApiError },
                      )
                    }
                  >
                    {s2.organizer.confirmOrderBtn}
                  </Button>
                </Inline>
              </Stack>
            </CardBody>
          </Card>
        );
      })}
      <TournamentRulesCard
        tournament={tournament}
        updateTournament={updateTournament}
        handleApiError={handleApiError}
      />{' '}
      {noShowCandidates.length > 0 && tournament.matches.length > 0 && (
        <Card>
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {s2.organizer.forfeitHeading}
            </Text>
            <Badge tone="warning">
              {tournament.rules.forfeitScore.winner}:
              {tournament.rules.forfeitScore.loser}
            </Badge>
          </CardHeader>
          <CardBody>
            <Stack gap={3}>
              <Text size="sm" tone="muted">
                {s2.organizer.forfeitDesc}{' '}
                <strong>
                  {tournament.rules.forfeitScore.winner}:
                  {tournament.rules.forfeitScore.loser}
                </strong>
              </Text>
              <Inline gap={3} align="end" wrap>
                <Select
                  label={s2.organizer.selectNoShowTeam}
                  value={noShowRegistrationId}
                  onChange={(e) => setNoShowRegistrationId(e.target.value)}
                >
                  <option value="">—</option>
                  {noShowCandidates.map((reg) => (
                    <option key={reg.id} value={reg.id}>
                      {reg.teamName}
                    </option>
                  ))}
                </Select>
                <Button
                  variant="danger"
                  size="md"
                  loading={updateReg.isPending && updateReg.variables.patch.status === 'NO_SHOW'}
                  disabled={!noShowRegistrationId || updateReg.isPending}
                  onClick={() => {
                    if (!noShowRegistrationId) return;
                    updateReg.mutate(
                      {
                        registrationId: noShowRegistrationId,
                        patch: { status: 'NO_SHOW' },
                      },
                      {
                        onSuccess: () => setNoShowRegistrationId(''),
                        onError: handleApiError,
                      },
                    );
                  }}
                >
                  {s2.organizer.markNoShowBtn}
                </Button>
              </Inline>
            </Stack>
          </CardBody>
        </Card>
      )}
      {resolvedMatches.length > 0 && (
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
                const saveScore = (home: number, away: number) => overrideMatch.mutate(
                  { matchId: m.id, body: {
                    status: m.status === 'SCHEDULED' ? 'FINISHED' : m.status,
                    regularScore: { home, away },
                  } },
                  { onError: handleApiError },
                );
                return (
                  <Inline key={m.id} justify="between" wrap gap={3}>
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

                    <Inline gap={2} wrap>
                      <ScoreStepper
                        disabled={overrideMatch.isPending}
                        ariaLabel={`${m.homeDisplayName} override`}
                        value={score.home}
                        pendingValue={overrideMatch.isPending && overrideMatch.variables.matchId === m.id ? overrideMatch.variables.body.regularScore?.home : undefined}
                        onChange={(home) => saveScore(home, score.away)}
                      />
                      <Text as="span" weight="bold">
                        :
                      </Text>
                      <ScoreStepper
                        disabled={overrideMatch.isPending}
                        ariaLabel={`${m.awayDisplayName} override`}
                        value={score.away}
                        pendingValue={overrideMatch.isPending && overrideMatch.variables.matchId === m.id ? overrideMatch.variables.body.regularScore?.away : undefined}
                        onChange={(away) => saveScore(score.home, away)}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={overrideMatch.isPending}
                        loading={overrideMatch.isPending && overrideMatch.variables.matchId === m.id && overrideMatch.variables.body.forfeitedSide === 'HOME'}
                        onClick={() =>
                          overrideMatch.mutate(
                            {
                              matchId: m.id,
                              body: { forfeitedSide: 'HOME' },
                            },
                            { onError: handleApiError },
                          )
                        }
                      >
                        {s2.organizer.forfeitHome}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={overrideMatch.isPending}
                        loading={overrideMatch.isPending && overrideMatch.variables.matchId === m.id && overrideMatch.variables.body.forfeitedSide === 'AWAY'}
                        onClick={() =>
                          overrideMatch.mutate(
                            {
                              matchId: m.id,
                              body: { forfeitedSide: 'AWAY' },
                            },
                            { onError: handleApiError },
                          )
                        }
                      >
                        {s2.organizer.forfeitAway}
                      </Button>
                    </Inline>
                  </Inline>
                );
              })}
            </Stack>
          </CardBody>
        </Card>
      )}
    </Stack>
  );
}
