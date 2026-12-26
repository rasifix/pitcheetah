import { failedRead, QueryFailure } from '../query-feedback';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { ActivityEventType } from '@pitcheetah/shared/domain/types';
import { useEventActivities } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import type { BadgeTone } from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';

type ActivityFilter = 'ALL' | 'REGISTRATIONS' | 'CANCELLATIONS' | 'OPERATIONS';

function activityBadgeTone(type: ActivityEventType): BadgeTone {
  switch (type) {
    case 'CONFIRMATION_SENT':
    case 'PAYMENT_RECORDED':
    case 'REFUND_PROCESSED':
    case 'EVENT_PUBLISHED':
    case 'EVENT_REGISTRATION_WINDOW_UPDATED':
    case 'SCHEDULE_PUBLISHED':
      return 'success';
    case 'REGISTRATION_RECEIVED':
    case 'PLAYER_LIST_UPDATED':
    case 'COACH_UPDATED':
      return 'primary';
    case 'REGISTRATION_WAITLISTED':
    case 'EVENT_UNPUBLISHED':
      return 'warning';
    case 'CANCELLATION_RECEIVED':
    case 'EVENT_CANCELLED':
    case 'TOURNAMENT_CANCELLED':
    case 'NO_SHOW_RECORDED':
      return 'danger';
    case 'CO_ORGANIZER_INVITED':
    case 'PLAYER_LISTS_PURGED':
      return 'neutral';
  }
}

function formatActivityTimestamp(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString('de-CH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ActivityLogTab({
  event,
  active,
}: {
  event: OrganizerEventDetailDto;
  active: boolean;
}) {
  const { s2 } = useI18n();
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>('ALL');

  const activitiesQuery = useEventActivities(event.id, activityFilter, active);
  const filteredActivities = activitiesQuery.data ?? [];
  const al = s2.organizer.activityLog;
  if (!active) return null;
  return (
    <Card data-testid="event-activity-log">
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="base" weight="bold">
            {al.heading}
          </Text>
          <Text size="xs" tone="muted">
            {al.subtitle}
          </Text>
        </Stack>
        <Badge tone="neutral">{filteredActivities.length}</Badge>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Inline gap={2} wrap>
            {(
              [
                ['ALL', al.filterAll],
                ['REGISTRATIONS', al.filterRegistrations],
                ['CANCELLATIONS', al.filterCancellations],
                ['OPERATIONS', al.filterOperations],
              ] as Array<[ActivityFilter, string]>
            ).map(([filterId, label]) => (
              <Button
                key={filterId}
                variant={activityFilter === filterId ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setActivityFilter(filterId)}
              >
                {label}
              </Button>
            ))}
          </Inline>

          {activitiesQuery.isLoading ? (
            <Text tone="muted">{s2.organizer.loadingActivities}</Text>
          ) : failedRead(activitiesQuery) ? (
            <QueryFailure query={activitiesQuery} />
          ) : filteredActivities.length === 0 ? (
            <EmptyState title={al.emptyTitle} description={al.emptyDesc} />
          ) : (
            <Stack gap={3}>
              {filteredActivities.map((entry) => (
                <Card
                  key={entry.id}
                  tone="subtle"
                  data-testid={`activity-entry-${entry.type}`}
                >
                  <CardBody compact>
                    <Inline justify="between" align="center" wrap gap={3}>
                      <Stack gap={1}>
                        <Inline gap={2} wrap align="center">
                          <Text size="xs" tone="subtle" tabular>
                            {formatActivityTimestamp(entry.createdAt)}
                          </Text>
                          <Badge tone={activityBadgeTone(entry.type)}>
                            {al.types[entry.type]}
                          </Badge>
                          {entry.emailSentTo && (
                            <Badge tone="neutral">
                              ✉ {al.emailSentPrefix} {entry.emailSentTo}
                            </Badge>
                          )}
                        </Inline>
                        <Text size="sm" weight="medium">
                          {entry.detail}
                        </Text>
                      </Stack>
                      {entry.actionLink && (
                        <Link to={entry.actionLink}>
                          <Button variant="ghost" size="sm">
                            {al.openLinkBtn}
                          </Button>
                        </Link>
                      )}
                    </Inline>
                  </CardBody>
                </Card>
              ))}
            </Stack>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
