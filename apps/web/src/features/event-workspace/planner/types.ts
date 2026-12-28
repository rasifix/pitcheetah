import type { DragEvent } from 'react';
import type { TournamentRuleTemplate } from '@pitcheetah/shared/domain/types';
import type { CreateTournamentInput } from '../../../api/types';

export interface PlannerDraftItem extends CreateTournamentInput {
  id: string;
  locked?: boolean;
}

export interface PlannerWindowConfig {
  startDate: string;
  endDate: string;
  days?: string[];
  onChangeDays?: (nextDays: string[]) => void | Promise<boolean>;
  dayStartTime?: string;
  dayEndTime?: string;
  onChangeDayWindow?: (nextStart: string, nextEnd: string) => void;
}

export interface EventSchedulePlannerProps {
  scheduleWindow: PlannerWindowConfig;
  items: PlannerDraftItem[];
  onUpdateItem: (id: string, next: CreateTournamentInput) => void | Promise<boolean>;
  onAddAnother?: () => void;
  ruleTemplates?: TournamentRuleTemplate[];
}
export interface DragPreviewState {
  date: string;
  startMinutes: number;
  durationMinutes: number;
}

export interface PlannerActions {
  getDisplayName: (item: CreateTournamentInput) => string;
  openEditModal: (item: PlannerDraftItem) => void;
  handleUnschedule: (item: PlannerDraftItem) => void;
  handleNudge: (item: PlannerDraftItem, deltaMinutes: number) => void;
  handlePlaceOnDay: (item: PlannerDraftItem, date: string) => void;
}

export interface PlannerDragController {
  dragging: { id: string; grabOffsetMinutes: number } | null;
  dragPreview: DragPreviewState | null;
  setDragPreview: (preview: DragPreviewState | null) => void;
  trayDragOver: boolean;
  setTrayDragOver: (over: boolean) => void;
  handleDragStartItem: (
    e: DragEvent<HTMLElement>,
    item: PlannerDraftItem,
    fromPlaced: boolean,
  ) => void;
  handleDragEnd: () => void;
  handleDayDragOver: (e: DragEvent<HTMLDivElement>, date: string) => void;
  handleDayDrop: (e: DragEvent<HTMLDivElement>, date: string) => void;
  handleTrayDragOver: (e: DragEvent<HTMLDivElement>) => void;
  handleTrayDrop: (e: DragEvent<HTMLDivElement>) => void;
}
