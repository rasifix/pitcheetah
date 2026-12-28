import type { PlayingMode } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  ChoiceCard,
  Stack,
  Text,
} from '../../components/ui';
import { formatDurationHoursMinutes } from '../../components/domain/formatHelpers';
import type { CreateTournamentInput } from '../../api/types';
import type { DraftUpdater, WizardSchedulePreview } from './wizardTypes';
import type { ReactNode } from 'react';

export function ModeStep({
  draft,
  onUpdateDraft,
  validModes,
  preview,
  footerNav,
}: {
  draft: CreateTournamentInput;
  onUpdateDraft: DraftUpdater;
  validModes: PlayingMode[];
  preview: WizardSchedulePreview;
  footerNav: ReactNode;
}) {
  const { t } = useI18n();
  const updateDraft = onUpdateDraft;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {t.organizer.wizard.qModeTitle}
          </Text>
          <Text size="sm" tone="muted">
            {t.organizer.wizard.qModeSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Stack gap={2}>
            {validModes.map((m: PlayingMode) => (
              <ChoiceCard
                key={m}
                title={t.playingModes[m]}
                description={t.organizer.wizard.modeDescriptions[m]}
                selected={draft.playingMode === m}
                onClick={() => updateDraft('playingMode', m)}
              />
            ))}
          </Stack>

          {draft.groupCount === 2 &&
            draft.playingMode === 'GROUP_AND_KNOCKOUT' && (
              <Checkbox
                label={t.organizer.includeLowerPlacement}
                checked={draft.includeLowerPlacementGames}
                onChange={(e) =>
                  updateDraft('includeLowerPlacementGames', e.target.checked)
                }
              />
            )}

          <Alert tone="info">
            <strong>{t.organizer.wizard.matchesSummaryHint}:</strong> {preview.matches.length}{' '}
            {t.fields.matches} · {draft.fieldCount}{' '}
            {draft.fieldCount === 1 ? t.fields.field : t.fields.fields} ·{' '}
            {t.organizer.wizard.totalDurationLabel}:{' '}
            <strong>
              {formatDurationHoursMinutes(preview.totalDurationMinutes)}
            </strong>
          </Alert>
        </Stack>
      </CardBody>
      {footerNav}
    </Card>
  );
}
