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
import { NameStep } from './NameStep';
import { TeamsStep } from './TeamsStep';
import { GroupsStep } from './GroupsStep';
import { FieldsStep } from './FieldsStep';
import { ModeStep } from './ModeStep';
import { PlayTimeStep } from './PlayTimeStep';
import { ReviewStep } from './ReviewStep';

export function TournamentWizard(props: TournamentWizardProps) {
  const { backTo, backLabel, eyebrow, title } = props;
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
    name: t.fields.tournamentName,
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

  return (
    <Container size={currentStepId === 'review' ? 'md' : 'sm'}>
      <Stack gap={5}>
        <PageHeader
          backTo={backTo}
          backLabel={backLabel}
          eyebrow={eyebrow}
          title={title}
        />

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
          <CategoryStep model={model} footerNav={footerNav} />
        )}
        {currentStepId === 'templateConfirm' && (
          <TemplateConfirmStep model={model} />
        )}
        {currentStepId === 'strengthLevel' && (
          <StrengthStep model={model} footerNav={footerNav} />
        )}
        {currentStepId === 'name' && (
          <NameStep model={model} footerNav={footerNav} />
        )}
        {currentStepId === 'teams' && (
          <TeamsStep model={model} footerNav={footerNav} />
        )}
        {currentStepId === 'groups' && (
          <GroupsStep model={model} footerNav={footerNav} />
        )}
        {currentStepId === 'fields' && (
          <FieldsStep model={model} footerNav={footerNav} />
        )}
        {currentStepId === 'mode' && (
          <ModeStep model={model} footerNav={footerNav} />
        )}
        {currentStepId === 'playTime' && (
          <PlayTimeStep
            model={model}
            footerNav={footerNav}
            durationSummaryLine={durationSummaryLine}
          />
        )}
        {currentStepId === 'review' && (
          <ReviewStep model={model} durationSummaryLine={durationSummaryLine} />
        )}
      </Stack>
    </Container>
  );
}
