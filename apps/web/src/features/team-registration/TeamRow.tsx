import { formatFullTeamName } from '@pitcheetah/shared/domain/sfv';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import { SwissClubAutocomplete } from '../../components/domain/SwissClubAutocomplete';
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
  choices,
  onChange,
  onRemove,
}: {
  row: DraftTeamRow;
  idx: number;
  choices: {
    openTournaments: OpenTournaments;
    trainerTeams: TeamChoice[];
  };
  onChange: (patch: Partial<Omit<DraftTeamRow, 'key'>>) => void;
  onRemove?: () => void;
}) {
  const { openTournaments, trainerTeams } = choices;
  const { t } = useI18n();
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
              {t.registration.teamNumber.replace('{number}', String(idx + 1))}
            </Badge>
            {onRemove && (
              <Button variant="ghost" size="sm" onClick={onRemove}>
                {t.actions.remove}
              </Button>
            )}
          </Inline>

          {trainerTeams.length > 0 && (
            <Select
              size="sm"
              label={t.registration.savedTeamPickerLabel}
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
              <option value="">{t.registration.savedTeamManualOption}</option>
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
              label={t.fields.tournamentOrCategory}
              value={selectedTour?.id ?? ''}
              onChange={(e) => onChange({ tournamentId: e.target.value })}
              required
            >
              {!selectedTour && (
                <option value="" disabled>
                  {t.fields.tournamentOrCategory}
                </option>
              )}
              {openTournaments.map((tour) => {
                const free = Math.max(
                  0,
                  tour.maxTeams - tour.confirmedTeamsCount,
                );
                return (
                  <option key={tour.id} value={tour.id}>
                    {formatTournamentLabel(tour, t)}
                    {tour.date && tour.startTime
                      ? ` · ${tour.date} ${tour.startTime}`
                      : ''}{' '}
                    —{' '}
                    {free > 0
                      ? `${free} ${t.directory.spotsLeft}`
                      : t.registrationStatuses.WAITLISTED}
                  </option>
                );
              })}
            </Select>

            <SwissClubAutocomplete
              label={t.fields.club}
              maxLength={FIELD_MAX_LENGTH.clubName}
              value={row.clubName}
              onChange={(clubName) => onChange({ clubName })}
              onSelect={(club: SwissClub) => onChange({ clubName: club.name })}
              optionLabel={(club) =>
                t.club.suggestionDetails
                  .replace('{number}', club.sfvClubNumber)
                  .replace(
                    '{association}',
                    t.regionalAssociations[club.regionalAssociation],
                  )
              }
              placeholder="FC Muster"
              required
            />

            <Input
              label={t.fields.teamSuffix}
              maxLength={FIELD_MAX_LENGTH.teamSuffix}
              value={row.teamName}
              onChange={(e) => onChange({ teamName: e.target.value })}
              placeholder={t.fields.teamSuffixPlaceholder}
            />
          </Grid>

          {row.clubName.trim() && (
            <Text size="xs" tone="muted">
              {t.registration.fullTeamNameLabel}:{' '}
              <strong>{formatFullTeamName(row.clubName, row.teamName)}</strong>
            </Text>
          )}

          <Checkbox
            label={t.registration.sameResponsibleLabel}
            checked={row.sameResponsibleAsSubmitter}
            onChange={(e) =>
              onChange({ sameResponsibleAsSubmitter: e.target.checked })
            }
          />

          {!row.sameResponsibleAsSubmitter && (
            <Grid columns={3} gap={3}>
              <Input
                size="sm"
                label={t.registration.teamResponsibleNameLabel}
                maxLength={FIELD_MAX_LENGTH.fullName}
                value={row.coachName}
                onChange={(e) => onChange({ coachName: e.target.value })}
                placeholder="Anna Beispiel"
                required
              />
              <Input
                size="sm"
                type="email"
                label={t.registration.teamResponsibleEmailLabel}
                maxLength={FIELD_MAX_LENGTH.email}
                value={row.coachEmail}
                onChange={(e) => onChange({ coachEmail: e.target.value })}
                placeholder="trainer@verein.ch"
                required
              />
              <Input
                size="sm"
                type="tel"
                label={t.registration.teamResponsiblePhoneLabel}
                maxLength={FIELD_MAX_LENGTH.phone}
                value={row.coachPhone}
                onChange={(e) => onChange({ coachPhone: e.target.value })}
                placeholder="+41 79 987 65 43"
                required
              />
            </Grid>
          )}

          {willWaitlist && (
            <Alert tone="warning">{t.registration.waitlistWarning}</Alert>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
