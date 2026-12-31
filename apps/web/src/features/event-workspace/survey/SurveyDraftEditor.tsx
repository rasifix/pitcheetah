import { useState } from 'react';
import type { SurveyConfig, SurveyConfigInput } from '@pitcheetah/shared';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Stack,
  Text,
} from '../../../components/ui';
import {
  buildSurveyPreviewConfig,
  createSurveyDraft,
  TOGGLEABLE_DEFAULT_KEYS,
  type SurveyDraftState,
} from './surveyDraftModel';
import { SurveyDraftForm } from './SurveyDraftForm';
import { SurveyPreviewModal } from './SurveyPreviewModal';
import styles from './SurveyTab.module.css';

export interface SurveyDraftEditorProps {
  event: OrganizerEventDetailDto;
  config: SurveyConfig;
  onSave: (body: SurveyConfigInput, onSuccess?: () => void) => void;
  saving: boolean;
}

export function SurveyDraftEditor({
  event,
  config,
  onSave,
  saving,
}: SurveyDraftEditorProps) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<SurveyDraftState | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const previewConfig = draft ? buildSurveyPreviewConfig(draft) : config;

  return (
    <Stack gap={4}>
      {draft !== null ? (
        <SurveyDraftForm
          draft={draft}
          baseline={config}
          saving={saving}
          actions={{
            onChange: setDraft,
            onPreview: () => setShowPreview(true),
            onCancel: () => setDraft(null),
            onSave: (body) => onSave(body, () => setDraft(null)),
          }}
        />
      ) : (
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
            <Inline gap={2} wrap>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowPreview(true)}
              >
                {t.survey.workspace.previewBtn}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setDraft(createSurveyDraft(config))}
              >
                {t.actions.edit}
              </Button>
            </Inline>
          </CardHeader>
          <CardBody>
            <Stack gap={5}>
              <Stack gap={2}>
                <Text size="sm" weight="bold">
                  {t.survey.workspace.defaultQuestionsHeading}
                </Text>
                <ul className={styles.questionSummaryList}>
                  <li className={styles.questionSummaryItem}>
                    <Text size="sm" weight="medium">
                      {t.survey.questions.overallSatisfaction}
                    </Text>
                    <Badge tone="primary">
                      {t.survey.questions.overallSatisfactionHint}
                    </Badge>
                  </li>
                  {TOGGLEABLE_DEFAULT_KEYS.map((key) => {
                    const enabled = config.defaultQuestions[key];
                    return (
                      <li key={key} className={styles.questionSummaryItem}>
                        <Text size="sm" tone={enabled ? undefined : 'muted'}>
                          {t.survey.questions[key]}
                        </Text>
                        <Badge tone={enabled ? 'success' : 'neutral'}>
                          {enabled
                            ? t.common.active
                            : t.survey.workspace.questionDisabledBadge}
                        </Badge>
                      </li>
                    );
                  })}
                </ul>
              </Stack>

              <Stack gap={2}>
                <Text size="sm" weight="bold">
                  {t.survey.workspace.customQuestionsHeading}
                </Text>
                {config.customQuestions.length === 0 ? (
                  <Text size="sm" tone="muted">
                    {t.survey.workspace.noCustomQuestionsHint}
                  </Text>
                ) : (
                  <ul className={styles.questionSummaryList}>
                    {config.customQuestions.map((q) => (
                      <li key={q.id} className={styles.questionSummaryItem}>
                        <Text size="sm">{q.prompt}</Text>
                        <Badge tone="neutral">
                          {t.survey.customTypes[q.type]}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </Stack>
            </Stack>
          </CardBody>
        </Card>
      )}

      <SurveyPreviewModal
        open={showPreview}
        event={event}
        config={previewConfig}
        onClose={() => setShowPreview(false)}
      />
    </Stack>
  );
}
