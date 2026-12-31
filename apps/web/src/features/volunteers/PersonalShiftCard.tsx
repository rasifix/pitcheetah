import { Link } from 'react-router-dom';
import type {
  VolunteerEventMeta,
  VolunteerPersonalShiftItem,
} from '@pitcheetah/shared';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import { formatDateCH } from './volunteerHelpers';
import styles from './Volunteers.module.css';

interface PersonalShiftCardProps {
  event: VolunteerEventMeta;
  shift: VolunteerPersonalShiftItem;
  confirming: boolean;
  onConfirm: (assignmentId: string) => void;
  onDownloadIcs: (shift: VolunteerPersonalShiftItem) => void;
}

export function PersonalShiftCard({
  event,
  shift,
  confirming,
  onConfirm,
  onDownloadIcs,
}: PersonalShiftCardProps) {
  const { t } = useI18n();
  const contactText = shift.contact
    ? [shift.contact.name, shift.contact.phone, shift.contact.email]
        .filter(Boolean)
        .join(' · ')
    : event.contactEmail;

  return (
    <Card>
      <CardBody>
        <Stack gap={3}>
          <Inline justify="between" align="start" wrap gap={2}>
            <Stack gap={1}>
              <Inline gap={2} align="center" wrap>
                <Text as="h3" size="lg" weight="bold">
                  {shift.taskTitle}
                </Text>
                {shift.category && (
                  <Badge tone="neutral">
                    {t.shifts.categories[shift.category]}
                  </Badge>
                )}
              </Inline>
              <Text size="sm" weight="medium">
                {`${formatDateCH(shift.date)} · ${t.shifts.personal.shiftTimeLabel
                  .replace('{start}', shift.startTime)
                  .replace('{end}', shift.endTime)}`}
              </Text>
            </Stack>
            <Badge tone={shift.status === 'CONFIRMED' ? 'success' : 'warning'}>
              {t.shifts.statuses[shift.status]}
            </Badge>
          </Inline>

          <div className={styles.arrivalCallout}>
            {t.shifts.personal.arrivalHighlight.replace('{time}', shift.arrivalTime)}
          </div>

          {(shift.location || shift.instructions || shift.note) && (
            <Stack gap={1}>
              {shift.location && (
                <Text size="sm">
                  <strong>{`${t.shifts.export.locationColumn}: `}</strong>
                  {shift.location}
                </Text>
              )}
              {shift.instructions && (
                <Text size="sm" tone="muted">
                  {shift.instructions}
                </Text>
              )}
              {shift.note && (
                <Text size="xs" tone="muted">
                  {shift.note}
                </Text>
              )}
            </Stack>
          )}

          {shift.linkedTournament && (
            <Stack gap={1}>
              <Inline gap={2} align="center" wrap>
                <Badge tone="category">
                  {`${shift.linkedTournament.customName} (${shift.linkedTournament.fieldCount} ${t.fields.fields})`}
                </Badge>
                {shift.linkedTournament.schedulePublished && (
                  <Link to={`/tournaments/${shift.linkedTournament.id}`}>
                    <Button variant="ghost" size="sm">
                      {t.shifts.personal.viewLiveScheduleBtn}
                    </Button>
                  </Link>
                )}
              </Inline>
              <Text size="xs" tone="subtle">
                {t.shifts.personal.linkedTournamentNote}
              </Text>
            </Stack>
          )}

          {contactText && (
            <Text size="xs" tone="muted">
              {`${t.shifts.contactPrefix}: ${contactText}`}
            </Text>
          )}

          <Inline gap={2} wrap>
            {shift.status === 'ASSIGNED' && (
              <Button
                variant="primary"
                size="sm"
                loading={confirming}
                onClick={() => onConfirm(shift.assignmentId)}
              >
                {confirming
                  ? t.shifts.personal.confirmingBtn
                  : t.shifts.personal.confirmShiftBtn}
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onDownloadIcs(shift)}
            >
              {t.shifts.personal.downloadIcsBtn}
            </Button>
          </Inline>
        </Stack>
      </CardBody>
    </Card>
  );
}
