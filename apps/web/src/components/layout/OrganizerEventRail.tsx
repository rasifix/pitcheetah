import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  faCalendarDays,
  faClipboardList,
  faClockRotateLeft,
  faGaugeHigh,
  faGear,
  faKey,
  faPeopleGroup,
  faScaleBalanced,
  faSquarePollVertical,
} from '@fortawesome/free-solid-svg-icons';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import type { OrganizerEventDetailDto } from '../../api/types';
import { formatTournamentLabel } from '../domain/formatHelpers';
import { useI18n } from '../../i18n/I18nContext';
import { WorkspaceSidebarLayout } from '../ui';
import {
  OrganizerEventRailNav,
  type OrganizerEventSection,
  type RailSectionItem,
} from './OrganizerEventRailNav';

export type { OrganizerEventSection };

const RAIL_COLLAPSED_STORAGE_KEY = 'pitcheetah_organizer_rail_collapsed';

function readCollapsedPreference(): boolean {
  try {
    return window.localStorage.getItem(RAIL_COLLAPSED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export interface OrganizerEventRailProps {
  event: OrganizerEventDetailDto;
  activeSection?: OrganizerEventSection;
  activeTournamentId?: string;
  onSelectSection?: (section: OrganizerEventSection) => void;
  children: ReactNode;
}

export function OrganizerEventRail({
  event,
  activeSection,
  activeTournamentId,
  onSelectSection,
  children,
}: OrganizerEventRailProps) {
  const { t } = useI18n();
  const [collapsed, setCollapsed] = useState<boolean>(readCollapsedPreference);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      window.localStorage.setItem(RAIL_COLLAPSED_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // storage unavailable
    }
  };

  const unscheduledCount = event.tournaments.filter(
    (tour) => !isTournamentScheduled(tour),
  ).length;
  const pendingRegistrationsCount = event.tournaments.reduce(
    (sum, tour) => sum + (tour.pendingRegistrationsCount ?? 0),
    0,
  );

  const sectionItems: RailSectionItem[] = [
    { id: 'overview', label: t.organizer.wsTabOverview, icon: faGaugeHigh },
    {
      id: 'planner',
      label: t.fields.planner,
      icon: faCalendarDays,
      count: unscheduledCount > 0 ? unscheduledCount : undefined,
    },
    {
      id: 'registrations',
      label: t.fields.registrations,
      icon: faClipboardList,
      count: pendingRegistrationsCount > 0 ? pendingRegistrationsCount : undefined,
      highlight: pendingRegistrationsCount > 0,
    },
    {
      id: 'shifts',
      label: t.organizer.wsTabShifts,
      icon: faPeopleGroup,
      count:
        event.shiftSummary && event.shiftSummary.openSlots > 0
          ? event.shiftSummary.openSlots
          : undefined,
    },
    {
      id: 'regulations',
      label: t.organizer.wsTabRegulations,
      icon: faScaleBalanced,
    },
    { id: 'activity', label: t.fields.activityLog, icon: faClockRotateLeft },
    { id: 'survey', label: t.organizer.wsTabSurvey, icon: faSquarePollVertical },
    { id: 'settings', label: t.organizer.wsTabSettings, icon: faGear },
    { id: 'access', label: t.organizer.wsTabAccess, icon: faKey },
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

  return (
    <WorkspaceSidebarLayout
      collapsed={collapsed}
      activeLabel={activeLabel}
      mobileNavTitle={event.name}
      mobileToggleLabel={t.organizer.railMobileToggle}
      mobileCloseLabel={t.actions.close}
      renderSidebar={(closeMobile, isMobileDrawer = false) => (
        <OrganizerEventRailNav
          config={{
            event,
            sectionItems,
            activeSection,
            activeTournamentId,
            isCollapsed: !isMobileDrawer && collapsed,
            isMobileDrawer,
          }}
          actions={{
            onSelectSection,
            onToggleCollapsed: toggleCollapsed,
            onCloseMobile: closeMobile,
          }}
        />
      )}
    >
      {children}
    </WorkspaceSidebarLayout>
  );
}
