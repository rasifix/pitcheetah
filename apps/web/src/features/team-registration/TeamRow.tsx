import { formatFullTeamName } from '@pitcheetah/shared/domain/sfv';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  Checkbox,
  Grid,
  Inline,
  Input,
  Stack,
  Text,
  Select,
} from '../../components/ui';
import type { DraftTeamRow, OpenTournaments, TeamChoice } from './types';

export function TeamRow({
  row,
  idx,
  openTournaments,
  trainerTeams,
  onChange,
  onRemove,
}: {
  row: DraftTeamRow;
  idx: number;
  openTournaments: OpenTournaments;
  trainerTeams: TeamChoice[];
  onChange: (patch: Partial<Omit<DraftTeamRow, 'key'>>) => void;
  onRemove?: () => void;
}) {
  const { t, s2, ta } = useI18n();
  const selectedTour = openTournaments.find((x) => x.id === row.tournamentId);
  const willWaitlist =
    selectedTour !== undefined &&
    selectedTour.confirmedTeamsCount >= selectedTour.maxTeams;

  return (
    <Card tone="subtle">
      <CardBody compact>
        <Stack gap={3}>
          <Inline justify="between">
            <Badge tone="neutral">
              {s2.registration.teamNumber.replace('{number}', String(idx + 1))}
            </Badge>
            {onRemove && (
              <Button variant="ghost" size="sm" onClick={onRemove}>
                {s2.registration.removeTeam}
              </Button>
            )}
          </Inline>

          {trainerTeams.length > 0 && (
            <Select
              size="sm"
              label={ta.regSavedTeamPickerLabel}
              value=""
              onChange={(e) => {
                const picked = trainerTeams.find(
                  (tm) => tm.id === e.target.value,
                );
                if (!picked) return;
                const matchingTour = openTournaments.find(
                  (tour) => tour.sfvCategory === picked.sfvCategory,
                );

                onChange({
                  clubName: picked.clubName,
                  teamName: picked.teamSuffix ?? '',
                  tournamentId: matchingTour?.id ?? row.tournamentId,
                });
              }}
            >
              <option value="">{ta.regSavedTeamManualOption}</option>
              {trainerTeams.map((tm) => (
                <option key={tm.id} value={tm.id}>
                  {formatFullTeamName(tm.clubName, tm.teamSuffix)} (
                  {t.categories[tm.sfvCategory]})
                </option>
              ))}
            </Select>
          )}

          <Grid columns={3} gap={3}>
            <Select
              label={s2.registration.tournamentLabel}
              value={selectedTour?.id ?? ''}
              onChange={(e) => onChange({ tournamentId: e.target.value })}
              required
            >
              {!selectedTour && (
                <option value="" disabled>
                  {s2.registration.tournamentLabel}
                </option>
              )}
              {openTournaments.map((tour) => {
                const free = Math.max(
                  0,
                  tour.maxTeams - tour.confirmedTeamsCount,
                );
                return (
                  <option key={tour.id} value={tour.id}>
                    {tour.customName} ({t.categories[tour.sfvCategory]}) —{' '}
                    {free > 0
                      ? `${free} ${t.directory.spotsLeft}`
                      : t.common.waitlist}
                  </option>
                );
              })}
            </Select>

            <Input
              label={s2.registration.clubNameLabel}
              maxLength={FIELD_MAX_LENGTH.clubName}
              value={row.clubName}
              onChange={(e) => onChange({ clubName: e.target.value })}
              placeholder="FC Muster"
              required
            />

            <Input
              label={s2.registration.teamNameLabel}
              maxLength={FIELD_MAX_LENGTH.teamSuffix}
              value={row.teamName}
              onChange={(e) => onChange({ teamName: e.target.value })}
              placeholder={s2.registration.teamNamePlaceholder}
            />
          </Grid>

          {row.clubName.trim() && (
            <Text size="xs" tone="muted">
              {s2.registration.fullTeamNameLabel}:{' '}
              <strong>{formatFullTeamName(row.clubName, row.teamName)}</strong>
            </Text>
          )}

          <Checkbox
            label={s2.registration.sameResponsibleLabel}
            checked={row.sameResponsibleAsSubmitter}
            onChange={(e) =>
              onChange({ sameResponsibleAsSubmitter: e.target.checked })
            }
          />

          {!row.sameResponsibleAsSubmitter && (
            <Grid columns={3} gap={3}>
              <Input
                size="sm"
                label={s2.registration.teamResponsibleNameLabel}
                maxLength={FIELD_MAX_LENGTH.fullName}
                value={row.coachName}
                onChange={(e) => onChange({ coachName: e.target.value })}
                placeholder="Anna Beispiel"
                required
              />
              <Input
                size="sm"
                type="email"
                label={s2.registration.teamResponsibleEmailLabel}
                maxLength={FIELD_MAX_LENGTH.email}
                value={row.coachEmail}
                onChange={(e) => onChange({ coachEmail: e.target.value })}
                placeholder="trainer@verein.ch"
                required
              />
              <Input
                size="sm"
                type="tel"
                label={s2.registration.teamResponsiblePhoneLabel}
                maxLength={FIELD_MAX_LENGTH.phone}
                value={row.coachPhone}
                onChange={(e) => onChange({ coachPhone: e.target.value })}
                placeholder="+41 79 987 65 43"
                required
              />
            </Grid>
          )}

          {willWaitlist && (
            <Alert tone="warning">{s2.registration.waitlistWarning}</Alert>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
