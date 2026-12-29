import { useState } from 'react';
import { evaluateTournamentTimeGuidelines } from '@pitcheetah/shared/domain/schedule';
import { useI18n } from '../../i18n/I18nContext';
import { formatDurationHoursMinutes } from '../../components/domain/formatHelpers';
import type { TournamentDraft } from '../../components/domain/TournamentFormFields';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Grid,
  Stack,
  Text,
} from '../../components/ui';
import {
  buildFormatSummaryItems,
  resolveRuleTemplateName,
  tournamentToFormatDraft,
} from './formatModel';
import type { TournamentFormatProps } from './types';
import { ScheduleFormatCard } from './ScheduleFormatCard';

export function FormatTab({
  tournament,
  hasStarted,
  isUpdating,
  onUpdateTournament,
  ruleTemplates,
}: TournamentFormatProps) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<TournamentDraft | null>(null);
  const canEditFormat = !tournament.schedulePublished && !hasStarted;
  const isEditing = canEditFormat && draft !== null;

  const guidelines = evaluateTournamentTimeGuidelines(
    isEditing ? { ...tournament, ...draft } : tournament,
  );
  const presenceText = formatDurationHoursMinutes(
    guidelines.maxPresenceMinutes,
  );

  const activeTemplateName = resolveRuleTemplateName(
    ruleTemplates,
    tournament.rules.templateId,
    t.organizer.rulesEditor.fallbackTemplateNames,
  );

  const summaryItems = buildFormatSummaryItems(
    tournament,
    activeTemplateName,
    canEditFormat,
    t,
  );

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

      {isEditing ? (
        <ScheduleFormatCard
          tournament={tournament}
          draft={draft}
          isUpdating={isUpdating}
          ruleTemplates={ruleTemplates}
          actions={{
            onChangeDraft: setDraft,
            onCancel: () => setDraft(null),
            onSave: onUpdateTournament,
          }}
        />
      ) : (
        <Card>
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {t.organizer.tTabFormat}
            </Text>
            {canEditFormat ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setDraft(tournamentToFormatDraft(tournament, t))}
              >
                {t.actions.edit}
              </Button>
            ) : (
              tournament.schedulePublished && (
                <Badge tone="primary">
                  {t.organizer.schedulePublishedBadge}
                </Badge>
              )
            )}
          </CardHeader>
          <CardBody>
            <Stack gap={4}>
              {!canEditFormat && (
                <Alert tone="info">{t.organizer.formatLockedNotice}</Alert>
              )}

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

              {!canEditFormat && (
                <Checkbox
                  label={t.fields.showScoresPublicly}
                  checked={tournament.showScoresPublicly}
                  disabled={isUpdating}
                  onChange={(e) =>
                    onUpdateTournament({
                      showScoresPublicly: e.target.checked,
                    })
                  }
                />
              )}
            </Stack>
          </CardBody>
        </Card>
      )}
    </Stack>
  );
}
