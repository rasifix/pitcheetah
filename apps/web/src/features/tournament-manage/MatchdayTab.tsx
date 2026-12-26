import { useState } from 'react';
import {
  canOrganizerForfeitMatch,
  canOrganizerModifyMatchResults,
} from '@pitcheetah/shared/domain/rounds';
import { isActiveConfirmedRegistration } from '@pitcheetah/shared/domain/sfv';
import type { ApiRegistrationDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Select,
  Stack,
  Text,
} from '../../components/ui';
import type { Management } from './useTournamentManagement';
import { MatchOverrideCard } from './MatchOverrideCard';

export function MatchdayTab({
  tournament,
  registrations,
  updateReg,
  overrideMatch,
  handleApiError,
  resolvedMatches,
  updateGroupOrder,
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
  | 'standings'
> & { registrations: ApiRegistrationDto[]; active: boolean }) {
  const { t } = useI18n();
  // No-Show selector (holds real registrationId, never slot ID)
  const [noShowRegistrationId, setNoShowRegistrationId] = useState('');
  const noShowCandidates = registrations.filter((reg) =>
    isActiveConfirmedRegistration(reg.status),
  );

  // Tiebreak draft orders per groupId
  const [tieDrafts, setTieDrafts] = useState<Record<string, string[]>>({});
  const unresolvedGroups = standings.filter((gs) => gs.hasUnresolvedTie);
  const canForfeit = canOrganizerForfeitMatch(tournament);
  const canEditResults = canOrganizerModifyMatchResults(tournament);

  if (!active) return null;

  if (!canForfeit) {
    return (
      <Stack gap={5}>
        <Alert tone="info">{t.organizer.matchdayRequiresPublishedSchedule}</Alert>
      </Stack>
    );
  }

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
                {t.organizer.tieResolverTitle} — {t.fields.group}{' '}
                {gs.groupName}
              </Text>
            </CardHeader>
            <CardBody>
              <Stack gap={3}>
                <Text size="sm" tone="muted">
                  {t.organizer.tieResolverDesc}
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
                          {t.organizer.moveUp}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={idx === currentOrder.length - 1}
                          onClick={() => swapOrder(idx, idx + 1)}
                        >
                          {t.organizer.moveDown}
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
                    loading={
                      updateGroupOrder.isPending &&
                      updateGroupOrder.variables.groupId === gs.groupId
                    }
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
                    {t.organizer.confirmOrderBtn}
                  </Button>
                </Inline>
              </Stack>
            </CardBody>
          </Card>
        );
      })}

      {noShowCandidates.length > 0 && tournament.matches.length > 0 && (
        <Card>
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {t.organizer.forfeitHeading}
            </Text>
            <Badge tone="warning">
              {tournament.rules.forfeitScore.winner}:
              {tournament.rules.forfeitScore.loser}
            </Badge>
          </CardHeader>
          <CardBody>
            <Stack gap={3}>
              <Text size="sm" tone="muted">
                {t.organizer.forfeitDesc}{' '}
                <strong>
                  {tournament.rules.forfeitScore.winner}:
                  {tournament.rules.forfeitScore.loser}
                </strong>
              </Text>
              <Inline gap={3} align="end" wrap>
                <Select
                  label={t.organizer.selectNoShowTeam}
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
                  loading={
                    updateReg.isPending &&
                    updateReg.variables.patch.status === 'NO_SHOW'
                  }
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
                  {t.organizer.markNoShowBtn}
                </Button>
              </Inline>
            </Stack>
          </CardBody>
        </Card>
      )}

      <MatchOverrideCard
        resolvedMatches={resolvedMatches}
        overrideMatch={overrideMatch}
        handleApiError={handleApiError}
        canEditResults={canEditResults}
      />
    </Stack>
  );
}
