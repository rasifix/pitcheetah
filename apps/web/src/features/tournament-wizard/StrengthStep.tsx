import { STRENGTH_LEVELS } from '@pitcheetah/shared/domain/sfv';
import { useI18n } from '../../i18n/I18nContext';
import {
  Card,
  CardBody,
  CardHeader,
  ChoiceCard,
  Stack,
  Text,
} from '../../components/ui';
import type { WizardModel } from './useTournamentWizard';
import type { ReactNode } from 'react';

export function StrengthStep({
  model,
  footerNav,
}: {
  model: Pick<WizardModel, 'draft' | 'handleToggleStrength'>;
  footerNav: ReactNode;
}) {
  const { t, s2 } = useI18n();
  const w = s2.organizer.wizard;
  const { draft, handleToggleStrength } = model;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {w.qStrengthTitle}
          </Text>
          <Text size="sm" tone="muted">
            {w.qStrengthSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Stack gap={2}>
          {STRENGTH_LEVELS.map((lvl) => (
            <ChoiceCard
              key={lvl}
              title={t.strengthLevels[lvl]}
              selected={draft.strengthLevels.includes(lvl)}
              onClick={() => handleToggleStrength(lvl)}
            />
          ))}
        </Stack>
      </CardBody>
      {footerNav}
    </Card>
  );
}
