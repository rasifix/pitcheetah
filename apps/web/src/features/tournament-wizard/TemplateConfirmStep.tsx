import { STRENGTH_LEVELS } from '@pitcheetah/shared/domain/sfv';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  ChoiceCard,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import type { StrengthLevel } from '@pitcheetah/shared/domain/types';
import type { CreateTournamentInput } from '../../api/types';

export function TemplateConfirmStep({
  draft,
  activeTemplateName,
  onResetTemplate,
  onToggleStrength,
  onContinue,
}: {
  draft: CreateTournamentInput;
  activeTemplateName: string | null;
  onResetTemplate: () => void;
  onToggleStrength: (level: StrengthLevel) => void;
  onContinue: () => void;
}) {
  const { t } = useI18n();
  const resetFromTemplate = onResetTemplate;
  const handleToggleStrength = onToggleStrength;
  const canProceedCurrent = draft.strengthLevels.length > 0;
  const goNext = onContinue;
  return (
    <Card data-testid="template-confirm-card">
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {t.organizer.wizard.templateConfirmTitle}
          </Text>
          <Text size="sm" tone="muted">
            {t.organizer.wizard.templateConfirmSubtitle.replace(
              '{name}',
              activeTemplateName ?? '',
            )}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Stack gap={5}>
          <Inline gap={2} wrap align="center">
            <Badge tone="category">{t.categories[draft.sfvCategory]}</Badge>
            <Badge tone="neutral">
              {draft.maxTeams} {t.fields.teams}
            </Badge>
            <Badge tone="neutral">
              {draft.groupCount}{' '}
              {draft.groupCount === 1 ? t.fields.group : t.fields.groups}
            </Badge>
            <Badge tone="neutral">
              {draft.fieldCount}{' '}
              {draft.fieldCount === 1 ? t.fields.field : t.fields.fields}
            </Badge>
            <Badge tone="neutral">
              {draft.playTimeMinutes} {t.common.minPlay}
            </Badge>
          </Inline>

          <Stack gap={2}>
            <Text size="xs" weight="semibold" tone="muted">
              {t.fields.strengthLevel}
            </Text>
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
          </Stack>
        </Stack>
      </CardBody>
      <CardFooter>
        <Inline justify="between" wrap gap={2}>
          <Button variant="ghost" onClick={resetFromTemplate}>
            {t.organizer.wizard.resetTemplateBtn}
          </Button>
          <Button
            variant="primary"
            disabled={!canProceedCurrent}
            onClick={goNext}
          >
            {t.organizer.wizard.confirmTemplateBtn}
          </Button>
        </Inline>
      </CardFooter>
    </Card>
  );
}
