import { useI18n } from '../../i18n/I18nContext';
import {
  Accordion,
  AccordionItem,
  Alert,
  Badge,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import { formatDurationHoursMinutes } from '../../components/domain/formatHelpers';
import { MatchRow } from '../../components/domain/MatchRow';
import type { WizardModel } from './useTournamentWizard';

export function SchedulePreview({
  model,
}: {
  model: Pick<
    WizardModel,
    'preview' | 'schedulePreviewOpen' | 'setSchedulePreviewOpen'
  >;
}) {
  const { t } = useI18n();
  const { preview, schedulePreviewOpen, setSchedulePreviewOpen } = model;
  return (
    <Accordion>
      <AccordionItem
        open={schedulePreviewOpen}
        onToggle={() => setSchedulePreviewOpen((v) => !v)}
        data-testid="wizard-schedule-preview"
        header={
          <Inline justify="between" align="center" wrap gap={2}>
            <Inline gap={2} wrap align="center">
              <Text as="span" size="base" weight="bold">
                {t.fields.schedule}
              </Text>
              <Badge tone="warning">{t.organizer.schedulePreviewBadge}</Badge>
            </Inline>
            <Badge tone="neutral">
              {preview.matches.length} {t.fields.matches} ·{' '}
              {t.organizer.wizard.totalDurationLabel}:{' '}
              {formatDurationHoursMinutes(preview.totalDurationMinutes)}
            </Badge>
          </Inline>
        }
      >
        <Stack gap={3}>
          {preview.guidelines.hasWarning && (
            <Alert tone="warning">
              {preview.guidelines.isPlayTimeTooShort &&
                t.organizer.timeGuidelines.minPlayTimeShortBadge.replace(
                  '{min}',
                  String(preview.guidelines.minPlayTimeMinutes),
                )}
              {preview.guidelines.isPlayTimeTooShort &&
                preview.guidelines.isPresenceTimeTooLong &&
                ' · '}
              {preview.guidelines.isPresenceTimeTooLong &&
                t.organizer.timeGuidelines.maxPresenceLongBadge.replace(
                  '{presence}',
                  formatDurationHoursMinutes(
                    preview.guidelines.maxPresenceMinutes,
                  ),
                )}
            </Alert>
          )}
          <Alert tone="info">{t.organizer.schedulePreviewNote}</Alert>
          <div>
            {preview.matches.map((m) => (
              <MatchRow
                key={m.id}
                match={m}
                groups={preview.groups}
                showScore={false}
              />
            ))}
          </div>
        </Stack>
      </AccordionItem>
    </Accordion>
  );
}
