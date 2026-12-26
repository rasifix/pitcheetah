import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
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
                <Link
                  to={`/tournaments/${tournament.id}`}
                  className={styles.liveRowLink}
                  aria-label={`${tournament.customName} · ${t.common.viewLive}`}
                >
                  <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
                </Link>
                <DateColumn
                  date={tournament.date || event.startDate}
                  locale={locale}
                  tone="live"
                />

                <div className={styles.mainCol}>
                  <Inline gap={2} wrap align="center">
                    <Text as="h3" size="base" weight="bold">
                      {tournament.customName}
                    </Text>
                    <Badge tone="category">
                      {t.categories[tournament.sfvCategory]}
                    </Badge>
                    <Badge tone="live">{t.common.live}</Badge>
                    <span className={styles.liveRegistrationSlot}>
                      <RegistrationBadge
                        tournamentId={tournament.id}
                        registrations={myRegsByTournament.get(tournament.id)}
                      />
                    </span>
                  </Inline>
                  <TournamentMeta event={event} tournament={tournament} />
                </div>
              </article>
            );
          })}
        </div>
      </Stack>
    </section>
  );
}
