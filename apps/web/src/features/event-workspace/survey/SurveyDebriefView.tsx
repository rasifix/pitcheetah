import type { OrganizerEventSurveyView } from '@pitcheetah/shared';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { formatTournamentLabel } from '../../../components/domain/formatHelpers';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  Stack,
  Text,
} from '../../../components/ui';
import {
  CommentList,
  FollowUpContactsCard,
  RatingMeterRow,
  SURVEY_OPTIONAL_RATING_KEYS,
  TournamentBreakdownCard,
} from './SurveyDebriefSections';
import styles from './SurveyTab.module.css';

export interface SurveyDebriefViewProps {
  event: OrganizerEventDetailDto;
  survey: OrganizerEventSurveyView;
}

export function SurveyDebriefView({ event, survey }: SurveyDebriefViewProps) {
  const { t } = useI18n();
  const summary = survey.summary;
  if (!summary) return null;

  const tournamentLabels: Record<string, string> = {};
  for (const tour of event.tournaments) {
    tournamentLabels[tour.id] = formatTournamentLabel(tour, t);
  }

  const responsePct = Math.round(summary.responseRate * 100);
  const overallAvg = summary.overall.overallSatisfaction.average;
  const returnIntent = summary.overall.returnNextYear;
  const returnYesPct =
    returnIntent && returnIntent.total > 0
      ? Math.round((returnIntent.yes / returnIntent.total) * 100)
      : null;

  return (
    <div data-testid="survey-debrief-summary">
      <Stack gap={4}>
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCell}>
          <Text size="xs" tone="muted">
            {t.survey.workspace.kpiResponseRate}
          </Text>
          <span className={styles.kpiValue}>{responsePct}%</span>
          <Text size="xs" tone="subtle" tabular>
            {survey.submittedCount} / {survey.invitedCount}
          </Text>
        </div>
        <div className={styles.kpiCell}>
          <Text size="xs" tone="muted">
            {t.survey.workspace.kpiResponses}
          </Text>
          <span className={styles.kpiValue}>{summary.responseCount}</span>
        </div>
        <div className={styles.kpiCell}>
          <Text size="xs" tone="muted">
            {t.survey.workspace.kpiOverallScore}
          </Text>
          <span className={styles.kpiValue}>
            {overallAvg !== null ? `${overallAvg.toFixed(2)} / 5` : '–'}
          </span>
        </div>
        {survey.config.defaultQuestions.returnNextYear && (
          <div className={styles.kpiCell}>
            <Text size="xs" tone="muted">
              {t.survey.workspace.kpiReturnYes}
            </Text>
            <span className={styles.kpiValue}>
              {returnYesPct !== null ? `${returnYesPct}%` : '–'}
            </span>
          </div>
        )}
      </div>

      {summary.responseCount === 0 ? (
        <Card>
          <CardBody>
            <EmptyState
              title={t.survey.workspace.noResponsesYetTitle}
              description={t.survey.workspace.noResponsesYetDesc}
            />
          </CardBody>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <Text as="h3" size="base" weight="bold">
                {t.survey.workspace.overallRatingsTitle}
              </Text>
            </CardHeader>
            <CardBody>
              <RatingMeterRow
                label={t.survey.questions.overallSatisfaction}
                aggregate={summary.overall.overallSatisfaction}
              />
              {SURVEY_OPTIONAL_RATING_KEYS.map((key) => {
                const agg = summary.overall[key];
                return agg ? (
                  <RatingMeterRow
                    key={key}
                    label={t.survey.questions[key]}
                    aggregate={agg}
                  />
                ) : null;
              })}
            </CardBody>
          </Card>

          {returnIntent && (
            <Card>
              <CardHeader>
                <Text as="h3" size="base" weight="bold">
                  {t.survey.workspace.returnIntentTitle}
                </Text>
              </CardHeader>
              <CardBody>
                <div className={styles.returnSplitGrid}>
                  <div className={styles.kpiCell}>
                    <Text size="xs" tone="muted">
                      {t.survey.returnIntent.YES}
                    </Text>
                    <span className={styles.kpiValue}>{returnIntent.yes}</span>
                  </div>
                  <div className={styles.kpiCell}>
                    <Text size="xs" tone="muted">
                      {t.survey.returnIntent.MAYBE}
                    </Text>
                    <span className={styles.kpiValue}>{returnIntent.maybe}</span>
                  </div>
                  <div className={styles.kpiCell}>
                    <Text size="xs" tone="muted">
                      {t.survey.returnIntent.NO}
                    </Text>
                    <span className={styles.kpiValue}>{returnIntent.no}</span>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}

          {summary.overall.customQuestions.length > 0 && (
            <Card>
              <CardHeader>
                <Text as="h3" size="base" weight="bold">
                  {t.survey.workspace.customResultsTitle}
                </Text>
              </CardHeader>
              <CardBody>
                <Stack gap={4}>
                  {summary.overall.customQuestions.map((q) =>
                    q.type === 'RATING_1_5' && q.rating ? (
                      <RatingMeterRow
                        key={q.questionId}
                        label={q.prompt}
                        aggregate={q.rating}
                      />
                    ) : (
                      <Stack key={q.questionId} gap={2}>
                        <Text size="sm" weight="semibold">
                          {q.prompt}
                        </Text>
                        <CommentList
                          items={q.answers ?? []}
                          tournamentLabels={tournamentLabels}
                          tone="positive"
                          emptyLabel={t.survey.workspace.noCommentsPlaceholder}
                        />
                      </Stack>
                    ),
                  )}
                </Stack>
              </CardBody>
            </Card>
          )}

          <TournamentBreakdownCard byTournament={summary.byTournament} />

          {(survey.config.defaultQuestions.whatWentWell ||
            survey.config.defaultQuestions.whatCanImprove) && (
            <Card>
              <CardHeader>
                <Text as="h3" size="base" weight="bold">
                  {t.survey.workspace.commentsTitle}
                </Text>
              </CardHeader>
              <CardBody>
                <Stack gap={4}>
                  {survey.config.defaultQuestions.whatWentWell && (
                    <Stack gap={2}>
                      <Text size="sm" weight="bold">
                        {t.survey.questions.whatWentWell}
                      </Text>
                      <CommentList
                        items={summary.overall.whatWentWell}
                        tournamentLabels={tournamentLabels}
                        tone="positive"
                        emptyLabel={t.survey.workspace.noCommentsPlaceholder}
                      />
                    </Stack>
                  )}
                  {survey.config.defaultQuestions.whatCanImprove && (
                    <Stack gap={2}>
                      <Text size="sm" weight="bold">
                        {t.survey.questions.whatCanImprove}
                      </Text>
                      <CommentList
                        items={summary.overall.whatCanImprove}
                        tournamentLabels={tournamentLabels}
                        tone="improve"
                        emptyLabel={t.survey.workspace.noCommentsPlaceholder}
                      />
                    </Stack>
                  )}
                </Stack>
              </CardBody>
            </Card>
          )}

          <FollowUpContactsCard
            contacts={summary.followUpContacts}
            tournamentLabels={tournamentLabels}
          />
        </>
      )}
      </Stack>
    </div>
  );
}
