import {
  SFV_JUNIOREN_CATEGORIES,
  SFV_JUNIORINNEN_CATEGORIES,
} from '@pitcheetah/shared/domain/sfv';
import type { SfvCategory } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  ChoiceCard,
  Grid,
  Inline,
  Select,
  Stack,
  Text,
} from '../../components/ui';
import type { ReactNode } from 'react';
import type { WizardTemplatePickerState } from './wizardTypes';

export function CategoryStep({
  selectedCategory,
  templatePicker,
  onSelectCategory,
  footerNav,
}: {
  selectedCategory: SfvCategory | null;
  templatePicker: WizardTemplatePickerState;
  onSelectCategory: (cat: SfvCategory, applyFullDefaults: boolean) => void;
  footerNav: ReactNode;
}) {
  const { t } = useI18n();
  const {
    availableTemplates,
    effectiveTemplateId,
    onSelectTemplateId: setSelectedTemplateId,
    onApplyTemplate: applyTemplate,
  } = templatePicker;
  const handleCategoryChange = onSelectCategory;
  const SFV_CATEGORY_SHORT_LABEL: Record<SfvCategory, string> = {
    JUNIOREN_G: 'G',
    JUNIOREN_F: 'F',
    JUNIOREN_E: 'E',
    JUNIOREN_D7: 'D7',
    JUNIOREN_D9: 'D9',
    JUNIOREN_C: 'C',
    JUNIOREN_B: 'B',
    JUNIOREN_A: 'A',
    JUNIORINNEN_FF7: 'FF-7',
    JUNIORINNEN_FF9: 'FF-9',
    JUNIORINNEN_FF11: 'FF-11',
    JUNIORINNEN_FF14: 'FF-14',
    JUNIORINNEN_FF17: 'FF-17',
    JUNIORINNEN_FF21: 'FF-21',
  };
  return (
    <Stack gap={4}>
      {availableTemplates.length > 0 && (
        <Card tone="subtle" data-testid="tournament-template-picker">
          <CardBody>
            <Stack gap={3}>
              <Stack gap={1}>
                <Text as="h2" size="base" weight="bold">
                  {t.organizer.wizard.templateCardTitle}
                </Text>
                <Text size="xs" tone="muted">
                  {t.organizer.wizard.templateCardSubtitle}
                </Text>
              </Stack>
              <Inline gap={2} align="end" wrap>
                <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                  <Select
                    size="sm"
                    label={t.organizer.wizard.templateSelectLabel}
                    value={effectiveTemplateId}
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                  >
                    {availableTemplates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {formatTournamentLabel(tpl, t)} ({tpl.maxTeams}{' '}
                        {t.fields.teams}, {tpl.groupCount}{' '}
                        {tpl.groupCount === 1
                          ? t.fields.group
                          : t.fields.groups}
                        , {tpl.playTimeMinutes} min)
                      </option>
                    ))}
                  </Select>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const found = availableTemplates.find(
                      (tpl) => tpl.id === effectiveTemplateId,
                    );
                    if (found) applyTemplate(found);
                  }}
                >
                  {t.organizer.wizard.applyTemplateBtn}
                </Button>
              </Inline>
            </Stack>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>
          <Stack gap={1}>
            <Text as="h2" size="xl" weight="bold">
              {t.organizer.wizard.qCategoryTitle}
            </Text>
            <Text size="sm" tone="muted">
              {t.organizer.wizard.qCategorySubtitle}
            </Text>
          </Stack>
        </CardHeader>
        <CardBody>
          <Stack gap={5}>
            <Stack gap={2}>
              <Text size="xs" weight="semibold" tone="muted">
                {t.organizer.wizard.categoryGroupJunioren}
              </Text>
              <Grid columns={4} gap={2}>
                {SFV_JUNIOREN_CATEGORIES.map((cat) => (
                  <ChoiceCard
                    key={cat}
                    compact
                    title={SFV_CATEGORY_SHORT_LABEL[cat]}
                    selected={selectedCategory === cat}
                    onClick={() => handleCategoryChange(cat, true)}
                  />
                ))}
              </Grid>
            </Stack>

            <Stack gap={2}>
              <Text size="xs" weight="semibold" tone="muted">
                {t.organizer.wizard.categoryGroupJuniorinnen}
              </Text>
              <Grid columns={3} gap={2}>
                {SFV_JUNIORINNEN_CATEGORIES.map((cat) => (
                  <ChoiceCard
                    key={cat}
                    compact
                    title={SFV_CATEGORY_SHORT_LABEL[cat]}
                    selected={selectedCategory === cat}
                    onClick={() => handleCategoryChange(cat, true)}
                  />
                ))}
              </Grid>
            </Stack>
          </Stack>
        </CardBody>
        {footerNav}
      </Card>
    </Stack>
  );
}
