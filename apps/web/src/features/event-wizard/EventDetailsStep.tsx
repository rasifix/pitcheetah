import {
  DEFAULT_DAY_END_TIME,
  DEFAULT_DAY_START_TIME,
} from '@pitcheetah/shared/domain/planner';
import { SFV_REGIONAL_ASSOCIATIONS } from '@pitcheetah/shared/domain/sfv';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import type { SfvRegionalAssociation } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { TournamentDaysEditor } from '../../components/domain/TournamentDaysEditor';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Grid,
  Inline,
  Input,
  Select,
  Stack,
  Text,
  Textarea,
} from '../../components/ui';
import type { EventWizardDraft } from './types';

type Props = {
  draft: EventWizardDraft;
  onChange: (patch: Partial<EventWizardDraft>) => void;
  error: string | null;
  busy: boolean;
  canProceed: boolean;
  onSubmit: () => void;
};

export function EventDetailsStep({
  draft,
  onChange,
  error,
  busy,
  canProceed,
  onSubmit,
}: Props) {
  const { t, s2 } = useI18n();
  const w = s2.organizer.wizard;

  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="xl" weight="bold">
            {w.qEventTitle}
          </Text>
          <Text size="sm" tone="muted">
            {w.qEventSubtitle}
          </Text>
        </Stack>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          {error && <Alert tone="danger">{error}</Alert>}
          <Input
            label={s2.organizer.eventName}
            maxLength={FIELD_MAX_LENGTH.eventName}
            value={draft.eventName}
            onChange={(e) => onChange({ eventName: e.target.value })}
            placeholder="30. Buchsicup 2027"
            required
          />
          <Grid columns={2} gap={3}>
            <Input
              label={s2.organizer.clubName}
              maxLength={FIELD_MAX_LENGTH.clubName}
              value={draft.clubName}
              onChange={(e) => onChange({ clubName: e.target.value })}
              placeholder="SC Münchenbuchsee"
              required
            />
            <Select
              label={s2.organizer.regionalAssociation}
              value={draft.regionalAssociation}
              onChange={(e) =>
                onChange({
                  regionalAssociation: e.target.value as
                    | SfvRegionalAssociation
                    | '',
                })
              }
              required
            >
              <option value="">
                {s2.organizer.regionalAssociationPlaceholder}
              </option>
              {SFV_REGIONAL_ASSOCIATIONS.map((assoc) => (
                <option key={assoc} value={assoc}>
                  {t.regionalAssociations[assoc]}
                </option>
              ))}
            </Select>
          </Grid>
          <Input
            label={s2.organizer.venue}
            maxLength={FIELD_MAX_LENGTH.venue}
            value={draft.venue}
            onChange={(e) => onChange({ venue: e.target.value })}
            placeholder="Sporthalle Bodenacker"
            required
          />
          <Textarea
            label={s2.organizer.eventDescription}
            maxLength={FIELD_MAX_LENGTH.description}
            value={draft.description}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder={s2.organizer.eventDescriptionPlaceholder}
            rows={4}
          />
          <Grid columns={2} gap={3}>
            <Input
              label={s2.organizer.contactEmail}
              type="email"
              maxLength={FIELD_MAX_LENGTH.email}
              value={draft.contactEmail}
              onChange={(e) => onChange({ contactEmail: e.target.value })}
              required
            />
            <Input
              label={s2.organizer.entryFeeDisplay}
              type="number"
              min={0}
              step={5}
              value={draft.entryFeeChf ?? ''}
              onChange={(e) => {
                const raw = e.target.value;
                onChange({
                  entryFeeChf:
                    raw === ''
                      ? undefined
                      : Math.max(0, Number.parseInt(raw, 10) || 0),
                });
              }}
              placeholder="120"
            />
          </Grid>
          <TournamentDaysEditor
            days={draft.tournamentDays}
            minDays={0}
            onChange={(tournamentDays) => onChange({ tournamentDays })}
          />
          <Grid columns={2} gap={3}>
            <Input
              label={s2.organizer.dayStartTime}
              type="time"
              value={draft.dayStartTime}
              onChange={(e) =>
                onChange({
                  dayStartTime: e.target.value || DEFAULT_DAY_START_TIME,
                })
              }
            />
            <Input
              label={s2.organizer.dayEndTime}
              type="time"
              value={draft.dayEndTime}
              onChange={(e) =>
                onChange({
                  dayEndTime: e.target.value || DEFAULT_DAY_END_TIME,
                })
              }
            />
          </Grid>
        </Stack>
      </CardBody>
      <CardFooter>
        <Inline justify="end">
          <Button
            variant="primary"
            loading={busy}
            disabled={!canProceed}
            onClick={onSubmit}
          >
            {busy ? 'Wird erstellt…' : s2.organizer.createPrivateEvent}
          </Button>
        </Inline>
      </CardFooter>
    </Card>
  );
}
