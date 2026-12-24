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
import type { WizardModel } from './useTournamentWizard';
import type { ReactNode } from 'react';

export function ModeStep({
  model,
  footerNav,
}: {
  model: Pick<WizardModel, 'draft' | 'updateDraft' | 'validModes' | 'preview'>;
  footerNav: ReactNode;
}) {
  const { t, s2 } = useI18n();
  const w = s2.organizer.wizard;
  const { draft, updateDraft, validModes, preview } = model;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {w.qModeTitle}
          </Text>
          <Text size="sm" tone="muted">
            {w.qModeSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Stack gap={2}>
            {validModes.map((m: PlayingMode) => (
              <ChoiceCard
                key={m}
                title={s2.organizer.modes[m]}
                description={w.modeDescriptions[m]}
                selected={draft.playingMode === m}
                onClick={() => updateDraft('playingMode', m)}
              />
            ))}
          </Stack>

          {draft.groupCount === 2 &&
            draft.playingMode === 'GROUP_AND_KNOCKOUT' && (
              <Checkbox
                label={s2.organizer.includeLowerPlacement}
                checked={draft.includeLowerPlacementGames}
                onChange={(e) =>
                  updateDraft('includeLowerPlacementGames', e.target.checked)
                }
              />
            )}

          <Alert tone="info">
            <strong>{w.matchesSummaryHint}:</strong> {preview.matches.length}{' '}
            {w.matchesCountUnit} · {draft.fieldCount}{' '}
            {draft.fieldCount === 1 ? t.common.field : w.fieldsCountUnit} ·{' '}
            {w.totalDurationLabel}:{' '}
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
