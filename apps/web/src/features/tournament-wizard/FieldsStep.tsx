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
import type { WizardModel } from './useTournamentWizard';
import type { ReactNode } from 'react';
import { FIELD_PRESETS } from './presets';

export function FieldsStep({
  model,
  footerNav,
}: {
  model: Pick<WizardModel, 'draft' | 'updateDraft'>;
  footerNav: ReactNode;
}) {
  const { t } = useI18n();
  const { draft, updateDraft } = model;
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
