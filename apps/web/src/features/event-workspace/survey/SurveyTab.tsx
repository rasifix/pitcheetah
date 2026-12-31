import { useState } from 'react';
import type { SurveyConfigInput, SurveyStatus } from '@pitcheetah/shared';
import { HttpApiError } from '../../../api/client';
import {
  useCloseSurvey,
  useOrganizerEventSurvey,
  usePurgeSurveyResponses,
  useSendSurveyInvitations,
  useUpdateSurveyConfig,
} from '../../../api/queries';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { failedRead, QueryFailure } from '../../query-feedback';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  EmptyState,
  Inline,
  Stack,
  Text,
  useToast,
} from '../../../components/ui';
import type { BadgeTone } from '../../../components/ui';
import { SurveyDebriefView } from './SurveyDebriefView';
import { SurveyDraftEditor } from './SurveyDraftEditor';
import { SurveySendCard } from './SurveySendCard';
import {
  buildSurveyExportInput,
  downloadSurveyCsv,
  downloadSurveyPdf,
} from './surveyExportDownload';

function statusBadgeTone(status: SurveyStatus): BadgeTone {
  if (status === 'OPEN') return 'success';
  if (status === 'CLOSED') return 'neutral';
  return 'warning';
}

function formatChDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('de-CH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function readErrorMessage(err: unknown, fallback: string): string {
  return err instanceof HttpApiError ? err.message : fallback;
}

export function SurveyTab({
  event,
  active,
}: {
  event: OrganizerEventDetailDto;
  active: boolean;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const surveyQuery = useOrganizerEventSurvey(event.id, active);
  const saveConfigMutation = useUpdateSurveyConfig(event.id);
  const sendMutation = useSendSurveyInvitations(event.id);
  const closeMutation = useCloseSurvey(event.id);
  const purgeMutation = usePurgeSurveyResponses(event.id);
  const [actionError, setActionError] = useState<string | null>(null);
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false);
  const [purgeConfirmOpen, setPurgeConfirmOpen] = useState(false);

  if (!active) return null;

  if (surveyQuery.isLoading) {
    return (
      <Card>
        <CardBody>
          <Text tone="muted">{t.survey.workspace.loading}</Text>
        </CardBody>
      </Card>
    );
  }

  if (failedRead(surveyQuery) || !surveyQuery.data) {
    return <QueryFailure query={surveyQuery} />;
  }

  const survey = surveyQuery.data;

  const handleSaveDraft = (
    body: SurveyConfigInput,
    onSuccess?: () => void,
  ) => {
    setActionError(null);
    saveConfigMutation.mutate(body, {
      onSuccess: () => {
        notifySuccess(t.survey.workspace.draftSavedToast);
        onSuccess?.();
      },
      onError: (err) => setActionError(readErrorMessage(err, t.survey.genericError)),
    });
  };

  const handleSend = () => {
    setActionError(null);
    sendMutation.mutate(undefined, {
      onSuccess: ({ survey: next, failedDeliveryCount }) => {
        const msg =
          failedDeliveryCount > 0
            ? t.survey.workspace.sentPartialToast
                .replace('{count}', String(next.invitedCount))
                .replace('{failed}', String(failedDeliveryCount))
            : t.survey.workspace.sentSuccessToast.replace(
                '{count}',
                String(next.invitedCount),
              );
        notifySuccess(msg);
      },
      onError: (err) => setActionError(readErrorMessage(err, t.survey.genericError)),
    });
  };

  const handleClose = () => {
    setCloseConfirmOpen(false);
    setActionError(null);
    closeMutation.mutate(undefined, {
      onSuccess: () => notifySuccess(t.survey.workspace.closedToast),
      onError: (err) => setActionError(readErrorMessage(err, t.survey.genericError)),
    });
  };

  const handlePurge = () => {
    setPurgeConfirmOpen(false);
    setActionError(null);
    purgeMutation.mutate(undefined, {
      onSuccess: () => notifySuccess(t.survey.workspace.purgedToast),
      onError: (err) => setActionError(readErrorMessage(err, t.survey.genericError)),
    });
  };

  const handleExportPdf = () => {
    const input = buildSurveyExportInput(event, survey, t);
    if (input) downloadSurveyPdf(input);
  };

  const handleExportCsv = () => {
    const input = buildSurveyExportInput(event, survey, t);
    if (input) downloadSurveyCsv(input);
  };

  return (
    <Stack gap={4} data-testid="event-survey-tab">
      <Card>
        <CardHeader>
          <Stack gap={1}>
            <Inline gap={2} align="center" wrap>
              <Text as="h2" size="base" weight="bold">
                {t.survey.workspace.title}
              </Text>
              <Badge tone={statusBadgeTone(survey.status)}>
                {t.survey.statusLabels[survey.status]}
              </Badge>
            </Inline>
            <Text size="xs" tone="muted">
              {t.survey.workspace.subtitle}
            </Text>
            {survey.sentAt && survey.closesAt && survey.status === 'OPEN' && (
              <Text size="xs" tone="subtle">
                {t.survey.workspace.sentMetaLabel
                  .replace('{sent}', formatChDate(survey.sentAt))
                  .replace('{closes}', formatChDate(survey.closesAt))}
              </Text>
            )}
            {survey.closedAt && survey.status === 'CLOSED' && (
              <Text size="xs" tone="subtle">
                {t.survey.workspace.closedMetaLabel.replace(
                  '{closed}',
                  formatChDate(survey.closedAt),
                )}
              </Text>
            )}
          </Stack>
          {survey.status !== 'DRAFT' && !survey.purgedAt && (
            <Inline gap={2} wrap>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleExportPdf}
              >
                {t.survey.workspace.exportPdfBtn}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleExportCsv}
              >
                {t.survey.workspace.exportCsvBtn}
              </Button>
              {survey.status === 'OPEN' && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={closeMutation.isPending}
                  onClick={() => setCloseConfirmOpen(true)}
                >
                  {t.survey.workspace.closeEarlyBtn}
                </Button>
              )}
              <Button
                type="button"
                variant="danger"
                size="sm"
                disabled={purgeMutation.isPending}
                onClick={() => setPurgeConfirmOpen(true)}
              >
                {t.survey.workspace.purgeBtn}
              </Button>
            </Inline>
          )}
        </CardHeader>
        <CardBody compact>
          <Text size="xs" tone="subtle">
            {t.survey.workspace.retentionHint}
          </Text>
        </CardBody>
      </Card>

      {actionError && <Alert tone="danger">{actionError}</Alert>}

      {survey.status === 'DRAFT' ? (
        <>
          <SurveySendCard
            eligibility={survey.eligibility}
            onSend={handleSend}
            sending={sendMutation.isPending}
          />
          <SurveyDraftEditor
            key={event.id}
            event={event}
            config={survey.config}
            onSave={handleSaveDraft}
            saving={saveConfigMutation.isPending}
          />
        </>
      ) : survey.purgedAt ? (
        <Card data-testid="survey-purged-notice">
          <CardBody>
            <EmptyState
              title={t.survey.workspace.purgedNoticeTitle}
              description={t.survey.workspace.purgedNoticeDesc.replace(
                '{date}',
                formatChDate(survey.purgedAt),
              )}
            />
          </CardBody>
        </Card>
      ) : (
        <SurveyDebriefView event={event} survey={survey} />
      )}

      <ConfirmDialog
        open={closeConfirmOpen}
        title={t.survey.workspace.closeConfirmTitle}
        confirm={{
          label: t.survey.workspace.closeConfirmBtn,
          variant: 'primary',
          onConfirm: handleClose,
        }}
        cancelLabel={t.actions.cancel}
        busy={closeMutation.isPending}
        onClose={() => setCloseConfirmOpen(false)}
      >
        <Text size="sm">{t.survey.workspace.closeConfirmMessage}</Text>
      </ConfirmDialog>

      <ConfirmDialog
        open={purgeConfirmOpen}
        title={t.survey.workspace.purgeConfirmTitle}
        confirm={{
          label: t.survey.workspace.purgeConfirmBtn,
          variant: 'danger',
          onConfirm: handlePurge,
        }}
        cancelLabel={t.actions.cancel}
        busy={purgeMutation.isPending}
        onClose={() => setPurgeConfirmOpen(false)}
      >
        <Text size="sm">{t.survey.workspace.purgeConfirmMessage}</Text>
      </ConfirmDialog>
    </Stack>
  );
}
