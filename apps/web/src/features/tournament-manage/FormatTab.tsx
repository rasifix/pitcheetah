import { evaluateTournamentTimeGuidelines } from '@pitcheetah/shared/domain/schedule';
import type { TournamentRuleTemplate } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  formatDurationHoursMinutes,
  formatStrengthLevels,
} from '../../components/domain/formatHelpers';
import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Grid,
  Stack,
  Text,
} from '../../components/ui';
import type { Management } from './useTournamentManagement';
import { ScheduleFormatCard } from './ScheduleFormatCard';

export function FormatTab({
  tournament,
  hasStarted,
  updateTournament,
  handleApiError,
  ruleTemplates,
}: Pick<
  Management,
  'tournament' | 'hasStarted' | 'updateTournament' | 'handleApiError'
> & { ruleTemplates?: TournamentRuleTemplate[] }) {
  const { t } = useI18n();
  const canEditFormat = !tournament.schedulePublished && !hasStarted;
  const guidelines = evaluateTournamentTimeGuidelines(tournament);
  const presenceText = formatDurationHoursMinutes(
    guidelines.maxPresenceMinutes,
  );

  const re = t.organizer.rulesEditor;
  const activeTemplateName =
    ruleTemplates?.find((tpl) => tpl.id === tournament.rules.templateId)?.name ??
    re.fallbackTemplateNames[tournament.rules.templateId] ??
    tournament.rules.templateId;

  const summaryItems = [
    {
      label: t.fields.sfvCategory,
      value: t.categories[tournament.sfvCategory],
    },
    {
      label: t.fields.strengthLevel,
      value: formatStrengthLevels(tournament.strengthLevels, t.strengthLevels),
    },
    { label: t.fields.maxTeams, value: String(tournament.maxTeams) },
    { label: t.fields.groupCount, value: String(tournament.groupCount) },
    { label: t.fields.fieldCount, value: String(tournament.fieldCount) },
    {
      label: t.fields.playingMode,
      value: t.playingModes[tournament.playingMode],
    },
    {
      label: t.fields.playTimeMinutes,
      value: String(tournament.playTimeMinutes),
    },
    {
      label: t.fields.pauseMinutes,
      value: String(tournament.pauseMinutes),
    },
    {
      label: t.fields.playersOnPitch,
      value:
        tournament.playersOnPitch === 'SFV'
          ? t.regulations.sfvFormatDesc
          : tournament.playersOnPitch,
    },
    { label: t.fields.maxSquadSize, value: String(tournament.maxSquadSize) },
    { label: re.templateLabel, value: activeTemplateName },
    {
      label: t.organizer.withRefereeLabel,
      value: tournament.withReferee ? t.common.yes : t.common.no,
    },
  ];

  return (
    <Stack gap={5}>
      {guidelines.hasWarning && (
        <Alert tone="warning">
          {guidelines.isPlayTimeTooShort &&
            t.organizer.timeGuidelines.minPlayTimeShortBadge.replace(
              '{min}',
              String(guidelines.minPlayTimeMinutes),
            )}
          {guidelines.isPlayTimeTooShort &&
            guidelines.isPresenceTimeTooLong &&
            ' · '}
          {guidelines.isPresenceTimeTooLong &&
            t.organizer.timeGuidelines.maxPresenceLongBadge.replace(
              '{presence}',
              presenceText,
            )}
        </Alert>
      )}

      {canEditFormat ? (
        <ScheduleFormatCard
          tournament={tournament}
          updateTournament={updateTournament}
          handleApiError={handleApiError}
          ruleTemplates={ruleTemplates}
        />
      ) : (
        <Card>
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {t.organizer.tTabFormat}
            </Text>
            {tournament.schedulePublished && (
              <Badge tone="primary">{t.organizer.schedulePublishedBadge}</Badge>
            )}
          </CardHeader>
          <CardBody>
            <Stack gap={4}>
              <Alert tone="info">{t.organizer.formatLockedNotice}</Alert>

              <Grid columns={3} gap={3}>
                {summaryItems.map((item) => (
                  <Stack key={item.label} gap={1}>
                    <Text size="xs" weight="semibold" tone="muted">
                      {item.label}
                    </Text>
                    <Text size="sm" weight="semibold">
                      {item.value}
                    </Text>
                  </Stack>
                ))}
              </Grid>

              <Checkbox
                label={t.fields.showScoresPublicly}
                checked={tournament.showScoresPublicly}
                disabled={updateTournament.isPending}
                onChange={(e) =>
                  updateTournament.mutate(
                    {
                      tournamentId: tournament.id,
                      patch: { showScoresPublicly: e.target.checked },
                    },
                    { onError: handleApiError },
                  )
                }
              />
            </Stack>
          </CardBody>
        </Card>
      )}
    </Stack>
  );
}
