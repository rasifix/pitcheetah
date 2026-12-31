import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  SubmitSurveyResponseInputDto,
  SurveyConfig,
  SurveyInvitationPreviewEvent,
  SurveyInvitationPreviewTournament,
  SurveyOptionalRatingKey,
  SurveyReturnIntent,
} from '@pitcheetah/shared';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Checkbox,
  Stack,
  Text,
  Textarea,
} from '../../components/ui';
import { StarRatingInput } from './StarRatingInput';
import {
  SurveyFollowUpSection,
  SurveyReturnIntentField,
} from './SurveyOptionalSections';

export interface SurveyQuestionnaireModel {
  event: SurveyInvitationPreviewEvent;
  config: SurveyConfig;
  eligibleTournaments: SurveyInvitationPreviewTournament[];
  closesAt?: string;
  previewMode?: boolean;
}

export interface SurveyQuestionnaireFormProps {
  model: SurveyQuestionnaireModel;
  onSubmit: (payload: Omit<SubmitSurveyResponseInputDto, 'token'>) => void;
  submitting: boolean;
  error: string | null;
}

const OPTIONAL_RATING_KEYS: SurveyOptionalRatingKey[] = [
  'communicationAndRegistration',
  'scheduleAndWaitingTimes',
  'playingFormatAndFields',
  'refereeingAndFairPlay',
  'cateringAndHospitality',
];

function formatCloseDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('de-CH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function SurveyQuestionnaireForm({
  model,
  onSubmit,
  submitting,
  error,
}: SurveyQuestionnaireFormProps) {
  const { t } = useI18n();
  const { config, eligibleTournaments, previewMode = false } = model;
  const dq = config.defaultQuestions;

  const [selectedTournamentIds, setSelectedTournamentIds] = useState<string[]>(() =>
    eligibleTournaments.map((tour) => tour.id),
  );
  const [overallSatisfaction, setOverallSatisfaction] = useState<number | undefined>();
  const [optionalRatings, setOptionalRatings] = useState<
    Partial<Record<SurveyOptionalRatingKey, number | undefined>>
  >({});
  const [returnNextYear, setReturnNextYear] = useState<SurveyReturnIntent | undefined>();
  const [whatWentWell, setWhatWentWell] = useState('');
  const [whatCanImprove, setWhatCanImprove] = useState('');
  const [customRatings, setCustomRatings] = useState<Record<string, number | undefined>>({});
  const [customTexts, setCustomTexts] = useState<Record<string, string>>({});
  const [followUpName, setFollowUpName] = useState('');
  const [followUpEmail, setFollowUpEmail] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const toggleTournament = (id: string, checked: boolean) => {
    setSelectedTournamentIds((prev) =>
      checked ? [...new Set([...prev, id])] : prev.filter((item) => item !== id),
    );
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (previewMode) return;
    if (!overallSatisfaction) {
      setValidationError(t.survey.respondent.overallRequiredError);
      return;
    }
    if (eligibleTournaments.length > 1 && selectedTournamentIds.length === 0) {
      setValidationError(t.survey.respondent.tournamentsError);
      return;
    }
    setValidationError(null);

    const customAnswers = config.customQuestions
      .map((q) => {
        if (q.type === 'RATING_1_5') {
          const rating = customRatings[q.id];
          return rating !== undefined ? { questionId: q.id, rating } : null;
        }
        const text = (customTexts[q.id] ?? '').trim();
        return text ? { questionId: q.id, text } : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const name = followUpName.trim();
    const email = followUpEmail.trim();

    onSubmit({
      ...(eligibleTournaments.length > 0
        ? {
            tournamentIds:
              eligibleTournaments.length === 1
                ? [eligibleTournaments[0].id]
                : selectedTournamentIds,
          }
        : {}),
      overallSatisfaction,
      ...(dq.communicationAndRegistration && optionalRatings.communicationAndRegistration
        ? { communicationAndRegistration: optionalRatings.communicationAndRegistration }
        : {}),
      ...(dq.scheduleAndWaitingTimes && optionalRatings.scheduleAndWaitingTimes
        ? { scheduleAndWaitingTimes: optionalRatings.scheduleAndWaitingTimes }
        : {}),
      ...(dq.playingFormatAndFields && optionalRatings.playingFormatAndFields
        ? { playingFormatAndFields: optionalRatings.playingFormatAndFields }
        : {}),
      ...(dq.refereeingAndFairPlay && optionalRatings.refereeingAndFairPlay
        ? { refereeingAndFairPlay: optionalRatings.refereeingAndFairPlay }
        : {}),
      ...(dq.cateringAndHospitality && optionalRatings.cateringAndHospitality
        ? { cateringAndHospitality: optionalRatings.cateringAndHospitality }
        : {}),
      ...(dq.returnNextYear && returnNextYear ? { returnNextYear } : {}),
      ...(dq.whatWentWell && whatWentWell.trim()
        ? { whatWentWell: whatWentWell.trim() }
        : {}),
      ...(dq.whatCanImprove && whatCanImprove.trim()
        ? { whatCanImprove: whatCanImprove.trim() }
        : {}),
      ...(customAnswers.length > 0 ? { customAnswers } : {}),
      ...(name || email
        ? {
            followUpContact: {
              ...(name ? { name } : {}),
              ...(email ? { email } : {}),
            },
          }
        : {}),
    });
  };

  return (
    <form onSubmit={handleFormSubmit} noValidate>
      <Stack gap={4}>
        {previewMode && (
          <Alert tone="info">{t.survey.respondent.previewBanner}</Alert>
        )}

        <Alert tone="success">
          {t.survey.respondent.privacyNotice}
          {model.closesAt
            ? ` ${t.survey.respondent.openUntilLabel.replace('{date}', formatCloseDate(model.closesAt))}.`
            : ''}
        </Alert>

        {(validationError || error) && (
          <Alert tone="danger">{validationError ?? error}</Alert>
        )}

        {eligibleTournaments.length > 1 && (
          <Card>
            <CardBody>
              <Stack gap={3}>
                <Stack gap={1}>
                  <Text as="h2" size="sm" weight="bold">
                    {t.survey.respondent.tournamentsSectionTitle}
                  </Text>
                  <Text size="xs" tone="muted">
                    {t.survey.respondent.tournamentsSectionHint}
                  </Text>
                </Stack>
                <Stack gap={2}>
                  {eligibleTournaments.map((tour) => (
                    <Checkbox
                      key={tour.id}
                      label={formatTournamentLabel(tour, t)}
                      checked={selectedTournamentIds.includes(tour.id)}
                      onChange={(e) => toggleTournament(tour.id, e.target.checked)}
                    />
                  ))}
                </Stack>
              </Stack>
            </CardBody>
          </Card>
        )}

        <Card>
          <CardBody>
            <Stack gap={2}>
              <StarRatingInput
                label={t.survey.questions.overallSatisfaction}
                value={overallSatisfaction}
                onChange={setOverallSatisfaction}
                required
              />
              {OPTIONAL_RATING_KEYS.map((key) =>
                dq[key] ? (
                  <StarRatingInput
                    key={key}
                    label={t.survey.questions[key]}
                    value={optionalRatings[key]}
                    onChange={(val) =>
                      setOptionalRatings((prev) => ({ ...prev, [key]: val }))
                    }
                  />
                ) : null,
              )}
            </Stack>
          </CardBody>
        </Card>

        {dq.returnNextYear && (
          <SurveyReturnIntentField
            value={returnNextYear}
            onChange={setReturnNextYear}
          />
        )}

        {(dq.whatWentWell || dq.whatCanImprove) && (
          <Card>
            <CardBody>
              <Stack gap={4}>
                {dq.whatWentWell && (
                  <Textarea
                    label={t.survey.questions.whatWentWell}
                    placeholder={t.survey.respondent.commentPlaceholder}
                    value={whatWentWell}
                    onChange={(e) => setWhatWentWell(e.target.value)}
                    rows={3}
                    maxLength={2000}
                  />
                )}
                {dq.whatCanImprove && (
                  <Textarea
                    label={t.survey.questions.whatCanImprove}
                    placeholder={t.survey.respondent.commentPlaceholder}
                    value={whatCanImprove}
                    onChange={(e) => setWhatCanImprove(e.target.value)}
                    rows={3}
                    maxLength={2000}
                  />
                )}
              </Stack>
            </CardBody>
          </Card>
        )}

        {config.customQuestions.length > 0 && (
          <Card>
            <CardBody>
              <Stack gap={3}>
                {config.customQuestions.map((q) =>
                  q.type === 'RATING_1_5' ? (
                    <StarRatingInput
                      key={q.id}
                      label={q.prompt}
                      value={customRatings[q.id]}
                      onChange={(val) =>
                        setCustomRatings((prev) => ({ ...prev, [q.id]: val }))
                      }
                    />
                  ) : (
                    <Textarea
                      key={q.id}
                      label={q.prompt}
                      placeholder={t.survey.respondent.commentPlaceholder}
                      value={customTexts[q.id] ?? ''}
                      onChange={(e) =>
                        setCustomTexts((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      rows={2}
                      maxLength={2000}
                    />
                  ),
                )}
              </Stack>
            </CardBody>
          </Card>
        )}

        <SurveyFollowUpSection
          name={followUpName}
          email={followUpEmail}
          onNameChange={setFollowUpName}
          onEmailChange={setFollowUpEmail}
        />

        <Button type="submit" size="lg" disabled={previewMode || submitting}>
          {submitting
            ? t.survey.respondent.submittingBtn
            : t.survey.respondent.submitBtn}
        </Button>
      </Stack>
    </form>
  );
}
