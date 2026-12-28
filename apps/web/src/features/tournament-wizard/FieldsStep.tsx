import { useI18n } from '../../i18n/I18nContext';
import {
  Card,
  CardBody,
  CardHeader,
  ChoiceCard,
  Grid,
  Stack,
  Text,
} from '../../components/ui';
import type { CreateTournamentInput } from '../../api/types';
import type { DraftUpdater } from './wizardTypes';
import type { ReactNode } from 'react';
import { FIELD_PRESETS } from './presets';

export function FieldsStep({
  draft,
  onUpdateDraft,
  footerNav,
}: {
  draft: CreateTournamentInput;
  onUpdateDraft: DraftUpdater;
  footerNav: ReactNode;
}) {
  const { t } = useI18n();
  const updateDraft = onUpdateDraft;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {t.organizer.wizard.qFieldsTitle}
          </Text>
          <Text size="sm" tone="muted">
            {t.organizer.wizard.qFieldsSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Grid columns={4} gap={2}>
          {FIELD_PRESETS.map((count) => (
            <ChoiceCard
              key={count}
              compact
              title={`${count} ${count === 1 ? t.fields.field : t.fields.fields}`}
              selected={draft.fieldCount === count}
              onClick={() => updateDraft('fieldCount', count)}
            />
          ))}
        </Grid>
      </CardBody>
      {footerNav}
    </Card>
  );
}
