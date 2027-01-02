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
import styles from './Directory.module.css';
import { TournamentRow } from './TournamentRow';
import { LiveSection } from './LiveSection';
import { UpcomingEventDayList } from './UpcomingEventDayList';
import type {
  DirectoryResultsProps,
  DirectoryTournamentEntry,
} from './types';

export function DirectoryResults({
  entries,
  myRegsByTournament,
  onResetUpcomingFilters,
}: DirectoryResultsProps) {
  const {
    live: liveEntries,
    allUpcoming: allUpcomingEntries,
    filteredUpcoming: filteredUpcomingEntries,
    past: pastEntries,
    cancelled: cancelledEntries,
  } = entries;
  const { t } = useI18n();
  const renderTournamentRow = (entry: DirectoryTournamentEntry) => (
    <TournamentRow key={entry.tournament.id} {...entry} />
  );
  return (
    <Stack gap={6}>
      {liveEntries.length > 0 && (
        <LiveSection
          liveEntries={liveEntries}
          myRegsByTournament={myRegsByTournament}
        />
      )}
      {allUpcomingEntries.length > 0 && (
        <section data-testid="directory-upcoming-section">
          <Stack gap={3}>
            <div className={styles.sectionHeader}>
              <Inline gap={2} align="center">
                <Text as="h2" size="lg" weight="bold">
                  {t.directory.allTournamentsHeading}
                </Text>
                <Badge tone="neutral">{filteredUpcomingEntries.length}</Badge>
              </Inline>
            </div>

            {filteredUpcomingEntries.length === 0 ? (
              <Card tone="subtle">
                <CardBody compact>
                  <Inline justify="between" wrap gap={3}>
                    <Text size="sm" tone="muted">
                      {t.directory.noUpcomingMatchingFilters}
                    </Text>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={onResetUpcomingFilters}
                    >
                      {t.directory.clearFilters}
                    </Button>
                  </Inline>
                </CardBody>
              </Card>
            ) : (
              <UpcomingEventDayList
                entries={filteredUpcomingEntries}
                myRegsByTournament={myRegsByTournament}
              />
            )}
          </Stack>
        </section>
      )}
      {pastEntries.length > 0 && (
        <section data-testid="directory-past-section">
          <Stack gap={3}>
            <div className={styles.sectionHeader}>
              <Text as="h2" size="lg" weight="bold" tone="muted">
                {t.directory.pastTournamentsHeading}
              </Text>
              <Badge tone="neutral">{pastEntries.length}</Badge>
            </div>

            <div className={styles.board}>
              {pastEntries.map(renderTournamentRow)}
            </div>
          </Stack>
        </section>
      )}
      {cancelledEntries.length > 0 && (
        <section data-testid="directory-cancelled-section">
          <Stack gap={3}>
            <div className={styles.sectionHeader}>
              <Text as="h2" size="lg" weight="bold" tone="muted">
                {t.directory.cancelledTournamentsHeading}
              </Text>
              <Badge tone="danger">{cancelledEntries.length}</Badge>
            </div>

            <div className={styles.board}>
              {cancelledEntries.map(renderTournamentRow)}
            </div>
          </Stack>
        </section>
      )}
    </Stack>
  );
}
