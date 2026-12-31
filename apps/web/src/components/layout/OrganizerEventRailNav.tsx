import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faAnglesLeft,
  faAnglesRight,
  faArrowLeft,
  faFutbol,
  faPlus,
} from '@fortawesome/free-solid-svg-icons';
import type { OrganizerEventDetailDto } from '../../api/types';
import { formatTournamentLabel } from '../domain/formatHelpers';
import { useI18n } from '../../i18n/I18nContext';
import { Text } from '../ui';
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

export interface RailSectionItem {
  id: OrganizerEventSection;
  label: string;
  icon: IconDefinition;
  count?: number;
  highlight?: boolean;
}

export interface RailNavConfig {
  event: OrganizerEventDetailDto;
  sectionItems: RailSectionItem[];
  activeSection?: OrganizerEventSection;
  activeTournamentId?: string;
  isCollapsed: boolean;
  isMobileDrawer: boolean;
}

export interface RailNavActions {
  onSelectSection?: (section: OrganizerEventSection) => void;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
}

export function OrganizerEventRailNav({
  config,
  actions,
}: {
  config: RailNavConfig;
  actions: RailNavActions;
}) {
  const { t } = useI18n();
  const {
    event,
    sectionItems,
    activeSection,
    activeTournamentId,
    isCollapsed,
    isMobileDrawer,
  } = config;
  const { onSelectSection, onToggleCollapsed, onCloseMobile } = actions;

  return (
    <nav
      className={`${styles.rail} ${isCollapsed ? styles.railCollapsed : ''}`}
      aria-label={t.organizer.railNavLabel}
      data-testid={isMobileDrawer ? undefined : 'organizer-event-rail'}
      data-collapsed={isCollapsed ? 'true' : 'false'}
    >
      <div
        className={`${styles.backRow} ${isCollapsed ? styles.backRowCollapsed : ''}`}
      >
        <Link
          to="/organizer"
          className={`${styles.backLink} ${isCollapsed ? styles.backLinkCollapsed : ''}`}
          title={t.organizer.dashboardTitle}
          aria-label={t.organizer.dashboardTitle}
          onClick={onCloseMobile}
        >
          <FontAwesomeIcon icon={faArrowLeft} fixedWidth aria-hidden="true" />
          {!isCollapsed && <span>{t.organizer.dashboardTitle}</span>}
        </Link>

        {!isMobileDrawer && (
          <button
            type="button"
            className={styles.collapseBtn}
            aria-label={
              isCollapsed
                ? t.organizer.railExpandLabel
                : t.organizer.railCollapseLabel
            }
            title={
              isCollapsed
                ? t.organizer.railExpandLabel
                : t.organizer.railCollapseLabel
            }
            aria-expanded={!isCollapsed}
            onClick={onToggleCollapsed}
          >
            <FontAwesomeIcon
              icon={isCollapsed ? faAnglesRight : faAnglesLeft}
              fixedWidth
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <div className={styles.section}>
        {!isCollapsed && (
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionHeading}>
              {t.organizer.railEventHeading}
            </h2>
          </div>
        )}
        <ul className={styles.navList}>
          {sectionItems.map((item) => {
            const isActive = !activeTournamentId && activeSection === item.id;
            const className = `${styles.navItem} ${
              isActive ? styles.navItemActive : ''
            } ${isCollapsed ? styles.navItemCollapsed : ''}`;
            const accessibleTitle =
              item.count !== undefined
                ? `${item.label} (${item.count})`
                : item.label;
            const content = (
              <>
                <span className={styles.itemMain}>
                  <FontAwesomeIcon
                    icon={item.icon}
                    fixedWidth
                    className={styles.itemIcon}
                    aria-hidden="true"
                  />
                  {!isCollapsed && (
                    <span className={styles.itemLabel}>{item.label}</span>
                  )}
                </span>
                {!isCollapsed && item.count !== undefined && (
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
                    title={isCollapsed ? accessibleTitle : undefined}
                    aria-label={isCollapsed ? accessibleTitle : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      onSelectSection(item.id);
                      onCloseMobile();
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
                    title={isCollapsed ? accessibleTitle : undefined}
                    aria-label={isCollapsed ? accessibleTitle : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={onCloseMobile}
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
        {!isCollapsed ? (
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
                onClick={onCloseMobile}
              >
                <FontAwesomeIcon icon={faPlus} fixedWidth aria-hidden="true" />
              </Link>
            )}
          </div>
        ) : (
          !event.published && (
            <div className={styles.collapsedAddRow}>
              <Link
                to={`/organizer/events/${event.id}/tournaments/new`}
                className={styles.addTournamentLink}
                title={t.organizer.addTournamentBtn}
                aria-label={t.organizer.addTournamentBtn}
                onClick={onCloseMobile}
              >
                <FontAwesomeIcon icon={faPlus} fixedWidth aria-hidden="true" />
              </Link>
            </div>
          )
        )}

        {event.tournaments.length === 0 ? (
          !isCollapsed && (
            <div className={styles.emptyHint}>
              <Text size="xs" tone="subtle">
                {t.organizer.wizard.emptyTournamentsTitle}
              </Text>
            </div>
          )
        ) : (
          <ul className={styles.navList}>
            {event.tournaments.map((tour) => {
              const isActive = activeTournamentId === tour.id;
              const label = formatTournamentLabel(tour, t);
              const fullTitle = `${label} (${tour.confirmedTeamsCount}/${tour.maxTeams})`;
              return (
                <li key={tour.id}>
                  <Link
                    to={`/organizer/events/${event.id}/tournaments/${tour.id}`}
                    className={`${styles.navItem} ${
                      isActive ? styles.navItemActive : ''
                    } ${isCollapsed ? styles.navItemCollapsed : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={isCollapsed ? fullTitle : undefined}
                    title={isCollapsed ? fullTitle : label}
                    onClick={onCloseMobile}
                  >
                    <span className={styles.itemMain}>
                      <FontAwesomeIcon
                        icon={faFutbol}
                        fixedWidth
                        className={styles.itemIcon}
                        aria-hidden="true"
                      />
                      {!isCollapsed && (
                        <span className={styles.itemLabel}>{label}</span>
                      )}
                    </span>
                    {!isCollapsed && (
                      <span className={styles.capacity}>
                        {tour.confirmedTeamsCount}/{tour.maxTeams}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </nav>
  );
}
