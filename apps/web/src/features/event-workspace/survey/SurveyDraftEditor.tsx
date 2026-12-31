import { useState } from 'react';
import type {
  SurveyConfig,
  SurveyConfigInput,
  SurveyCustomQuestionInput,
  SurveyCustomQuestionType,
  SurveyDefaultQuestionsConfig,
} from '@pitcheetah/shared';
import { MAX_SURVEY_CUSTOM_QUESTIONS } from '@pitcheetah/shared';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Inline,
  Input,
  Select,
  Stack,
  Text,
} from '../../../components/ui';
import { SurveyQuestionnaireForm } from '../../survey';
import styles from './SurveyTab.module.css';

type ToggleableDefaultKey = Exclude<
  keyof SurveyDefaultQuestionsConfig,
  'overallSatisfaction'
>;

const TOGGLEABLE_DEFAULT_KEYS: ToggleableDefaultKey[] = [
  'communicationAndRegistration',
  'scheduleAndWaitingTimes',
  'playingFormatAndFields',
  'refereeingAndFairPlay',
  'cateringAndHospitality',
  'returnNextYear',
  'whatWentWell',
  'whatCanImprove',
];

export interface SurveyDraftEditorProps {
  event: OrganizerEventDetailDto;
  config: SurveyConfig;
  onSave: (body: SurveyConfigInput) => void;
  saving: boolean;
}

export function SurveyDraftEditor({
  event,
  config,
  onSave,
  saving,
}: SurveyDraftEditorProps) {
  const { t } = useI18n();
  const [defaultQuestions, setDefaultQuestions] =
    useState<SurveyDefaultQuestionsConfig>(config.defaultQuestions);
  const [customQuestions, setCustomQuestions] = useState<
    Array<SurveyCustomQuestionInput & { _localKey: string }>
  >(() =>
    config.customQuestions.map((q, idx) => ({
      ...q,
      _localKey: q.id || `custom-${idx}`,
    })),
  );
  const [showPreview, setShowPreview] = useState(false);

  const toggleDefault = (key: ToggleableDefaultKey, checked: boolean) => {
    setDefaultQuestions((prev) => ({ ...prev, [key]: checked }));
  };

  const addCustomQuestion = () => {
    if (customQuestions.length >= MAX_SURVEY_CUSTOM_QUESTIONS) return;
    setCustomQuestions((prev) => [
      ...prev,
      {
        _localKey: `new-${Date.now()}-${prev.length}`,
        type: 'RATING_1_5',
        prompt: '',
      },
    ]);
  };

  const updateCustomQuestion = (
    localKey: string,
    patch: Partial<SurveyCustomQuestionInput>,
  ) => {
    setCustomQuestions((prev) =>
      prev.map((q) => (q._localKey === localKey ? { ...q, ...patch } : q)),
    );
  };

  const removeCustomQuestion = (localKey: string) => {
    setCustomQuestions((prev) => prev.filter((q) => q._localKey !== localKey));
  };

  const canSave = customQuestions.every((q) => q.prompt.trim().length >= 2);

  const handleSave = () => {
    if (!canSave) return;
    onSave({
      defaultQuestions,
      customQuestions: customQuestions.map(({ id, type, prompt }) => ({
        ...(id ? { id } : {}),
        type,
        prompt: prompt.trim(),
      })),
    });
  };

  const previewConfig: SurveyConfig = {
    defaultQuestions,
    customQuestions: customQuestions
      .filter((q) => q.prompt.trim().length > 0)
      .map((q, idx) => ({
        id: q.id ?? `preview-${idx}`,
        type: q.type,
        prompt: q.prompt.trim(),
      })),
  };

  return (
    <Stack gap={4}>
      <Card data-testid="survey-draft-editor">
        <CardHeader>
          <Stack gap={1}>
            <Text as="h3" size="base" weight="bold">
              {t.survey.workspace.draftEditorTitle}
            </Text>
            <Text size="xs" tone="muted">
              {t.survey.workspace.draftEditorHint}
            </Text>
          </Stack>
          <Inline gap={2}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowPreview((open) => !open)}
            >
              {showPreview
                ? t.survey.workspace.hidePreviewBtn
                : t.survey.workspace.previewBtn}
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!canSave || saving}
              onClick={handleSave}
            >
              {saving
                ? t.survey.workspace.savingDraftBtn
                : t.survey.workspace.saveDraftBtn}
            </Button>
          </Inline>
        </CardHeader>
        <CardBody>
          <Stack gap={5}>
            <Stack gap={2}>
              <Text size="sm" weight="bold">
                {t.survey.workspace.defaultQuestionsHeading}
              </Text>
              <Inline gap={2} align="center" wrap>
                <Checkbox
                  label={t.survey.questions.overallSatisfaction}
                  checked
                  disabled
                  onChange={() => undefined}
                />
                <Badge tone="primary">
                  {t.survey.questions.overallSatisfactionHint}
                </Badge>
              </Inline>
              {TOGGLEABLE_DEFAULT_KEYS.map((key) => (
                <Checkbox
                  key={key}
                  label={t.survey.questions[key]}
                  checked={defaultQuestions[key]}
                  onChange={(e) => toggleDefault(key, e.target.checked)}
                />
              ))}
            </Stack>

            <Stack gap={3}>
              <Inline justify="between" align="center" wrap gap={2}>
                <Text size="sm" weight="bold">
                  {t.survey.workspace.customQuestionsHeading}
                </Text>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={customQuestions.length >= MAX_SURVEY_CUSTOM_QUESTIONS}
                  onClick={addCustomQuestion}
                >
                  {t.survey.workspace.addCustomQuestionBtn}
                </Button>
              </Inline>

              {customQuestions.map((q, index) => (
                <div key={q._localKey} className={styles.customQuestionRow}>
                  <Input
                    label={`${t.survey.workspace.customQuestionsHeading} #${index + 1}`}
                    placeholder={t.survey.workspace.customPromptPlaceholder}
                    value={q.prompt}
                    maxLength={200}
                    onChange={(e) =>
                      updateCustomQuestion(q._localKey, { prompt: e.target.value })
                    }
                  />
                  <Select
                    label={t.survey.workspace.customTypeLabel}
                    value={q.type}
                    onChange={(e) =>
                      updateCustomQuestion(q._localKey, {
                        type: e.target.value as SurveyCustomQuestionType,
                      })
                    }
                  >
                    <option value="RATING_1_5">
                      {t.survey.customTypes.RATING_1_5}
                    </option>
                    <option value="TEXT">{t.survey.customTypes.TEXT}</option>
                  </Select>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCustomQuestion(q._localKey)}
                  >
                    {t.survey.workspace.removeCustomQuestionBtn}
                  </Button>
                </div>
              ))}
            </Stack>
          </Stack>
        </CardBody>
      </Card>

      {showPreview && (
        <Card data-testid="survey-mobile-preview">
          <CardHeader>
            <Text as="h3" size="base" weight="bold">
              {t.survey.workspace.previewTitle}
            </Text>
            <Badge tone="primary">{t.survey.workspace.previewBtn}</Badge>
          </CardHeader>
          <CardBody>
            <div className={styles.previewShell}>
              <SurveyQuestionnaireForm
                model={{
                  event: {
                    name: event.name,
                    clubName: event.clubName,
                    venue: event.venue,
                    startDate: event.startDate,
                    endDate: event.endDate,
                  },
                  config: previewConfig,
                  eligibleTournaments: event.tournaments.slice(0, 2).map((tour) => ({
                    id: tour.id,
                    customName: tour.customName,
                    sfvCategory: tour.sfvCategory,
                    strengthLevels: tour.strengthLevels,
                    date: tour.date,
                  })),
                  previewMode: true,
                }}
                onSubmit={() => undefined}
                submitting={false}
                error={null}
              />
            </div>
          </CardBody>
        </Card>
      )}
    </Stack>
  );
}
