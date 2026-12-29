import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  CardFooter,
  Container,
  Inline,
  PageHeader,
  Stack,
  WizardProgress,
} from '../../components/ui';
import { formatDurationHoursMinutes } from '../../components/domain/formatHelpers';
import type { TournamentWizardProps } from './wizardTypes';
import { useTournamentWizard } from './useTournamentWizard';
import { CategoryStep } from './CategoryStep';
import { TemplateConfirmStep } from './TemplateConfirmStep';
import { StrengthStep } from './StrengthStep';
import { TeamsStep } from './TeamsStep';
import { GroupsStep } from './GroupsStep';
import { FieldsStep } from './FieldsStep';
import { ModeStep } from './ModeStep';
import { PlayTimeStep } from './PlayTimeStep';
import { ReviewStep } from './ReviewStep';

export function TournamentWizard(props: TournamentWizardProps) {
  const { backTo, backLabel, eyebrow, title } = props.header;
  const model = useTournamentWizard(props);
  const {
    currentStepId,
    flowSteps,
    currentFlowIndex,
    activeTemplateName,
    selectedCategory,
    setCurrentStepId,
    canProceedCurrent,
    goBack,
    goNext,
    preview,
    addedInSessionCount,
    availableTemplates,
  } = model;
  const { t } = useI18n();
  const stepLabelById = {
    category: t.fields.sfvCategory,
    strengthLevel: t.fields.strengthLevel,
    teams: t.fields.maxTeams,
    groups: t.fields.groupCount,
    fields: t.fields.fieldCount,
    mode: t.fields.playingMode,
    playTime: t.fields.playTime,
    templateConfirm: t.organizer.wizard.templateConfirmStepLabel,
    review: t.organizer.wizard.reviewStepLabel,
  } as const;
  const progressSteps = flowSteps.map((id) => ({
    id,
    label: stepLabelById[id],
  }));

  const stepCounterText = t.organizer.wizard.stepOf
    .replace('{current}', String(currentFlowIndex + 1))
    .replace('{total}', String(flowSteps.length));

  const durationSummaryLine = (
    <>
      <strong>{t.organizer.wizard.totalDurationLabel}:</strong>{' '}
      <strong>
        {formatDurationHoursMinutes(preview.totalDurationMinutes)}
      </strong>{' '}
      ·{' '}
      {t.organizer.timeGuidelines.summaryStats
        .replace('{min}', String(preview.guidelines.minPlayTimeMinutes))
        .replace(
          '{presence}',
          formatDurationHoursMinutes(preview.guidelines.maxPresenceMinutes),
        )}
    </>
  );

  const footerNav = (
    <CardFooter>
      <Inline justify="between" wrap gap={2}>
        {currentFlowIndex > 0 ? (
          <Button variant="secondary" onClick={goBack}>
            {t.actions.back}
          </Button>
        ) : (
          <span />
        )}
        <Button
          variant="primary"
          disabled={!canProceedCurrent}
          onClick={goNext}
        >
          {t.actions.next}
        </Button>
      </Inline>
    </CardFooter>
  );

  const containerSize = currentStepId === 'review' ? 'md' : 'sm';

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize={containerSize}
        back={{ to: backTo, label: backLabel }}
        eyebrow={eyebrow}
        title={title}
      />
      <Container size={containerSize}>
        <Stack gap={5}>

        {addedInSessionCount > 0 && currentStepId === 'category' && (
          <Alert tone="success">
            {t.organizer.wizard.tournamentSavedBanner.replace(
              '{count}',
              String(availableTemplates.length),
            )}
          </Alert>
        )}

        <WizardProgress
          steps={progressSteps}
          currentIndex={currentFlowIndex}
          stepCounterText={stepCounterText}
          onJumpTo={(idx) => {
            if (idx > currentFlowIndex && !canProceedCurrent) {
              return;
            }
            if (!activeTemplateName && idx > 0 && selectedCategory === null) {
              return;
            }
            const target = flowSteps[idx];
            if (target) setCurrentStepId(target);
          }}
        />

        {currentStepId === 'category' && (
          <CategoryStep
            selectedCategory={selectedCategory}
            templatePicker={{
              availableTemplates,
              effectiveTemplateId: model.effectiveTemplateId,
              onSelectTemplateId: model.setSelectedTemplateId,
              onApplyTemplate: model.applyTemplate,
            }}
            onSelectCategory={model.handleCategoryChange}
            footerNav={footerNav}
          />
        )}
        {currentStepId === 'templateConfirm' && (
          <TemplateConfirmStep
            draft={model.draft}
            activeTemplateName={activeTemplateName}
            onResetTemplate={model.resetFromTemplate}
            onToggleStrength={model.handleToggleStrength}
            onContinue={goNext}
          />
        )}
        {currentStepId === 'strengthLevel' && (
          <StrengthStep
            draft={model.draft}
            onToggleStrength={model.handleToggleStrength}
            footerNav={footerNav}
          />
        )}
        {currentStepId === 'teams' && (
          <TeamsStep
            draft={model.draft}
            onUpdateDraft={model.updateDraft}
            footerNav={footerNav}
          />
        )}
        {currentStepId === 'groups' && (
          <GroupsStep
            draft={model.draft}
            onUpdateDraft={model.updateDraft}
            validGroupCounts={model.validGroupCounts}
            formatDistribution={model.formatDistribution}
            footerNav={footerNav}
          />
        )}
        {currentStepId === 'fields' && (
          <FieldsStep
            draft={model.draft}
            onUpdateDraft={model.updateDraft}
            footerNav={footerNav}
          />
        )}
        {currentStepId === 'mode' && (
          <ModeStep
            draft={model.draft}
            onUpdateDraft={model.updateDraft}
            validModes={model.validModes}
            preview={preview}
            footerNav={footerNav}
          />
        )}
        {currentStepId === 'playTime' && (
          <PlayTimeStep
            draft={model.draft}
            onUpdateDraft={model.updateDraft}
            preview={preview}
            footerNav={footerNav}
            durationSummaryLine={durationSummaryLine}
          />
        )}
        {currentStepId === 'review' && (
          <ReviewStep
            controller={model}
            durationSummaryLine={durationSummaryLine}
          />
        )}
      </Stack>
    </Container>
    </>
  );
}
