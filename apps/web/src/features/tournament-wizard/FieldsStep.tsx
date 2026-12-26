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
  const { t, s2 } = useI18n();
  const w = s2.organizer.wizard;
  const { draft, updateDraft } = model;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {w.qFieldsTitle}
          </Text>
          <Text size="sm" tone="muted">
            {w.qFieldsSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Grid columns={4} gap={2}>
          {FIELD_PRESETS.map((count) => (
            <ChoiceCard
              key={count}
              compact
              title={`${count} ${count === 1 ? t.common.field : w.fieldsCountUnit}`}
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
