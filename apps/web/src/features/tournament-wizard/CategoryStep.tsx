import {
  SFV_JUNIOREN_CATEGORIES,
  SFV_JUNIORINNEN_CATEGORIES,
} from '@pitcheetah/shared/domain/sfv';
import type { SfvCategory } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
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
import type { WizardModel } from './useTournamentWizard';
import type { ReactNode } from 'react';

export function CategoryStep({
  model,
  footerNav,
}: {
  model: Pick<
    WizardModel,
    | 'selectedCategory'
    | 'availableTemplates'
    | 'effectiveTemplateId'
    | 'setSelectedTemplateId'
    | 'applyTemplate'
    | 'handleCategoryChange'
  >;
  footerNav: ReactNode;
}) {
  const { t, s2 } = useI18n();
  const w = s2.organizer.wizard;
  const {
    selectedCategory,
    availableTemplates,
    effectiveTemplateId,
    setSelectedTemplateId,
    applyTemplate,
    handleCategoryChange,
  } = model;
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
                  {w.templateCardTitle}
                </Text>
                <Text size="xs" tone="muted">
                  {w.templateCardSubtitle}
                </Text>
              </Stack>
              <Inline gap={2} align="end" wrap>
                <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                  <Select
                    size="sm"
                    label={w.templateSelectLabel}
                    value={effectiveTemplateId}
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                  >
                    {availableTemplates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.customName} ({tpl.maxTeams} {w.teamsCountUnit},{' '}
                        {tpl.groupCount}{' '}
                        {tpl.groupCount === 1
                          ? t.common.group
                          : w.groupsCountUnit}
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
                  {w.applyTemplateBtn}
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
              {w.qCategoryTitle}
            </Text>
            <Text size="sm" tone="muted">
              {w.qCategorySubtitle}
            </Text>
          </Stack>
        </CardHeader>
        <CardBody>
          <Stack gap={5}>
            <Stack gap={2}>
              <Text size="xs" weight="semibold" tone="muted">
                {w.categoryGroupJunioren}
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
                {w.categoryGroupJuniorinnen}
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
