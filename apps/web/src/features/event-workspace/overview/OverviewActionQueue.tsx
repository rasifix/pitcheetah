import { Link } from 'react-router-dom';
import type { OrganizerEventDetailDto } from '../../../api/types';
import { formatTournamentLabel } from '../../../components/domain/formatHelpers';
import type { WorkspaceTab } from '../EventWorkspace';
import { useI18n } from '../../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Stack,
  Text,
} from '../../../components/ui';
import type { BadgeTone } from '../../../components/ui';
import type { ActionSeverity, DashboardActionItem } from './overviewDashboardModel';
import styles from './OverviewDashboard.module.css';

export interface OverviewActionQueueProps {
  event: OrganizerEventDetailDto;
  items: DashboardActionItem[];
  onSelectSection: (section: WorkspaceTab) => void;
}

function severityTone(severity: ActionSeverity): BadgeTone {
  if (severity === 'urgent') return 'danger';
  if (severity === 'warning') return 'warning';
  if (severity === 'success') return 'success';
  return 'neutral';
}

function severityClass(severity: ActionSeverity): string {
  if (severity === 'urgent') return styles.severityUrgent;
  if (severity === 'warning') return styles.severityWarning;
  if (severity === 'success') return styles.severitySuccess;
  return styles.severityInfo;
}

function formatChDate(iso: string | undefined): string {
  if (!iso) return '–';
  const parts = iso.slice(0, 10).split('-');
  return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : iso;
}

export function OverviewActionQueue({
  event,
  items,
  onSelectSection,
}: OverviewActionQueueProps) {
  const { t } = useI18n();
  const tourLabelById = new Map(
    event.tournaments.map((tour) => [tour.id, formatTournamentLabel(tour, t)]),
  );

  return (
    <Card data-testid="overview-action-queue">
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {t.dashboard.actionQueueTitle}
        </Text>
        <Badge tone={items.length > 0 ? 'warning' : 'success'}>
          {items.length}
        </Badge>
      </CardHeader>
      <CardBody>
        {items.length === 0 ? (
          <Stack gap={1} data-testid="overview-all-good">
            <Text size="sm" weight="bold">
              {t.dashboard.allGoodTitle}
            </Text>
            <Text size="xs" tone="muted">
              {t.dashboard.allGoodDesc}
            </Text>
          </Stack>
        ) : (
          <div className={styles.actionList}>
            {items.map((item) => {
              const copy = t.dashboard.actions[item.kind];
              const title = copy.title
                .replace('{count}', String(item.count))
                .replace('{total}', String(item.extraCount ?? 0))
                .replace('{amount}', String(item.amountChf ?? 0));
              const rawDesc =
                item.kind === 'UNDERFILLED_BEFORE_DEADLINE' &&
                item.daysRemaining !== undefined &&
                'descDays' in copy
                  ? copy.descDays
                  : copy.desc;
              const desc = rawDesc
                .replace('{count}', String(item.count))
                .replace('{days}', String(item.daysRemaining ?? 0))
                .replace('{date}', formatChDate(item.dateIso));

              const ctaButton =
                !item.target || !copy.cta ? null : item.target.type === 'section' ? (
                  <Button
                    type="button"
                    size="sm"
                    variant={item.severity === 'urgent' ? 'primary' : 'secondary'}
                    onClick={() => onSelectSection(item.target!.type === 'section' ? item.target!.section : 'overview')}
                  >
                    {copy.cta}
                  </Button>
                ) : item.target.type === 'tournament' ? (
                  <Link
                    to={`/organizer/events/${event.id}/tournaments/${item.target.tournamentId}?tab=${item.target.tab}`}
                  >
                    <Button
                      type="button"
                      size="sm"
                      variant={item.severity === 'urgent' ? 'primary' : 'secondary'}
                    >
                      {copy.cta}
                    </Button>
                  </Link>
                ) : (
                  <Link to="/desk">
                    <Button type="button" size="sm" variant="secondary">
                      {copy.cta}
                    </Button>
                  </Link>
                );

              return (
                <div
                  key={item.id}
                  className={`${styles.actionRow} ${severityClass(item.severity)}`}
                  data-testid={`dashboard-action-${item.kind}`}
                >
                  <div className={styles.actionBody}>
                    <Inline gap={2} align="center" wrap>
                      <Badge tone={severityTone(item.severity)}>
                        {t.dashboard.severity[item.severity]}
                      </Badge>
                      <Text size="sm" weight="bold">
                        {title}
                      </Text>
                    </Inline>
                    <Text size="xs" tone="muted">
                      {desc}
                    </Text>
                    {item.tournamentIds.length > 0 && (
                      <Inline gap={1} wrap>
                        {item.tournamentIds.map((tid) => (
                          <Badge key={tid} tone="neutral">
                            {tourLabelById.get(tid) ?? tid}
                          </Badge>
                        ))}
                      </Inline>
                    )}
                  </div>
                  {ctaButton}
                </div>
              );
            })}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
