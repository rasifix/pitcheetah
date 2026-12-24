import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Card,
  CardBody,
  Checkbox,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import styles from './Directory.module.css';
import { TournamentRow } from './TournamentRow';
import { LiveSection } from './LiveSection';
import type { DirectoryModel } from './useDirectory';
import type { DirectoryTournamentEntry } from './types';

export function DirectoryResults({
  liveEntries,
  allUpcomingEntries,
  filteredUpcomingEntries,
  pastEntries,
  myRegsByTournament,
  onlyOpenRegistration,
  setOnlyOpenRegistration,
  includeWaitlist,
  setIncludeWaitlist,
}: DirectoryModel['results']) {
  const { t } = useI18n();
  const renderTournamentRow = (entry: DirectoryTournamentEntry) => (
    <TournamentRow
      key={entry.tournament.id}
      {...entry}
      registrations={myRegsByTournament.get(entry.tournament.id)}
    />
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

              <div
                className={styles.sectionControls}
                data-testid="upcoming-registration-filters"
              >
                <Checkbox
                  label={t.directory.onlyOpenRegistration}
                  checked={onlyOpenRegistration}
                  onChange={(e) => setOnlyOpenRegistration(e.target.checked)}
                />
                <Checkbox
                  label={t.directory.includeWaitlist}
                  checked={includeWaitlist}
                  onChange={(e) => setIncludeWaitlist(e.target.checked)}
                />
              </div>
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
                      onClick={() => {
                        setOnlyOpenRegistration(false);
                        setIncludeWaitlist(true);
                      }}
                    >
                      {t.directory.clearFilters}
                    </Button>
                  </Inline>
                </CardBody>
              </Card>
            ) : (
              <div className={styles.board}>
                {filteredUpcomingEntries.map(renderTournamentRow)}
              </div>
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
    </Stack>
  );
}
