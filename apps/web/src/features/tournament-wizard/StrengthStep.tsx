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
import type { StrengthLevel } from '@pitcheetah/shared/domain/types';
import type { CreateTournamentInput } from '../../api/types';
import type { ReactNode } from 'react';

export function StrengthStep({
  draft,
  onToggleStrength,
  footerNav,
}: {
  draft: CreateTournamentInput;
  onToggleStrength: (level: StrengthLevel) => void;
  footerNav: ReactNode;
}) {
  const { t } = useI18n();
  const handleToggleStrength = onToggleStrength;
  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {t.organizer.wizard.qStrengthTitle}
          </Text>
          <Text size="sm" tone="muted">
            {t.organizer.wizard.qStrengthSubtitle}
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
