import type {
  SurveyCommentItem,
  SurveyFollowUpContactEntry,
  SurveyOptionalRatingKey,
  SurveyRatingAggregate,
  SurveyTournamentBreakdown,
} from '@pitcheetah/shared';
import { formatTournamentLabel } from '../../../components/domain/formatHelpers';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Stack,
  Text,
} from '../../../components/ui';
import styles from './SurveyTab.module.css';

export const SURVEY_OPTIONAL_RATING_KEYS: SurveyOptionalRatingKey[] = [
  'communicationAndRegistration',
  'scheduleAndWaitingTimes',
  'playingFormatAndFields',
  'refereeingAndFairPlay',
  'cateringAndHospitality',
];

export function RatingMeterRow({
  label,
  aggregate,
}: {
  label: string;
  aggregate: SurveyRatingAggregate;
}) {
  const pct =
    aggregate.average !== null ? Math.round((aggregate.average / 5) * 100) : 0;
  return (
    <div className={styles.meterRow}>
      <Text size="sm" weight="medium">
        {label}
      </Text>
      <div className={styles.meterTrack} aria-hidden="true">
        <div className={styles.meterFill} style={{ width: `${pct}%` }} />
      </div>
      <Text size="sm" weight="bold" tabular>
        {aggregate.average !== null
          ? `${aggregate.average.toFixed(2)} / 5 (n=${aggregate.count})`
          : '–'}
      </Text>
    </div>
  );
}

export function CommentList({
  items,
  tournamentLabels,
  tone,
  emptyLabel,
}: {
  items: SurveyCommentItem[];
  tournamentLabels: Record<string, string>;
  tone: 'positive' | 'improve';
  emptyLabel: string;
}) {
  if (items.length === 0) {
    return (
      <Text size="xs" tone="muted">
        {emptyLabel}
      </Text>
    );
  }
  return (
    <Stack gap={2}>
      {items.map((item, idx) => (
        <div
          key={`${idx}-${item.text.slice(0, 16)}`}
          className={`${styles.commentItem} ${
            tone === 'improve' ? styles.commentImprove : ''
          }`}
        >
          <Stack gap={1}>
            <Text size="sm">{item.text}</Text>
            {item.tournamentIds.length > 0 && (
              <Inline gap={1} wrap>
                {item.tournamentIds.map((tid) => (
                  <Badge key={tid} tone="neutral">
                    {tournamentLabels[tid] ?? tid}
                  </Badge>
                ))}
              </Inline>
            )}
          </Stack>
        </div>
      ))}
    </Stack>
  );
}

export function TournamentBreakdownCard({
  byTournament,
}: {
  byTournament: SurveyTournamentBreakdown[];
}) {
  const { t } = useI18n();
  return (
    <Card>
      <CardHeader>
        <Text as="h3" size="base" weight="bold">
          {t.survey.workspace.byTournamentTitle}
        </Text>
      </CardHeader>
      <CardBody>
        <Stack gap={3}>
          {byTournament.map((item) => (
            <Card key={item.tournamentId} tone="subtle">
              <CardBody compact>
                <Stack gap={2}>
                  <Inline justify="between" align="center" wrap gap={2}>
                    <Text size="sm" weight="bold">
                      {formatTournamentLabel(item, t)}
                    </Text>
                    <Inline gap={2}>
                      <Badge tone="neutral">
                        {t.survey.workspace.responsesCountShort.replace(
                          '{count}',
                          String(item.aggregate.responseCount),
                        )}
                      </Badge>
                      {item.aggregate.overallSatisfaction.average !== null && (
                        <Badge tone="primary">
                          {t.survey.workspace.averageLabel.replace(
                            '{avg}',
                            item.aggregate.overallSatisfaction.average.toFixed(2),
                          )}
                        </Badge>
                      )}
                    </Inline>
                  </Inline>
                  {item.aggregate.responseCount > 0 && (
                    <Stack gap={1}>
                      {SURVEY_OPTIONAL_RATING_KEYS.map((key) => {
                        const agg = item.aggregate[key];
                        return agg && agg.count > 0 ? (
                          <RatingMeterRow
                            key={key}
                            label={t.survey.questions[key]}
                            aggregate={agg}
                          />
                        ) : null;
                      })}
                    </Stack>
                  )}
                </Stack>
              </CardBody>
            </Card>
          ))}
        </Stack>
      </CardBody>
    </Card>
  );
}

export function FollowUpContactsCard({
  contacts,
  tournamentLabels,
}: {
  contacts: SurveyFollowUpContactEntry[];
  tournamentLabels: Record<string, string>;
}) {
  const { t } = useI18n();
  if (contacts.length === 0) return null;
  return (
    <Card data-testid="survey-followup-contacts">
      <CardHeader>
        <Text as="h3" size="base" weight="bold">
          {t.survey.workspace.followUpTitle}
        </Text>
        <Badge tone="primary">{contacts.length}</Badge>
      </CardHeader>
      <CardBody>
        <Stack gap={2}>
          {contacts.map((contact, idx) => (
            <Inline
              key={`${idx}-${contact.email ?? contact.name ?? ''}`}
              justify="between"
              align="center"
              wrap
              gap={2}
            >
              <Text size="sm" weight="medium">
                {[contact.name, contact.email].filter(Boolean).join(' · ')}
              </Text>
              <Inline gap={1} wrap>
                {contact.tournamentIds.map((tid) => (
                  <Badge key={tid} tone="neutral">
                    {tournamentLabels[tid] ?? tid}
                  </Badge>
                ))}
              </Inline>
            </Inline>
          ))}
        </Stack>
      </CardBody>
    </Card>
  );
}
