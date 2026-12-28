import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Card,
  CardBody,
  CardHeader,
  ChoiceCard,
  Grid,
  Input,
  Stack,
  Text,
} from '../../components/ui';
import type { CreateTournamentInput } from '../../api/types';
import type { DraftUpdater, WizardSchedulePreview } from './wizardTypes';
import type { ReactNode } from 'react';
import { PLAYTIME_PRESETS } from './presets';

export function PlayTimeStep({
  draft,
  onUpdateDraft,
  preview,
  footerNav,
  durationSummaryLine,
}: {
  draft: CreateTournamentInput;
  onUpdateDraft: DraftUpdater;
  preview: WizardSchedulePreview;
  footerNav: ReactNode;
  durationSummaryLine: ReactNode;
}) {
  const { t } = useI18n();
  const updateDraft = onUpdateDraft;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {t.organizer.wizard.qPlayTimeTitle}
          </Text>
          <Text size="sm" tone="muted">
            {t.organizer.wizard.qPlayTimeSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Grid columns={3} gap={2}>
            {PLAYTIME_PRESETS.map((min) => (
              <ChoiceCard
                key={min}
                compact
                title={`${min} min`}
                selected={draft.playTimeMinutes === min}
                onClick={() => updateDraft('playTimeMinutes', min)}
              />
            ))}
          </Grid>
          <Input
            size="sm"
            label={t.organizer.wizard.customNumberLabel}
            type="number"
            min={5}
            max={45}
            value={draft.playTimeMinutes}
            onChange={(e) =>
              updateDraft(
                'playTimeMinutes',
                Math.max(5, Number.parseInt(e.target.value, 10) || 10),
              )
            }
          />
          <Alert tone={preview.guidelines.hasWarning ? 'warning' : 'info'}>
            {durationSummaryLine}
          </Alert>
        </Stack>
      </CardBody>
      {footerNav}
    </Card>
  );
}
