import { useI18n } from '../../i18n/I18nContext';
import { Grid, Input, Stack, Text } from '../../components/ui';
import type { RegistrationWindowDraft } from './registrationWindowModel';

export function RegistrationWindowFields({
  value,
  lockedOpening,
  invalidRange,
  onChange,
}: {
  value: RegistrationWindowDraft;
  lockedOpening: boolean;
  invalidRange: boolean;
  onChange: (patch: Partial<RegistrationWindowDraft>) => void;
}) {
  const { t } = useI18n();
  return (
    <Stack gap={3}>
      {!lockedOpening && (
        <Grid columns={2} gap={4}>
          <Input
            label={t.organizer.publishOpenDateLabel}
            type="date"
            value={value.openDate}
            onChange={(e) => onChange({ openDate: e.target.value })}
          />
          <Input
            label={t.organizer.publishOpenTimeLabel}
            type="time"
            value={value.openTime}
            onChange={(e) => onChange({ openTime: e.target.value })}
          />
        </Grid>
      )}
      <Grid columns={2} gap={4}>
        <Input
          label={t.organizer.publishCloseDateLabel}
          type="date"
          value={value.closeDate}
          onChange={(e) => onChange({ closeDate: e.target.value })}
        />
        <Input
          label={t.organizer.publishCloseTimeLabel}
          type="time"
          value={value.closeTime}
          onChange={(e) => onChange({ closeTime: e.target.value })}
        />
      </Grid>
      {invalidRange && (
        <Text size="xs" tone="danger">
          {t.organizer.deadlineMustFollowOpening}
        </Text>
      )}
      {lockedOpening && (
        <Text size="xs" tone="muted">
          {t.organizer.openingTimeLocked}
        </Text>
      )}
    </Stack>
  );
}
