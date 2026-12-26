import { useState } from 'react';
import {
  checkSfvPlayerAge,
  getSfvAllowedBirthYears,
  isActiveConfirmedRegistration,
  isSfvPlayerBirthYearValid,
} from '@pitcheetah/shared/domain/sfv';
import { getEventDataPurgeDate } from '@pitcheetah/shared/domain/retention';
import type { PrivatePlayer } from '@pitcheetah/shared/domain/types';
import type { ApiRegistrationDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CheckCircle,
  Inline,
  Select,
  Stack,
  Table,
  Text,
} from '../../components/ui';
import type { TableColumn } from '../../components/ui';
import type { Management } from './useTournamentManagement';
import { OrganizerPlayerListModal } from './OrganizerPlayerListModal';
import { PurgePlayerListsModal } from './PurgePlayerListsModal';

export function PlayerListsTab({
  event,
  tournament,
  registrations,
  hasStarted,
  updateTournament,
  purgePlayerLists,
  handleApiError,
}: Pick<
  Management,
  | 'event'
  | 'tournament'
  | 'registrations'
  | 'hasStarted'
  | 'updateTournament'
  | 'purgePlayerLists'
  | 'handleApiError'
>) {
  const { t, s2 } = useI18n();
  const [purgeOpen, setPurgeOpen] = useState(false);
  const [editingReg, setEditingReg] = useState<ApiRegistrationDto | null>(null);
  const purgeDate = getEventDataPurgeDate(event.endDate);
  const playerColumns: TableColumn<PrivatePlayer>[] = [
    {
      key: 'jersey',
      header: s2.trainerPortal.jerseyNumber,
      numeric: true,
      render: (p) => `#${p.jerseyNumber}`,
    },
    {
      key: 'name',
      header: `${s2.trainerPortal.firstName} / ${s2.trainerPortal.lastName}`,
      render: (p) => (
        <Text as="span" weight="semibold">
          {p.firstName} {p.lastName}
        </Text>
      ),
    },
    {
      key: 'dob',
      header: s2.trainerPortal.dateOfBirth,
      numeric: true,
      render: (p) => p.dateOfBirth,
    },
    {
      key: 'sfv',
      header: 'SFV',
      render: (p) => {
        const check = checkSfvPlayerAge(
          tournament.sfvCategory,
          p.dateOfBirth,
          tournament.date,
        );
        if (check === 'ELIGIBLE') {
          return <CheckCircle label={s2.organizer.ageOk} />;
        }
        if (check === 'YOUNGER_PLAYING_UP') {
          return (
            <Badge tone="primary">
              {s2.organizer.wizard.ageYoungerPlayingUp}
            </Badge>
          );
        }
        return (
          <Badge tone="warning">{s2.organizer.wizard.ageInvalidWarning}</Badge>
        );
      },
    },
  ];

  return (
    <>
      <Stack gap={5}>
        <Card>
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {s2.organizer.playersPrivacyHeading}
            </Text>
            {tournament.playerListRequired && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setPurgeOpen(true)}
              >
                {s2.organizer.purgeNowBtn}
              </Button>
            )}
          </CardHeader>
          <CardBody>
            <Stack gap={4}>
              <Select
                label={s2.organizer.playerListPolicyLabel}
                value={tournament.playerListRequired ? 'MANDATORY' : 'NONE'}
                disabled={hasStarted || updateTournament.isPending}
                onChange={(e) =>
                  updateTournament.mutate(
                    {
                      tournamentId: tournament.id,
                      patch: {
                        playerListRequired: e.target.value === 'MANDATORY',
                      },
                    },
                    { onError: handleApiError },
                  )
                }
              >
                <option value="MANDATORY">
                  {s2.organizer.playerListMandatory}
                </option>
                <option value="NONE">{s2.organizer.playerListNone}</option>
              </Select>

              {!tournament.playerListRequired ? (
                <Alert tone="info">{s2.organizer.noPlayerListNotice}</Alert>
              ) : (
                (() => {
                  const allowed = getSfvAllowedBirthYears(
                    tournament.sfvCategory,
                    tournament.date,
                  );
                  return (
                    <Alert tone="info">
                      <strong>
                        {s2.organizer.wizard.allowedBirthYearsLabel} (
                        {t.categories[tournament.sfvCategory]} ·{' '}
                        {allowed.seasonLabel}):
                      </strong>{' '}
                      {allowed.allowedSummary} · {s2.organizer.purgeNotice}:{' '}
                      <strong>{purgeDate}</strong>
                      {event.playerListsPurgedAt
                        ? ` (${s2.organizer.purgedDone} ${event.playerListsPurgedAt.slice(0, 10)})`
                        : ''}
                    </Alert>
                  );
                })()
              )}
            </Stack>
          </CardBody>
        </Card>

        {tournament.playerListRequired &&
          registrations
            .filter((r) => isActiveConfirmedRegistration(r.status))
            .map((reg) => {
              const invalidCount = reg.players.filter(
                (p) =>
                  !isSfvPlayerBirthYearValid(
                    checkSfvPlayerAge(
                      tournament.sfvCategory,
                      p.dateOfBirth,
                      tournament.date,
                    ),
                  ),
              ).length;
              return (
                <Card
                  key={reg.id}
                  tone={invalidCount > 0 ? 'highlight' : 'default'}
                >
                  <CardHeader>
                    <Inline gap={2} wrap>
                      <Text as="h3" size="base" weight="bold">
                        {reg.teamName}
                      </Text>
                      {invalidCount > 0 && (
                        <Badge tone="warning">
                          {invalidCount} ×{' '}
                          {s2.organizer.wizard.ageInvalidWarning}
                        </Badge>
                      )}
                    </Inline>
                    <Inline gap={2} align="center">
                      <Badge
                        tone={reg.players.length === 0 ? 'warning' : 'neutral'}
                      >
                        {reg.players.length} / {tournament.maxSquadSize}
                      </Badge>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setEditingReg(reg)}
                      >
                        {s2.organizer.editPlayerListBtn}
                      </Button>
                    </Inline>
                  </CardHeader>
                  <CardBody compact>
                    {reg.players.length === 0 ? (
                      <Text size="sm" tone="muted">
                        —
                      </Text>
                    ) : (
                      <Table
                        columns={playerColumns}
                        rows={reg.players}
                        rowKey={(p) => p.id}
                      />
                    )}
                  </CardBody>
                </Card>
              );
            })}
      </Stack>

      {editingReg && (
        <OrganizerPlayerListModal
          eventId={event.id}
          tournament={tournament}
          registration={editingReg}
          onClose={() => setEditingReg(null)}
        />
      )}

      <PurgePlayerListsModal
        purgePlayerLists={purgePlayerLists}
        handleApiError={handleApiError}
        purgeOpen={purgeOpen}
        setPurgeOpen={setPurgeOpen}
      />
    </>
  );
}
