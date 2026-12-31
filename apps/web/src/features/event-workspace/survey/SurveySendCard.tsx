import { useState } from 'react';
import type { SurveyEligibility } from '@pitcheetah/shared';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  Inline,
  Stack,
  Text,
} from '../../../components/ui';

export interface SurveySendCardProps {
  eligibility: SurveyEligibility;
  onSend: () => void;
  sending: boolean;
}

export function SurveySendCard({
  eligibility,
  onSend,
  sending,
}: SurveySendCardProps) {
  const { t } = useI18n();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const tournamentsText = t.survey.workspace.tournamentsProgress
    .replace('{finished}', String(eligibility.finishedTournamentsCount))
    .replace('{total}', String(eligibility.activeTournamentsCount));
  const coachesText = t.survey.workspace.eligibleCoachesLabel.replace(
    '{count}',
    String(eligibility.eligibleCoachCount),
  );

  return (
    <>
      <Card data-testid="survey-send-card">
        <CardHeader>
          <Stack gap={1}>
            <Text as="h3" size="base" weight="bold">
              {t.survey.workspace.sendCardTitle}
            </Text>
            <Text size="xs" tone="muted">
              {t.survey.workspace.sendOneShotHint}
            </Text>
          </Stack>
          <Button
            type="button"
            disabled={!eligibility.canSend || sending}
            onClick={() => setConfirmOpen(true)}
          >
            {t.survey.workspace.sendBtn.replace(
              '{count}',
              String(eligibility.eligibleCoachCount),
            )}
          </Button>
        </CardHeader>
        <CardBody>
          <Stack gap={3}>
            <Inline gap={2} wrap align="center">
              <Badge tone={eligibility.allTournamentsFinished ? 'success' : 'warning'}>
                {tournamentsText}
              </Badge>
              <Badge tone={eligibility.eligibleCoachCount > 0 ? 'success' : 'neutral'}>
                {coachesText}
              </Badge>
            </Inline>

            {eligibility.unverifiedCoachCount > 0 && (
              <Alert tone="warning">
                {t.survey.workspace.unverifiedCoachesNote.replace(
                  '{count}',
                  String(eligibility.unverifiedCoachCount),
                )}
              </Alert>
            )}

            {!eligibility.allTournamentsFinished ? (
              <Alert tone="info">{t.survey.workspace.blockedNotFinished}</Alert>
            ) : eligibility.eligibleCoachCount === 0 ? (
              <Alert tone="warning">{t.survey.workspace.blockedNoCoaches}</Alert>
            ) : null}
          </Stack>
        </CardBody>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title={t.survey.workspace.sendConfirmTitle}
        confirm={{
          label: t.survey.workspace.sendConfirmBtn,
          variant: 'primary',
          onConfirm: () => {
            setConfirmOpen(false);
            onSend();
          },
        }}
        cancelLabel={t.actions.cancel}
        busy={sending}
        onClose={() => setConfirmOpen(false)}
      >
        <Text size="sm">
          {t.survey.workspace.sendConfirmMessage.replace(
            '{count}',
            String(eligibility.eligibleCoachCount),
          )}
        </Text>
      </ConfirmDialog>
    </>
  );
}
