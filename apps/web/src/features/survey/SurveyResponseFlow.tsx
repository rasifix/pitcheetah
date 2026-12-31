import { useState } from 'react';
import type { SubmitSurveyResponseInputDto } from '@pitcheetah/shared';
import { HttpApiError } from '../../api/client';
import {
  useSubmitSurveyResponse,
  useSurveyInvitationPreview,
} from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Card,
  CardBody,
  CheckCircle,
  Container,
  EmptyState,
  PageHeader,
  Stack,
  Text,
} from '../../components/ui';
import { SurveyQuestionnaireForm } from './SurveyQuestionnaireForm';

function formatEventDateRange(startDate: string, endDate: string): string {
  const fmt = (iso: string) => {
    const parts = iso.split('-');
    return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : iso;
  };
  return startDate === endDate ? fmt(startDate) : `${fmt(startDate)} – ${fmt(endDate)}`;
}

export function SurveyResponseFlow({ token }: { token: string }) {
  const { t } = useI18n();
  const previewQuery = useSurveyInvitationPreview(token);
  const submitMutation = useSubmitSurveyResponse();
  const [submitted, setSubmitted] = useState(false);

  if (!token || token.length < 16) {
    return (
      <>
        <PageHeader
          variant="banner"
          containerSize="sm"
          eyebrow={t.survey.respondent.eyebrow}
          title={t.survey.respondent.title}
        />
        <Container size="sm">
          <EmptyState
            title={t.survey.respondent.missingTokenTitle}
            description={t.survey.respondent.missingTokenDesc}
          />
        </Container>
      </>
    );
  }

  if (previewQuery.isLoading) {
    return (
      <Container size="sm">
        <Text tone="muted">{t.survey.respondent.loadingText}</Text>
      </Container>
    );
  }

  if (previewQuery.isError || !previewQuery.data) {
    return (
      <>
        <PageHeader
          variant="banner"
          containerSize="sm"
          eyebrow={t.survey.respondent.eyebrow}
          title={t.survey.respondent.title}
        />
        <Container size="sm">
          <EmptyState
            title={t.survey.respondent.invalidTokenTitle}
            description={t.survey.respondent.invalidTokenDesc}
          />
        </Container>
      </>
    );
  }

  const preview = previewQuery.data;
  const eventSubtitle = `${preview.event.clubName} · ${preview.event.venue} · ${formatEventDateRange(
    preview.event.startDate,
    preview.event.endDate,
  )}`;

  const handleSubmit = (payload: Omit<SubmitSurveyResponseInputDto, 'token'>) => {
    submitMutation.mutate(
      { ...payload, token },
      { onSuccess: () => setSubmitted(true) },
    );
  };

  const submitError =
    submitMutation.error instanceof HttpApiError
      ? submitMutation.error.message
      : submitMutation.error
        ? t.survey.genericError
        : null;

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="sm"
        eyebrow={t.survey.respondent.eyebrow}
        title={preview.event.name}
        subtitle={eventSubtitle}
      />
      <Container size="sm">
        {submitted ? (
          <Card data-testid="survey-thank-you">
            <CardBody>
              <Stack gap={3} align="center">
                <CheckCircle label={t.survey.respondent.thankYouTitle} />
                <Text as="h2" size="lg" weight="bold">
                  {t.survey.respondent.thankYouTitle}
                </Text>
                <Text size="sm" tone="muted">
                  {t.survey.respondent.thankYouDesc}
                </Text>
              </Stack>
            </CardBody>
          </Card>
        ) : preview.state === 'ALREADY_SUBMITTED' ? (
          <Card data-testid="survey-already-submitted">
            <CardBody>
              <Stack gap={3} align="center">
                <CheckCircle label={t.survey.respondent.alreadySubmittedTitle} />
                <Text as="h2" size="lg" weight="bold">
                  {t.survey.respondent.alreadySubmittedTitle}
                </Text>
                <Text size="sm" tone="muted">
                  {t.survey.respondent.alreadySubmittedDesc}
                </Text>
              </Stack>
            </CardBody>
          </Card>
        ) : preview.state === 'CLOSED' ? (
          <Card data-testid="survey-closed">
            <CardBody>
              <EmptyState
                title={t.survey.respondent.closedTitle}
                description={t.survey.respondent.closedDesc}
              />
            </CardBody>
          </Card>
        ) : (
          <SurveyQuestionnaireForm
            model={{
              event: preview.event,
              config: preview.config!,
              eligibleTournaments: preview.eligibleTournaments ?? [],
              closesAt: preview.closesAt,
            }}
            onSubmit={handleSubmit}
            submitting={submitMutation.isPending}
            error={submitError}
          />
        )}
      </Container>
    </>
  );
}
