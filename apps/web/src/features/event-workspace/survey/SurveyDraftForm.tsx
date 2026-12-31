import type {
  SurveyConfig,
  SurveyConfigInput,
  SurveyCustomQuestionInput,
  SurveyCustomQuestionType,
} from '@pitcheetah/shared';
import { MAX_SURVEY_CUSTOM_QUESTIONS } from '@pitcheetah/shared';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Checkbox,
  Inline,
  Input,
  Select,
  Stack,
  Text,
} from '../../../components/ui';
import {
  buildSurveyConfigInput,
  isSurveyDraftDirty,
  TOGGLEABLE_DEFAULT_KEYS,
  type SurveyDraftState,
  type ToggleableDefaultKey,
} from './surveyDraftModel';
import styles from './SurveyTab.module.css';

export interface SurveyDraftFormActions {
  onChange: (next: SurveyDraftState) => void;
  onPreview: () => void;
  onCancel: () => void;
  onSave: (body: SurveyConfigInput) => void;
}

export function SurveyDraftForm({
  draft,
  baseline,
  saving,
  actions,
}: {
  draft: SurveyDraftState;
  baseline: SurveyConfig;
  saving: boolean;
  actions: SurveyDraftFormActions;
}) {
  const { t } = useI18n();
  const { onChange, onPreview, onCancel, onSave } = actions;

  const isDirty = isSurveyDraftDirty(draft, baseline);
  const isValid = draft.customQuestions.every(
    (q) => q.prompt.trim().length >= 2,
  );

  const toggleDefault = (key: ToggleableDefaultKey, checked: boolean) => {
    onChange({
      ...draft,
      defaultQuestions: { ...draft.defaultQuestions, [key]: checked },
    });
  };

  const addCustomQuestion = () => {
    if (draft.customQuestions.length >= MAX_SURVEY_CUSTOM_QUESTIONS) return;
    onChange({
      ...draft,
      customQuestions: [
        ...draft.customQuestions,
        {
          _localKey: `new-${Date.now()}-${draft.customQuestions.length}`,
          type: 'RATING_1_5',
          prompt: '',
        },
      ],
    });
  };

  const updateCustomQuestion = (
    localKey: string,
    patch: Partial<SurveyCustomQuestionInput>,
  ) => {
    onChange({
      ...draft,
      customQuestions: draft.customQuestions.map((q) =>
        q._localKey === localKey ? { ...q, ...patch } : q,
      ),
    });
  };

  const removeCustomQuestion = (localKey: string) => {
    onChange({
      ...draft,
      customQuestions: draft.customQuestions.filter(
        (q) => q._localKey !== localKey,
      ),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || !isDirty || saving) return;
    onSave(buildSurveyConfigInput(draft));
  };

  return (
    <Card data-testid="survey-draft-editor">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <Stack gap={1}>
            <Text as="h3" size="base" weight="bold">
              {t.survey.workspace.draftEditorTitle}
            </Text>
            <Text size="xs" tone="muted">
              {t.survey.workspace.draftEditorHint}
            </Text>
          </Stack>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onPreview}
          >
            {t.survey.workspace.previewBtn}
          </Button>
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
                  checked={draft.defaultQuestions[key]}
                  disabled={saving}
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
                  disabled={
                    saving ||
                    draft.customQuestions.length >= MAX_SURVEY_CUSTOM_QUESTIONS
                  }
                  onClick={addCustomQuestion}
                >
                  {t.survey.workspace.addCustomQuestionBtn}
                </Button>
              </Inline>

              {draft.customQuestions.map((q, index) => (
                <div key={q._localKey} className={styles.customQuestionRow}>
                  <Input
                    label={`${t.survey.workspace.customQuestionsHeading} #${index + 1}`}
                    placeholder={t.survey.workspace.customPromptPlaceholder}
                    value={q.prompt}
                    maxLength={200}
                    disabled={saving}
                    onChange={(e) =>
                      updateCustomQuestion(q._localKey, {
                        prompt: e.target.value,
                      })
                    }
                  />
                  <Select
                    label={t.survey.workspace.customTypeLabel}
                    value={q.type}
                    disabled={saving}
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
                    disabled={saving}
                    onClick={() => removeCustomQuestion(q._localKey)}
                  >
                    {t.survey.workspace.removeCustomQuestionBtn}
                  </Button>
                </div>
              ))}
            </Stack>
          </Stack>
        </CardBody>
        <CardFooter>
          <Inline gap={2} justify="end">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={saving}
              onClick={onCancel}
            >
              {t.actions.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={saving}
              disabled={!isValid || !isDirty || saving}
            >
              {t.actions.save}
            </Button>
          </Inline>
        </CardFooter>
      </form>
    </Card>
  );
}
