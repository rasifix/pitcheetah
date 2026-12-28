import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight, faClock, faLocationDot } from '@fortawesome/free-solid-svg-icons';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import { deriveEffectivePublicRegistrationStatus } from '@pitcheetah/shared/domain/sfv';
import { useI18n } from '../../i18n/I18nContext';
import { DateColumn, Text } from '../../components/ui';
import { RegistrationBadge } from './RegistrationBadge';
import styles from './Directory.module.css';
import type { DirectoryTournamentEntry, RegistrationIndex } from './types';

interface EventDayGroup {
  event: DirectoryTournamentEntry['event'];
  date: string;
  entries: DirectoryTournamentEntry[];
}

function groupByEventDay(
  entries: DirectoryTournamentEntry[],
): EventDayGroup[] {
  const groups = new Map<string, EventDayGroup>();

  for (const entry of entries) {
    const date = entry.tournament.date || entry.event.startDate;
    const key = `${entry.event.id}:${date}`;
    const group = groups.get(key);
    if (group) {
      group.entries.push(entry);
    } else {
      groups.set(key, { event: entry.event, date, entries: [entry] });
    }
  }

  return [...groups.values()];
}

function shortCategoryLabel(label: string): string {
  return label.replace(/^(Junioren|Juniorinnen|Juniors|Juniores|Girls)\s+/i, '');
}

export function UpcomingEventDayList({
  entries,
  myRegsByTournament,
}: {
  entries: DirectoryTournamentEntry[];
  myRegsByTournament: RegistrationIndex;
}) {
  const { locale, t } = useI18n();
  const groups = useMemo(() => groupByEventDay(entries), [entries]);

  return (
    <div className={styles.eventDayBoard} data-testid="directory-event-day-list">
      {groups.map(({ event, date, entries: dayEntries }) => (
        <article
          key={`${event.id}:${date}`}
          className={styles.eventDayCard}
          data-testid={`directory-event-day-${event.id}-${date}`}
        >
          <header className={styles.eventDayHeader}>
            <DateColumn
              date={date}
              locale={locale}
            />
            <div className={styles.eventDayHeading}>
              <div className={styles.eventDayTitleLine}>
                <Link to={`/events/${event.id}`} className={styles.eventDayTitle}>
                  <Text as="h3" size="lg" weight="bold">
                    {event.name}
                  </Text>
                </Link>
                <Text size="sm" tone="muted">
                  {event.clubName}
                </Text>
              </div>
              <div className={styles.eventDayVenue}>
                <FontAwesomeIcon
                  className={styles.eventDayLocationIcon}
                  icon={faLocationDot}
                  aria-hidden="true"
                />
                <Text size="sm" tone="muted">
                  {event.venue}
                </Text>
              </div>
            </div>
          </header>

          <div className={styles.eventDayRows}>
            {dayEntries.map(({ tournament }) => {
              const remaining = Math.max(
                0,
                tournament.maxTeams - tournament.confirmedTeamsCount,
              );
              const effectiveStatus = deriveEffectivePublicRegistrationStatus(
                event,
                tournament,
              );
              const isOpen = effectiveStatus === 'OPEN';
              const isWaitlist = effectiveStatus === 'WAITLIST';

              return (
                <div
                  key={tournament.id}
                  className={styles.eventDayTournamentRow}
                  data-testid={`directory-tournament-row-${tournament.id}`}
                  data-tournament-date={date}
                >
                  <Link
                    to={`/tournaments/${tournament.id}`}
                    className={styles.eventDayRowLink}
                    aria-label={`${shortCategoryLabel(t.categories[tournament.sfvCategory])} · ${t.fields.schedule}`}
                  >
                    <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
                  </Link>
                  <div className={styles.eventDayTournamentInfo}>
                    <Link
                      to={`/tournaments/${tournament.id}`}
                      className={styles.eventDayTournamentLink}
                    >
                      <span className={styles.eventDayTournamentCategory}>
                        {shortCategoryLabel(t.categories[tournament.sfvCategory])}
                      </span>
                    </Link>
                    <span
                      className={styles.registrationIndicatorSlot}
                      data-testid={`trainer-registration-indicator-slot-${tournament.id}`}
                    >
                      <RegistrationBadge
                        tournamentId={tournament.id}
                        registrations={myRegsByTournament.get(tournament.id)}
                        compact
                      />
                    </span>
                    <Text size="xs" tone="muted">
                      {[
                        ...tournament.strengthLevels.map(
                          (level) => t.strengthLevels[level],
                        ),
                        tournament.playersOnPitch,
                      ].join(' · ')}
                    </Text>
                  </div>

                  <div className={styles.eventDayTime}>
                    <FontAwesomeIcon
                      className={styles.eventDayTimeIcon}
                      icon={faClock}
                      aria-hidden="true"
                    />
                    <Text size="sm" tone="muted" tabular>
                      {isTournamentScheduled(tournament)
                        ? tournament.startTime
                        : '—'}
                    </Text>
                  </div>

                  <div className={styles.eventDayStatusAction}>
                    <div className={styles.eventDayAvailability}>
                      {(isOpen || isWaitlist) && (
                        <span
                          className={`${styles.availabilityDot} ${isWaitlist ? styles.availabilityDotWaitlist : ''}`}
                          aria-hidden="true"
                        />
                      )}
                      <Text size="sm" tone={isOpen ? 'default' : 'muted'}>
                        {isOpen
                          ? `${remaining} ${t.directory.spotsLeft}`
                          : isWaitlist
                            ? t.registrationStatuses.WAITLISTED
                            : t.common.closed}
                      </Text>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      ))}
    </div>
  );
}
