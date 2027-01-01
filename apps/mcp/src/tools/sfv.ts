import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  ALL_SFV_CATEGORIES,
  checkSfvPlayerAge,
  findSwissClubs,
  getSfvAllowedBirthYears,
  getSfvSeason,
} from '@pitcheetah/shared';
import { z } from 'zod';
import {
  READ_ONLY_ANNOTATIONS,
  isoDateSchema,
  sfvCategorySchema,
  toolError,
  toolJson,
} from './common.js';
import type { McpToolDeps } from './common.js';

export function registerSfvReferenceTools(
  server: McpServer,
  deps: McpToolDeps,
): void {
  const getNow = () => deps.now?.() ?? new Date();

  server.registerTool(
    'lookup_swiss_club',
    {
      title: 'Lookup Swiss Football Club & Regionalverband',
      description:
        'Look up Swiss football clubs from the official SFV club directory to resolve their SFV club number and normalized SFV Regional Association code (Regionalverband) for use with search_tournaments.',
      inputSchema: {
        query: z
          .string()
          .trim()
          .min(1)
          .max(120)
          .describe('Club name or partial club name (e.g. "FC Winterthur", "Baden").'),
        limit: z
          .number()
          .int()
          .min(1)
          .max(25)
          .default(10)
          .describe('Maximum number of clubs to return (default 10, max 25).'),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      try {
        const clubs = await findSwissClubs(args.query, args.limit);
        return toolJson({
          query: args.query,
          count: clubs.length,
          clubs: clubs.map((club) => ({
            name: club.name,
            sfvClubNumber: club.sfvClubNumber,
            regionalAssociation: club.regionalAssociation,
            associationName: club.sourceRegionalAssociation,
            ...(club.clubUrl ? { clubUrl: club.clubUrl } : {}),
          })),
        });
      } catch (err) {
        return toolError(err);
      }
    },
  );

  server.registerTool(
    'get_sfv_category_eligibility',
    {
      title: 'Get SFV Youth Category Birth-Year Eligibility',
      description:
        'Calculate official SFV (Swiss Football Association) youth category birth-year eligibility for a given date/season (July 1 – June 30). Pass sfvCategory to see allowed birth years, birthYear to see all eligible categories, both to check a specific pairing, or neither for the full season table.',
      inputSchema: {
        date: isoDateSchema
          .optional()
          .describe(
            'Reference tournament date in YYYY-MM-DD format (determines the SFV season July 1 – June 30; defaults to today).',
          ),
        sfvCategory: sfvCategorySchema
          .optional()
          .describe(
            'Optional official SFV category (e.g. JUNIOREN_D7, JUNIOREN_E, JUNIORINNEN_FF11).',
          ),
        birthYear: z
          .number()
          .int()
          .min(1990)
          .max(2035)
          .optional()
          .describe('Optional player birth year (e.g. 2016) to check eligibility.'),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      try {
        const effectiveDate =
          args.date ?? getNow().toISOString().slice(0, 10);
        const season = getSfvSeason(effectiveDate);

        if (args.sfvCategory && args.birthYear !== undefined) {
          const allowed = getSfvAllowedBirthYears(
            args.sfvCategory,
            effectiveDate,
          );
          const status = checkSfvPlayerAge(
            args.sfvCategory,
            `${args.birthYear}-01-01`,
            effectiveDate,
          );
          return toolJson({
            referenceDate: effectiveDate,
            season,
            sfvCategory: args.sfvCategory,
            birthYear: args.birthYear,
            status,
            isEligible:
              status === 'ELIGIBLE' || status === 'YOUNGER_PLAYING_UP',
            allowedBirthYears: allowed,
          });
        }

        if (args.sfvCategory) {
          return toolJson({
            referenceDate: effectiveDate,
            season,
            sfvCategory: args.sfvCategory,
            allowedBirthYears: getSfvAllowedBirthYears(
              args.sfvCategory,
              effectiveDate,
            ),
          });
        }

        if (args.birthYear !== undefined) {
          const dob = `${args.birthYear}-01-01`;
          const regularCategories = [];
          const playingUpCategories = [];

          for (const category of ALL_SFV_CATEGORIES) {
            const status = checkSfvPlayerAge(category, dob, effectiveDate);
            if (status === 'ELIGIBLE') {
              regularCategories.push({
                sfvCategory: category,
                allowedBirthYears: getSfvAllowedBirthYears(
                  category,
                  effectiveDate,
                ),
              });
            } else if (status === 'YOUNGER_PLAYING_UP') {
              playingUpCategories.push({
                sfvCategory: category,
                allowedBirthYears: getSfvAllowedBirthYears(
                  category,
                  effectiveDate,
                ),
              });
            }
          }

          return toolJson({
            referenceDate: effectiveDate,
            season,
            birthYear: args.birthYear,
            regularCategories,
            playingUpCategories,
          });
        }

        return toolJson({
          referenceDate: effectiveDate,
          season,
          categories: ALL_SFV_CATEGORIES.map((category) => ({
            sfvCategory: category,
            allowedBirthYears: getSfvAllowedBirthYears(category, effectiveDate),
          })),
        });
      } catch (err) {
        return toolError(err);
      }
    },
  );
}
