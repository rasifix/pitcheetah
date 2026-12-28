import {
  SFV_JUNIOREN_CATEGORIES,
  SFV_JUNIORINNEN_CATEGORIES,
  STRENGTH_LEVELS,
} from '@pitcheetah/shared/domain/sfv';
import type { SfvCategory } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Inline,
  Select,
  Stack,
  Text,
} from '../../components/ui';
import type { WizardReviewController } from './wizardTypes';
import { ReviewScheduleFields } from './ReviewScheduleFields';
import { ReviewRulesFields } from './ReviewRulesFields';
import { SchedulePreview } from './SchedulePreview';
import type { ReactNode } from 'react';

export function ReviewStep({
  controller,
  durationSummaryLine,
}: {
  controller: WizardReviewController;
  durationSummaryLine: ReactNode;
}) {
  const { t } = useI18n();
  const {
    draft,
    activeTemplateName,
    resetFromTemplate,
    handleCategoryChange,
    handleToggleStrength,
    updateDraft,
    setFormat,
    validGroupCounts,
    validModes,
    formatDistribution,
    goBack,
    preview,
    pendingAction,
    saveError,
    canSave,
    handleSaveAndAnother,
    handleSaveAndPlanner,
  } = controller;
  return (
    <Stack gap={5}>
      {saveError && <Alert tone="danger">{saveError}</Alert>}
      <Card data-testid="tournament-review-editor">
        <CardHeader>
          <Stack gap={1}>
            <Text as="h2" size="xl" weight="bold">
              {t.organizer.wizard.qReviewTitle}
            </Text>
            <Text size="sm" tone="muted">
              {t.organizer.wizard.defaultsReviewHint}
            </Text>
          </Stack>
        </CardHeader>
        <CardBody>
          <Stack gap={5}>
            {activeTemplateName && (
              <Alert tone="success" data-testid="template-applied-banner">
                <Inline justify="between" align="center" wrap gap={2}>
                  <span>
                    {t.organizer.wizard.templateAppliedBanner.replace(
                      '{name}',
                      activeTemplateName,
                    )}
                  </span>
                  <Button variant="ghost" size="sm" onClick={resetFromTemplate}>
                    {t.organizer.wizard.resetTemplateBtn}
                  </Button>
                </Inline>
              </Alert>
            )}
            <Alert tone="info">{t.organizer.wizard.startTimeOpenHint}</Alert>
            {/* Category */}
            <Select
              size="sm"
              label={t.fields.sfvCategory}
              value={draft.sfvCategory}
              onChange={(e) =>
                handleCategoryChange(e.target.value as SfvCategory, false)
              }
            >
              <optgroup label={t.organizer.wizard.categoryGroupJunioren}>
                {SFV_JUNIOREN_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </optgroup>
              <optgroup label={t.organizer.wizard.categoryGroupJuniorinnen}>
                {SFV_JUNIORINNEN_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </optgroup>
            </Select>
            {/* Strength Levels (Inline Toggles) */}
            <Stack gap={2}>
              <Text size="xs" weight="semibold" tone="muted">
                {t.fields.strengthLevel}
              </Text>
              <Inline gap={2} wrap>
                {STRENGTH_LEVELS.map((lvl) => {
                  const isSelected = draft.strengthLevels.includes(lvl);
                  return (
                    <Button
                      key={lvl}
                      size="sm"
                      variant={isSelected ? 'primary' : 'secondary'}
                      aria-pressed={isSelected}
                      onClick={() => handleToggleStrength(lvl)}
                    >
                      {t.strengthLevels[lvl]}
                    </Button>
                  );
                })}
              </Inline>
            </Stack>
            <ReviewScheduleFields
              draft={draft}
              onUpdateDraft={updateDraft}
              validGroupCounts={validGroupCounts}
              validModes={validModes}
              formatDistribution={formatDistribution}
            />
            <ReviewRulesFields
              draft={draft}
              onUpdateDraft={updateDraft}
              onSetFormat={setFormat}
            />{' '}
            <Alert tone={preview.guidelines.hasWarning ? 'warning' : 'success'}>
              {durationSummaryLine}
            </Alert>
          </Stack>
        </CardBody>
        <CardFooter>
          <Inline justify="between" wrap gap={2}>
            <Button variant="secondary" onClick={goBack}>
              {t.actions.back}
            </Button>
            <Inline gap={2} wrap>
              <Button
                variant="secondary"
                loading={pendingAction === 'another'}
                disabled={!canSave || Boolean(pendingAction)}
                onClick={handleSaveAndAnother}
              >
                {t.organizer.wizard.saveAndAddAnotherBtn}
              </Button>
              <Button
                variant="primary"
                loading={pendingAction === 'finish'}
                disabled={!canSave || Boolean(pendingAction)}
                onClick={handleSaveAndPlanner}
              >
                {t.organizer.wizard.saveAndOpenPlannerBtn}
              </Button>
            </Inline>
          </Inline>
        </CardFooter>
      </Card>
      <SchedulePreview preview={preview} />{' '}
    </Stack>
  );
}
