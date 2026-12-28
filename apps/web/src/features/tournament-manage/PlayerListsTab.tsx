import { useState } from 'react';
import {
  checkSfvPlayerAge,
  getSfvAllowedBirthYears,
  isActiveConfirmedRegistration,
  isSfvPlayerBirthYearValid,
} from '@pitcheetah/shared/domain/sfv';
import { getEventDataPurgeDate } from '@pitcheetah/shared/domain/retention';
import type { PrivatePlayer } from '@pitcheetah/shared/domain/types';
import type {
  ApiRegistrationDto,
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  CheckCircle,
  Inline,
  Stack,
  Table,
  Text,
} from '../../components/ui';
import type { TableColumn } from '../../components/ui';
import type { PurgePlayerListsActions, TournamentPatch } from './types';
import { OrganizerPlayerListModal } from './OrganizerPlayerListModal';
import { PurgePlayerListsModal } from './PurgePlayerListsModal';

export function PlayerListsTab({
  event,
  tournament,
  registrations,
  tournamentUpdate,
  purge,
}: {
  event: OrganizerEventDetailDto;
  tournament: OrganizerTournamentDto;
  registrations: ApiRegistrationDto[];
  tournamentUpdate: {
    hasStarted: boolean;
    isUpdating: boolean;
    onUpdate: (patch: TournamentPatch) => void;
  };
  purge: PurgePlayerListsActions;
}) {
  const {
    hasStarted,
    isUpdating,
    onUpdate: onUpdateTournament,
  } = tournamentUpdate;
  const { t } = useI18n();
  const [purgeOpen, setPurgeOpen] = useState(false);
  const [editingReg, setEditingReg] = useState<ApiRegistrationDto | null>(null);
  const purgeDate = getEventDataPurgeDate(event.endDate);
  const playerColumns: TableColumn<PrivatePlayer>[] = [
    {
      key: 'jersey',
      header: t.fields.jerseyNumber,
      numeric: true,
      render: (p) => `#${p.jerseyNumber}`,
    },
    {
      key: 'name',
      header: `${t.fields.firstName} / ${t.fields.lastName}`,
      render: (p) => (
        <Text as="span" weight="semibold">
          {p.firstName} {p.lastName}
        </Text>
      ),
    },
    {
      key: 'dob',
      header: t.fields.dateOfBirth,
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
          return <CheckCircle label={t.organizer.ageOk} />;
        }
        if (check === 'YOUNGER_PLAYING_UP') {
          return (
            <Badge tone="primary">
              {t.organizer.wizard.ageYoungerPlayingUp}
            </Badge>
          );
        }
        return (
          <Badge tone="warning">{t.organizer.wizard.ageInvalidWarning}</Badge>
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
              {t.organizer.playersPrivacyHeading}
            </Text>
            {tournament.playerListRequired && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setPurgeOpen(true)}
              >
                {t.organizer.purgeNowBtn}
              </Button>
            )}
          </CardHeader>
          <CardBody>
            <Stack gap={4}>
              <Checkbox
                label={t.fields.playerList}
                checked={tournament.playerListRequired}
                disabled={hasStarted || isUpdating}
                onChange={(e) =>
                  onUpdateTournament({
                    playerListRequired: e.target.checked,
                  })
                }
              />

              {!tournament.playerListRequired ? (
                <Alert tone="info">{t.organizer.noPlayerListNotice}</Alert>
              ) : (
                (() => {
                  const allowed = getSfvAllowedBirthYears(
                    tournament.sfvCategory,
                    tournament.date,
                  );
                  return (
                    <Alert tone="info">
                      <strong>
                        {t.organizer.wizard.allowedBirthYearsLabel} (
                        {t.categories[tournament.sfvCategory]} ·{' '}
                        {allowed.seasonLabel}):
                      </strong>{' '}
                      {allowed.allowedSummary} · {t.organizer.purgeNotice}:{' '}
                      <strong>{purgeDate}</strong>
                      {event.playerListsPurgedAt
                        ? ` (${t.organizer.purgedDone} ${event.playerListsPurgedAt.slice(0, 10)})`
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
                          {t.organizer.wizard.ageInvalidWarning}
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
                        {t.organizer.editPlayerListBtn}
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
        open={purgeOpen}
        busy={purge.isPending}
        error={purge.error}
        onClose={() => setPurgeOpen(false)}
        onConfirm={() => purge.onPurge(() => setPurgeOpen(false))}
      />
    </>
  );
}
