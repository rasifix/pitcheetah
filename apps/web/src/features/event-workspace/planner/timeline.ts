import {
  type EvaluatedDaySchedule,
  PLANNER_SNAP_MINUTES,
  snapTimeMinutes,
} from '@pitcheetah/shared/domain/planner';
import type { DragPreviewState } from './types';

export const PX_PER_MINUTE = 1.15;
export function clampStart(minutes: number, dayStartMin: number) {
  return Math.max(dayStartMin, Math.min(23 * 60 + 30, minutes));
}
export function pointerStart(
  relY: number,
  grabOffsetMin: number,
  dayStartMin: number,
) {
  const rawMin = dayStartMin + relY / PX_PER_MINUTE - grabOffsetMin;
  const snapped = snapTimeMinutes(rawMin, PLANNER_SNAP_MINUTES);
  return clampStart(snapped, dayStartMin);
}
export function trackLayout(
  dayEvaluations: EvaluatedDaySchedule[],
  dayStartMin: number,
  dayEndMin: number,
  dragPreview: DragPreviewState | null,
) {
  const baseAvailableMin = dayEndMin - dayStartMin;
  let maxEnd = dayEndMin;
  for (const day of dayEvaluations) {
    for (const pl of day.placements) {
      if (pl.endMinutes > maxEnd) maxEnd = pl.endMinutes;
    }
  }
  if (dragPreview) {
    const ghostEnd = dragPreview.startMinutes + dragPreview.durationMinutes;
    if (ghostEnd > maxEnd) maxEnd = ghostEnd;
  }
  const overflowExtraMin = Math.max(0, maxEnd - dayEndMin);
  const totalTrackHeightPx = Math.round(
    (baseAvailableMin + overflowExtraMin + (overflowExtraMin > 0 ? 15 : 0)) *
      PX_PER_MINUTE,
  );
  const baseTrackHeightPx = Math.round(baseAvailableMin * PX_PER_MINUTE);

  const firstHour = Math.ceil(dayStartMin / 60);
  const lastHour = Math.floor((dayEndMin + overflowExtraMin) / 60);
  const ticks: number[] = [];
  for (let h = firstHour; h <= lastHour; h++) {
    ticks.push(h * 60);
  }

  return {
    overflowExtraMin,
    totalTrackHeightPx,
    baseTrackHeightPx,
    hourTicks: ticks,
  };
}
