import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FIELD_MAX_LENGTH,
  hasNoControlOrEmoji,
} from '@pitcheetah/shared/domain/validation';
import type { EventRegulations } from '@pitcheetah/shared/domain/types';
import { HttpApiError } from '../../api/client';
import { useUpdateEvent } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Checkbox,
  Grid,
  Inline,
  Input,
  Stack,
  Text,
  Textarea,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';

export function RegulationsTab({
  event,
  active,
}: {
  event: OrganizerEventDetailDto;
  active: boolean;
}) {
  const { t, s2 } = useI18n();
  const updateEvent = useUpdateEvent(event.id);
  const [regsDraft, setRegsDraft] = useState<EventRegulations | null>(null);
  const [regsSaved, setRegsSaved] = useState(false);
  const effectiveRegs = regsDraft ?? event.regulations;
  const regsValid =
    hasNoControlOrEmoji(effectiveRegs.cancellationPolicyText, FIELD_MAX_LENGTH.regulationText) &&
    hasNoControlOrEmoji(effectiveRegs.liabilityDisclaimerText, FIELD_MAX_LENGTH.regulationText) &&
    hasNoControlOrEmoji(effectiveRegs.awardsPolicyText, FIELD_MAX_LENGTH.regulationText);
  if (!active) return null;
  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {s2.organizer.wsTabRegulations}
        </Text>
        {event.published && (
          <Link to={`/events/${event.id}/regulations`}>
            <Button variant="secondary" size="sm">
              {t.common.viewRegulations}
            </Button>
          </Link>
        )}
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          {updateEvent.isError && (
            <Alert tone="danger">
              {updateEvent.error instanceof HttpApiError
                ? updateEvent.error.message
                : t.common.actionFailed}
            </Alert>
          )}
          <Grid columns={2} gap={3}>
            <Checkbox
              label={t.regulations.eventRuleLabels.shinGuards}
              checked={effectiveRegs.shinGuardsMandatory}
              onChange={(e) => {
                setRegsDraft({
                  ...effectiveRegs,
                  shinGuardsMandatory: e.target.checked,
                });
                setRegsSaved(false);
              }}
            />
            <Checkbox
              label={t.regulations.eventRuleLabels.oneTeamPerPlayer}
              checked={effectiveRegs.oneTeamPerPlayerInCategory}
              onChange={(e) => {
                setRegsDraft({
                  ...effectiveRegs,
                  oneTeamPerPlayerInCategory: e.target.checked,
                });
                setRegsSaved(false);
              }}
            />
            <Checkbox
              label={t.regulations.eventRuleLabels.noSmoking}
              checked={effectiveRegs.noSmokingInVenue}
              onChange={(e) => {
                setRegsDraft({
                  ...effectiveRegs,
                  noSmokingInVenue: e.target.checked,
                });
                setRegsSaved(false);
              }}
            />
            <Checkbox
              label={t.regulations.eventRuleLabels.noFood}
              checked={effectiveRegs.noFoodInPlayingArea}
              onChange={(e) => {
                setRegsDraft({
                  ...effectiveRegs,
                  noFoodInPlayingArea: e.target.checked,
                });
                setRegsSaved(false);
              }}
            />
          </Grid>

          <Input
            label={t.regulations.eventRuleLabels.maxCoaches}
            type="number"
            min={1}
            max={5}
            value={effectiveRegs.maxCoachesOnBench}
            onChange={(e) => {
              setRegsDraft({
                ...effectiveRegs,
                maxCoachesOnBench: Number.parseInt(e.target.value, 10) || 2,
              });
              setRegsSaved(false);
            }}
          />

          <Text>{s2.trainerPortal.cancelPolicy}</Text>
          <Textarea
            label={t.regulations.eventRuleLabels.cancellation}
            maxLength={FIELD_MAX_LENGTH.regulationText}
            value={effectiveRegs.cancellationPolicyText === 'Abmeldung bis 14 Tage vor Turnierbeginn kostenlos.'
              ? '' : effectiveRegs.cancellationPolicyText}
            onChange={(e) => {
              setRegsDraft({
                ...effectiveRegs,
                cancellationPolicyText: e.target.value,
              });
              setRegsSaved(false);
            }}
          />
          <Textarea
            label={t.regulations.eventRuleLabels.liability}
            maxLength={FIELD_MAX_LENGTH.regulationText}
            value={effectiveRegs.liabilityDisclaimerText}
            onChange={(e) => {
              setRegsDraft({
                ...effectiveRegs,
                liabilityDisclaimerText: e.target.value,
              });
              setRegsSaved(false);
            }}
          />
          <Textarea
            label={t.regulations.eventRuleLabels.awards}
            maxLength={FIELD_MAX_LENGTH.regulationText}
            value={effectiveRegs.awardsPolicyText}
            onChange={(e) => {
              setRegsDraft({
                ...effectiveRegs,
                awardsPolicyText: e.target.value,
              });
              setRegsSaved(false);
            }}
          />
        </Stack>
      </CardBody>
      <CardFooter>
        <Inline justify="between">
          {regsSaved ? (
            <Badge tone="success">{t.common.saved}</Badge>
          ) : (
            <span />
          )}
          <Button
            variant="primary"
            loading={updateEvent.isPending}
            disabled={!regsValid}
            onClick={() => {
              setRegsSaved(false);
              updateEvent.mutate(
                { regulations: effectiveRegs },
                { onSuccess: () => setRegsSaved(true) },
              );
            }}
          >
            {s2.organizer.saveEventRegs}
          </Button>
        </Inline>
      </CardFooter>
    </Card>
  );
}
