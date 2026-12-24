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
  const { t, s2 } = useI18n();
  const w = s2.organizer.wizard;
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
                {t.publicTournament.tabMatches}
              </Text>
              <Badge tone="warning">{s2.organizer.schedulePreviewBadge}</Badge>
            </Inline>
            <Badge tone="neutral">
              {preview.matches.length} {w.matchesCountUnit} ·{' '}
              {w.totalDurationLabel}:{' '}
              {formatDurationHoursMinutes(preview.totalDurationMinutes)}
            </Badge>
          </Inline>
        }
      >
        <Stack gap={3}>
          {preview.guidelines.hasWarning && (
            <Alert tone="warning">
              {preview.guidelines.isPlayTimeTooShort &&
                s2.organizer.timeGuidelines.minPlayTimeShortBadge.replace(
                  '{min}',
                  String(preview.guidelines.minPlayTimeMinutes),
                )}
              {preview.guidelines.isPlayTimeTooShort &&
                preview.guidelines.isPresenceTimeTooLong &&
                ' · '}
              {preview.guidelines.isPresenceTimeTooLong &&
                s2.organizer.timeGuidelines.maxPresenceLongBadge.replace(
                  '{presence}',
                  formatDurationHoursMinutes(
                    preview.guidelines.maxPresenceMinutes,
                  ),
                )}
            </Alert>
          )}
          <Alert tone="info">{s2.organizer.schedulePreviewNote}</Alert>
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
