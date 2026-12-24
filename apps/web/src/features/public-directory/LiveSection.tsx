import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  DateColumn,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import styles from './Directory.module.css';
import { RegistrationBadge } from './RegistrationBadge';
import { TournamentMeta } from './TournamentMeta';
import type { DirectoryModel } from './useDirectory';

export function LiveSection({
  liveEntries,
  myRegsByTournament,
}: Pick<DirectoryModel['results'], 'liveEntries' | 'myRegsByTournament'>) {
  const { t, locale } = useI18n();
  return (
    <section data-testid="directory-live-section">
      <Stack gap={3}>
        <div className={`${styles.sectionHeader} ${styles.sectionHeaderLive}`}>
          <Inline gap={2} align="center">
            <Badge tone="live">{t.common.live}</Badge>
            <Text as="h2" size="lg" weight="bold">
              {t.directory.liveNowHeading}
            </Text>
          </Inline>
          <Badge tone="live">{liveEntries.length}</Badge>
        </div>

        <div className={styles.liveList}>
          {liveEntries.map(({ event, tournament }) => {
            return (
              <article
                key={tournament.id}
                className={styles.liveCard}
                data-testid={`directory-live-item-${tournament.id}`}
              >
                <DateColumn
                  date={tournament.date || event.startDate}
                  locale={locale}
                  tone="live"
                />

                <div className={styles.mainCol}>
                  <Inline gap={2} wrap align="center">
                    <Link
                      to={`/tournaments/${tournament.id}`}
                      className={styles.titleLink}
                    >
                      <Text as="h3" size="base" weight="bold">
                        {tournament.customName}
                      </Text>
                    </Link>
                    <Badge tone="category">
                      {t.categories[tournament.sfvCategory]}
                    </Badge>
                    <Badge tone="live">{t.common.live}</Badge>
                    <RegistrationBadge
                      tournamentId={tournament.id}
                      registrations={myRegsByTournament.get(tournament.id)}
                    />
                  </Inline>
                  <TournamentMeta event={event} tournament={tournament} />{' '}
                </div>

                <div className={styles.actionCol}>
                  <Link to={`/tournaments/${tournament.id}`}>
                    <Button variant="primary" size="sm">
                      {t.common.viewLive} →
                    </Button>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </Stack>
    </section>
  );
}
