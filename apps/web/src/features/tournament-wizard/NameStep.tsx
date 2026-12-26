import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Input,
  Stack,
  Text,
} from '../../components/ui';
import type { WizardModel } from './useTournamentWizard';
import type { ReactNode } from 'react';

export function NameStep({
  model,
  footerNav,
}: {
  model: Pick<
    WizardModel,
    'draft' | 'handleNameInputChange' | 'defaultDisplayName'
  >;
  footerNav: ReactNode;
}) {
  const { t } = useI18n();
  const { draft, handleNameInputChange, defaultDisplayName } = model;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {t.organizer.wizard.qNameTitle}
          </Text>
          <Text size="sm" tone="muted">
            {t.organizer.wizard.qNameSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Inline gap={2} wrap>
            <Badge tone="category">{t.categories[draft.sfvCategory]}</Badge>
            {draft.strengthLevels.map((lvl) => (
              <Badge key={lvl} tone="neutral">
                {t.strengthLevels[lvl]}
              </Badge>
            ))}
          </Inline>

          <Input
            label={t.fields.tournamentName}
            maxLength={FIELD_MAX_LENGTH.tournamentName}
            value={draft.customName}
            onChange={(e) => handleNameInputChange(e.target.value)}
            placeholder={defaultDisplayName}
            required
          />
        </Stack>
      </CardBody>
      {footerNav}
    </Card>
  );
}
