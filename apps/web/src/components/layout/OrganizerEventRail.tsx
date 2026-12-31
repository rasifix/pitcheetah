import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import type { OrganizerEventDetailDto } from '../../api/types';
import { formatTournamentLabel } from '../domain/formatHelpers';
import { useI18n } from '../../i18n/I18nContext';
import { Text, WorkspaceSidebarLayout } from '../ui';
import styles from './OrganizerEventRail.module.css';

export type OrganizerEventSection =
  | 'overview'
  | 'planner'
  | 'registrations'
  | 'shifts'
  | 'regulations'
  | 'activity'
  | 'survey'
  | 'settings'
  | 'access';

export interface OrganizerEventRailProps {
  event: OrganizerEventDetailDto;
  activeSection?: OrganizerEventSection;
  activeTournamentId?: string;
  onSelectSection?: (section: OrganizerEventSection) => void;
  children: ReactNode;
}

interface SectionItem {
  id: OrganizerEventSection;
  label: string;
  count?: number;
  highlight?: boolean;
}

export function OrganizerEventRail({
  event,
  activeSection,
  activeTournamentId,
  onSelectSection,
  children,
}: OrganizerEventRailProps) {
  const { t } = useI18n();

  const unscheduledCount = event.tournaments.filter(
    (tour) => !isTournamentScheduled(tour),
  ).length;
  const pendingRegistrationsCount = event.tournaments.reduce(
    (sum, tour) => sum + (tour.pendingRegistrationsCount ?? 0),
    0,
  );

  const sectionItems: SectionItem[] = [
    { id: 'overview', label: t.organizer.wsTabOverview },
    {
      id: 'planner',
      label: t.fields.planner,
      count: unscheduledCount > 0 ? unscheduledCount : undefined,
    },
    {
      id: 'registrations',
      label: t.fields.registrations,
      count: pendingRegistrationsCount > 0 ? pendingRegistrationsCount : undefined,
      highlight: pendingRegistrationsCount > 0,
    },
    {
      id: 'shifts',
      label: t.organizer.wsTabShifts,
      count:
        event.shiftSummary && event.shiftSummary.openSlots > 0
          ? event.shiftSummary.openSlots
          : undefined,
    },
    { id: 'regulations', label: t.organizer.wsTabRegulations },
    { id: 'activity', label: t.fields.activityLog },
    { id: 'survey', label: t.organizer.wsTabSurvey },
    { id: 'settings', label: t.organizer.wsTabSettings },
    { id: 'access', label: t.organizer.wsTabAccess },
  ];

  const activeTournament = activeTournamentId
    ? event.tournaments.find((tour) => tour.id === activeTournamentId)
    : undefined;
  const activeSectionItem = activeSection
    ? sectionItems.find((item) => item.id === activeSection)
    : undefined;
  const activeLabel = activeTournament
    ? formatTournamentLabel(activeTournament, t)
    : (activeSectionItem?.label ?? event.name);

  const renderSidebar = (closeMobile: () => void) => (
    <nav
      className={styles.rail}
      aria-label={t.organizer.railNavLabel}
      data-testid="organizer-event-rail"
    >
      <div className={styles.backRow}>
        <Link
          to="/organizer"
          className={styles.backLink}
          onClick={closeMobile}
        >
          ← {t.organizer.dashboardTitle}
        </Link>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionHeading}>
            {t.organizer.railEventHeading}
          </h2>
        </div>
        <ul className={styles.navList}>
          {sectionItems.map((item) => {
            const isActive = !activeTournamentId && activeSection === item.id;
            const className = `${styles.navItem} ${
              isActive ? styles.navItemActive : ''
            }`;
            const content = (
              <>
                <span className={styles.itemLabel}>{item.label}</span>
                {item.count !== undefined && (
                  <span
                    className={`${styles.countPill} ${
                      item.highlight ? styles.countPillHighlight : ''
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </>
            );

            return (
              <li key={item.id}>
                {onSelectSection ? (
                  <button
                    type="button"
                    className={className}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      onSelectSection(item.id);
                      closeMobile();
                    }}
                  >
                    {content}
                  </button>
                ) : (
                  <Link
                    to={
                      item.id === 'overview'
                        ? `/organizer/events/${event.id}`
                        : `/organizer/events/${event.id}?tab=${item.id}`
                    }
                    className={className}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={closeMobile}
                  >
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionHeading}>
            {`${t.organizer.railTournamentsHeading} (${event.tournaments.length})`}
          </h2>
          {!event.published && (
            <Link
              to={`/organizer/events/${event.id}/tournaments/new`}
              className={styles.addTournamentLink}
              title={t.organizer.addTournamentBtn}
              aria-label={t.organizer.addTournamentBtn}
              onClick={closeMobile}
            >
              +
            </Link>
          )}
        </div>

        {event.tournaments.length === 0 ? (
          <div className={styles.emptyHint}>
            <Text size="xs" tone="subtle">
              {t.organizer.wizard.emptyTournamentsTitle}
            </Text>
          </div>
        ) : (
          <ul className={styles.navList}>
            {event.tournaments.map((tour) => {
              const isActive = activeTournamentId === tour.id;
              const label = formatTournamentLabel(tour, t);
              return (
                <li key={tour.id}>
                  <Link
                    to={`/organizer/events/${event.id}/tournaments/${tour.id}`}
                    className={`${styles.navItem} ${
                      isActive ? styles.navItemActive : ''
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                    title={label}
                    onClick={closeMobile}
                  >
                    <span className={styles.itemLabel}>{label}</span>
                    <span className={styles.capacity}>
                      {tour.confirmedTeamsCount}/{tour.maxTeams}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </nav>
  );

  return (
    <WorkspaceSidebarLayout
      renderSidebar={renderSidebar}
      activeLabel={activeLabel}
      mobileNavTitle={event.name}
      mobileToggleLabel={t.organizer.railMobileToggle}
      mobileCloseLabel={t.actions.close}
    >
      {children}
    </WorkspaceSidebarLayout>
  );
}
