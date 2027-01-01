import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  MAX_TEAM_PRESENCE_MINUTES,
  MIN_TEAM_PLAYTIME_MINUTES,
  calculateTournamentDurationMinutes,
  evaluateDaySchedule,
  evaluateTournamentTimeGuidelines,
  findNextAvailableSlotOnDay,
  formatTimeMinutes,
  getRecommendedGroupCount,
  getValidGroupCounts,
  getValidPlayingModes,
  normalizeTournamentDays,
  parseTimeMinutes,
} from '@pitcheetah/shared';
import type { PlannerTournamentItem, PlayingMode } from '@pitcheetah/shared';
import { z } from 'zod';
import {
  READ_ONLY_ANNOTATIONS,
  isoDateSchema,
  sfvCategorySchema,
  strengthLevelSchema,
  toolError,
  toolJson,
} from './common.js';

const hhmmSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Expected time in HH:MM format');

const playingModeSchema = z.enum([
  'GROUP_ONLY',
  'GROUP_AND_PLACEMENT',
  'GROUP_AND_KNOCKOUT',
  'GROUP_AND_KNOCKOUT_PLACEMENT',
] as [PlayingMode, ...PlayingMode[]]);

const plannedTournamentInputSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .optional()
    .describe('Optional display label for this proposed tournament.'),
  sfvCategory: sfvCategorySchema,
  strengthLevels: z
    .array(strengthLevelSchema)
    .min(1)
    .max(4)
    .default(['OPEN']),
  maxTeams: z.number().int().min(2).max(16),
  groupCount: z.number().int().min(1).max(4).optional(),
  fieldCount: z.number().int().min(1).max(8).default(2),
  playingMode: playingModeSchema.default('GROUP_ONLY'),
  includeLowerPlacementGames: z.boolean().default(false),
  playTimeMinutes: z.number().int().min(5).max(30).default(10),
  pauseMinutes: z.number().int().min(1).max(15).default(2),
  minPlayTimeMinutesTarget: z
    .number()
    .int()
    .min(10)
    .max(240)
    .default(MIN_TEAM_PLAYTIME_MINUTES)
    .describe('Target minimum total playing time per team in minutes (default 50).'),
  maxPresenceTimeMinutesTarget: z
    .number()
    .int()
    .min(30)
    .max(480)
    .default(MAX_TEAM_PRESENCE_MINUTES)
    .describe('Target maximum venue presence time per team in minutes (default 180).'),
  preferredDay: isoDateSchema.optional(),
  preferredStartTime: hhmmSchema.optional(),
});

export function registerPlannerTools(server: McpServer): void {
  server.registerTool(
    'plan_event_schedule',
    {
      title: 'Simulate & Pack Multi-Tournament Event Schedule',
      description:
        'Pure in-process Pitcheetah schedule planner & validator (zero database writes). Computes exact tournament durations, per-team playing time and venue presence time, validates SFV group counts and playing modes, packs sequential non-overlapping slots across tournamentDays within dayStartTime..dayEndTime, and flags any overflows or play/presence-time guideline issues.',
      inputSchema: {
        tournamentDays: z
          .array(isoDateSchema)
          .min(1)
          .max(14)
          .describe('Discrete event dates in YYYY-MM-DD format (e.g. ["2028-01-15", "2028-01-16"]).'),
        dayStartTime: hhmmSchema
          .default('08:00')
          .describe('Earliest allowed kickoff time (default "08:00").'),
        dayEndTime: hhmmSchema
          .default('19:00')
          .describe('Latest allowed final whistle time (default "19:00").'),
        bufferMinutesBetweenTournaments: z
          .number()
          .int()
          .min(0)
          .max(60)
          .default(15)
          .describe('Buffer minutes between consecutive tournaments on the same day (default 15).'),
        tournaments: z
          .array(plannedTournamentInputSchema)
          .min(1)
          .max(24)
          .describe('List of proposed tournaments to validate and pack across the event days.'),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      try {
        const days = normalizeTournamentDays(args.tournamentDays);
        if (days.length === 0) {
          throw new Error('At least one valid YYYY-MM-DD date is required.');
        }

        const dayStartMin = parseTimeMinutes(args.dayStartTime);
        const dayEndMin = parseTimeMinutes(args.dayEndTime);
        if (dayEndMin <= dayStartMin + 30) {
          throw new Error(
            'dayEndTime must be at least 30 minutes after dayStartTime.',
          );
        }

        const placedItems: PlannerTournamentItem[] = [];
        const dayCursors = new Map<string, number>(
          days.map((d) => [d, dayStartMin]),
        );

        const plannedResults = args.tournaments.map((input, idx) => {
          const id = `plan_${idx + 1}`;
          const validGroups = getValidGroupCounts(input.maxTeams);
          const groupCount =
            input.groupCount !== undefined &&
            validGroups.includes(input.groupCount)
              ? input.groupCount
              : getRecommendedGroupCount(input.maxTeams);

          const groupCountAdjusted =
            input.groupCount !== undefined && input.groupCount !== groupCount;

          const validModes = getValidPlayingModes(groupCount);
          const playingMode = validModes.includes(input.playingMode)
            ? input.playingMode
            : validModes[0]!;
          const playingModeAdjusted = playingMode !== input.playingMode;

          const durationMinutes = calculateTournamentDurationMinutes({
            id,
            maxTeams: input.maxTeams,
            groupCount,
            fieldCount: input.fieldCount,
            playingMode,
            includeLowerPlacementGames: input.includeLowerPlacementGames,
            playTimeMinutes: input.playTimeMinutes,
            pauseMinutes: input.pauseMinutes,
          });

          const guidelines = evaluateTournamentTimeGuidelines({
            id,
            startTime: args.dayStartTime,
            maxTeams: input.maxTeams,
            groupCount,
            fieldCount: input.fieldCount,
            playingMode,
            includeLowerPlacementGames: input.includeLowerPlacementGames,
            playTimeMinutes: input.playTimeMinutes,
            pauseMinutes: input.pauseMinutes,
          });

          // Choose placement: respect preferredDay / preferredStartTime when provided,
          // otherwise greedily pack into the day with earliest slot that fits within dayEndMin.
          let chosenDay: string | undefined;
          let chosenStartMin: number | undefined;
          let fitsInWindow = true;

          if (input.preferredDay && days.includes(input.preferredDay)) {
            chosenDay = input.preferredDay;
            if (input.preferredStartTime) {
              chosenStartMin = parseTimeMinutes(input.preferredStartTime);
            } else {
              const nextSlot = findNextAvailableSlotOnDay(
                chosenDay,
                durationMinutes,
                placedItems,
                args.dayStartTime,
                args.dayEndTime,
              );
              chosenStartMin = Math.max(
                parseTimeMinutes(nextSlot),
                dayCursors.get(chosenDay) ?? dayStartMin,
              );
            }
            fitsInWindow =
              chosenStartMin >= dayStartMin &&
              chosenStartMin + durationMinutes <= dayEndMin;
          } else {
            // Find day where tournament fits cleanly inside dayStartTime..dayEndTime
            for (const day of days) {
              const cursor = dayCursors.get(day) ?? dayStartMin;
              if (cursor + durationMinutes <= dayEndMin) {
                chosenDay = day;
                chosenStartMin = cursor;
                break;
              }
            }
            if (!chosenDay || chosenStartMin === undefined) {
              // Fall back to the day with the earliest cursor (marks overflow)
              fitsInWindow = false;
              let bestDay = days[0]!;
              let bestCursor = dayCursors.get(bestDay) ?? dayStartMin;
              for (const day of days) {
                const cursor = dayCursors.get(day) ?? dayStartMin;
                if (cursor < bestCursor) {
                  bestDay = day;
                  bestCursor = cursor;
                }
              }
              chosenDay = bestDay;
              chosenStartMin = bestCursor;
            }
          }

          const endMin = chosenStartMin + durationMinutes;
          const nextAvailable =
            Math.ceil(
              (endMin + args.bufferMinutesBetweenTournaments) / 15,
            ) * 15;
          dayCursors.set(
            chosenDay,
            Math.max(dayCursors.get(chosenDay) ?? dayStartMin, nextAvailable),
          );

          const startTime = formatTimeMinutes(chosenStartMin);
          const endTime = formatTimeMinutes(endMin);

          placedItems.push({
            id,
            date: chosenDay,
            startTime,
            maxTeams: input.maxTeams,
            groupCount,
            fieldCount: input.fieldCount,
            playingMode,
            includeLowerPlacementGames: input.includeLowerPlacementGames,
            playTimeMinutes: input.playTimeMinutes,
            pauseMinutes: input.pauseMinutes,
          });

          const warnings: string[] = [];
          if (groupCountAdjusted) {
            warnings.push(
              `Adjusted groupCount from ${input.groupCount} to ${groupCount} (valid options for ${input.maxTeams} teams: ${validGroups.join(', ')}).`,
            );
          }
          if (playingModeAdjusted) {
            warnings.push(
              `Adjusted playingMode from ${input.playingMode} to ${playingMode} for ${groupCount} group(s).`,
            );
          }
          if (guidelines.minPlayTimeMinutes < input.minPlayTimeMinutesTarget) {
            warnings.push(
              `Minimum play time per team (${guidelines.minPlayTimeMinutes} min across ${guidelines.minMatchesPerTeam} matches) is below target (${input.minPlayTimeMinutesTarget} min). Consider increasing playTimeMinutes or teams per group.`,
            );
          }
          if (
            guidelines.maxPresenceMinutes > input.maxPresenceTimeMinutesTarget
          ) {
            warnings.push(
              `Maximum venue presence per team (${guidelines.maxPresenceMinutes} min) exceeds target (${input.maxPresenceTimeMinutesTarget} min). Consider more fields, fewer teams per group, or shorter pauseMinutes.`,
            );
          }
          if (!fitsInWindow) {
            warnings.push(
              `Overflows operating window ${args.dayStartTime}–${args.dayEndTime} (ends at ${endTime}).`,
            );
          }

          return {
            index: idx,
            label: input.label ?? `${input.sfvCategory} #${idx + 1}`,
            sfvCategory: input.sfvCategory,
            strengthLevels: input.strengthLevels,
            date: chosenDay,
            startTime,
            endTime,
            durationMinutes,
            maxTeams: input.maxTeams,
            groupCount,
            validGroupCounts: validGroups,
            fieldCount: input.fieldCount,
            playingMode,
            includeLowerPlacementGames: input.includeLowerPlacementGames,
            playTimeMinutes: input.playTimeMinutes,
            pauseMinutes: input.pauseMinutes,
            minMatchesPerTeam: guidelines.minMatchesPerTeam,
            minPlayTimeMinutesPerTeam: guidelines.minPlayTimeMinutes,
            maxPresenceMinutesPerTeam: guidelines.maxPresenceMinutes,
            meetsPlayTimeTarget:
              guidelines.minPlayTimeMinutes >= input.minPlayTimeMinutesTarget,
            meetsPresenceTarget:
              guidelines.maxPresenceMinutes <=
              input.maxPresenceTimeMinutesTarget,
            fitsInOperatingWindow: fitsInWindow,
            warnings,
          };
        });

        const daySummaries = days.map((date) => {
          const evaluated = evaluateDaySchedule(
            date,
            placedItems,
            args.dayStartTime,
            args.dayEndTime,
          );
          return {
            date,
            dayStartTime: args.dayStartTime,
            dayEndTime: args.dayEndTime,
            tournamentsCount: evaluated.placements.length,
            usedMinutes: evaluated.usedMinutes,
            freeMinutes: evaluated.freeMinutes,
            hasOverlap: evaluated.hasOverlap,
            hasOverflow: evaluated.hasOverflow,
          };
        });

        const allFit =
          daySummaries.every((d) => !d.hasOverlap && !d.hasOverflow) &&
          plannedResults.every((r) => r.fitsInOperatingWindow);
        const allGuidelinesMet = plannedResults.every(
          (r) => r.meetsPlayTimeTarget && r.meetsPresenceTarget,
        );

        return toolJson({
          allTournamentsFit: allFit,
          allGuidelinesMet,
          dayWindow: {
            startTime: args.dayStartTime,
            endTime: args.dayEndTime,
          },
          days: daySummaries,
          tournaments: plannedResults,
        });
      } catch (err) {
        return toolError(err);
      }
    },
  );
}
