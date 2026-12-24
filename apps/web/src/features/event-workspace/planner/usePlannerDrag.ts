import { useState } from 'react';
import type { DragEvent } from 'react';
import {
  calculateTournamentDurationMinutes,
  formatTimeMinutes,
} from '@pitcheetah/shared/domain/planner';
import type {
  PlannerDraftItem,
  EventSchedulePlannerProps,
  PlannerActions,
  DragPreviewState,
} from './types';
import { PX_PER_MINUTE, pointerStart } from './timeline';
import { tournamentFields } from './plannerItems';

interface DragPayload {
  id: string;
  grabOffsetMinutes: number;
}

export function usePlannerDrag(
  items: PlannerDraftItem[],
  dayStartMin: number,
  onUpdateItem: EventSchedulePlannerProps['onUpdateItem'],
  handleUnschedule: PlannerActions['handleUnschedule'],
) {
  const [dragging, setDragging] = useState<DragPayload | null>(null);
  const [dragPreview, setDragPreview] = useState<DragPreviewState | null>(null);
  const [trayDragOver, setTrayDragOver] = useState(false);
  const handleDragStartItem = (
    e: DragEvent<HTMLElement>,
    item: PlannerDraftItem,
    fromPlaced: boolean,
  ) => {
    if (item.locked) {
      e.preventDefault();
      return;
    }
    let grabOffsetMinutes = 0;
    if (fromPlaced) {
      const rect = e.currentTarget.getBoundingClientRect();
      const offsetY = Math.max(0, e.clientY - rect.top);
      grabOffsetMinutes = offsetY / PX_PER_MINUTE;
    }
    setDragging({ id: item.id, grabOffsetMinutes });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', item.id);
  };

  const handleDragEnd = () => {
    setDragging(null);
    setDragPreview(null);
    setTrayDragOver(false);
  };

  const computeSnappedStartFromPointer = (
    e: DragEvent<HTMLDivElement>,
    grabOffsetMin: number,
  ): number => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relY = e.clientY - rect.top;
    return pointerStart(relY, grabOffsetMin, dayStartMin);
  };
  const handleDayDragOver = (e: DragEvent<HTMLDivElement>, date: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const draggedId = dragging?.id;
    const item = draggedId ? items.find((i) => i.id === draggedId) : undefined;
    if (!item || item.locked) return;

    const startMinutes = computeSnappedStartFromPointer(
      e,
      dragging?.grabOffsetMinutes ?? 0,
    );
    const durationMinutes = calculateTournamentDurationMinutes(item);
    setDragPreview({ date, startMinutes, durationMinutes });
  };

  const handleDayDrop = (e: DragEvent<HTMLDivElement>, date: string) => {
    e.preventDefault();
    const draggedId = dragging?.id || e.dataTransfer.getData('text/plain');
    const item = items.find((i) => i.id === draggedId);
    if (!item || item.locked) {
      handleDragEnd();
      return;
    }
    const startMinutes = computeSnappedStartFromPointer(
      e,
      dragging?.grabOffsetMinutes ?? 0,
    );
    onUpdateItem(item.id, {
      ...tournamentFields(item),
      date,
      startTime: formatTimeMinutes(startMinutes),
    });
    handleDragEnd();
  };

  const handleTrayDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setTrayDragOver(true);
    setDragPreview(null);
  };

  const handleTrayDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const draggedId = dragging?.id || e.dataTransfer.getData('text/plain');
    const item = items.find((i) => i.id === draggedId);
    if (item && !item.locked) {
      handleUnschedule(item);
    }
    handleDragEnd();
  };

  return {
    dragging,
    dragPreview,
    setDragPreview,
    trayDragOver,
    setTrayDragOver,
    handleDragStartItem,
    handleDragEnd,
    handleDayDragOver,
    handleDayDrop,
    handleTrayDragOver,
    handleTrayDrop,
  };
}
export type PlannerDrag = ReturnType<typeof usePlannerDrag>;
