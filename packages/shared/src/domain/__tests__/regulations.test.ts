import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  BUILTIN_TEMPLATE_IDS,
  createEventRegulationsFromTemplate,
  createTournamentRulesFromTemplate,
  groupPublicTournamentRules,
  localizeEventRuleTemplate,
  localizeTournamentRuleTemplate,
  normalizeEventRegulations,
  normalizeTournamentRules,
  resolveTournamentRules,
  toPublicEventRegulations,
  toPublicTournamentRules,
} from '../regulations';
import {
  rawEventRuleTemplateSchema,
  rawTournamentRuleTemplateSchema,
} from '../../schemas/events';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES_ROOT = path.resolve(__dirname, '../../../rule-templates');

function loadEventDefaultTemplate() {
  const raw = JSON.parse(
    fs.readFileSync(path.join(TEMPLATES_ROOT, 'event/default.json'), 'utf8'),
  );
  const parsed = rawEventRuleTemplateSchema.parse(raw);
  return localizeEventRuleTemplate(parsed, 'de');
}

function loadTournamentTemplates() {
  const dir = path.join(TEMPLATES_ROOT, 'tournaments');
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();
  return files.map((file) => {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    const parsed = rawTournamentRuleTemplateSchema.parse(raw);
    return localizeTournamentRuleTemplate(parsed, 'de');  });
}

describe('externalized rule templates & resolution engine', () => {
  it('validates all externalized JSON template files against Zod schemas', () => {
    const eventTpl = loadEventDefaultTemplate();
    expect(eventTpl.id).toBe('event-default');
    expect(eventTpl.entries.length).toBeGreaterThanOrEqual(14);
    const eventKeys = eventTpl.entries.map((e) => e.key);
    expect(eventKeys).toEqual(
      expect.arrayContaining([
        'shin_guards',
        'eligibility_and_roster',
        'fairplay',
        'spectators',
        'conduct_property_damage',
        'locker_rooms',
        'protests_and_final_decisions',
        'regulation_amendments',
      ]),
    );

    const templates = loadTournamentTemplates();
    const ids = templates.map((t) => t.id);
    expect(ids).toEqual([
      BUILTIN_TEMPLATE_IDS.INDOOR_HALL,
      BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL,
      BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR,
    ]);

    const futsal = templates.find(
      (t) => t.id === BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL,
    )!;
    const goalZone = futsal.rules.find((r) => r.key === 'goal_scoring_zone')!;
    expect(goalZone.defaultOptionId).toBe('anywhere');
    const opponentHalfOpt = goalZone.options?.find(
      (o) => o.id === 'opponent_half_only',
    )!;
    expect(opponentHalfOpt.explanation).toContain('Eigentore');
    expect(opponentHalfOpt.explanation).toContain('gegnerischen Platzhälfte');
    expect(goalZone.options?.map((o) => o.id)).toEqual([
      'opponent_half_only',
      'anywhere',
    ]);

    // Shared (ruleKey, optionId) entries across templates must use identical wording
    // so cross-category rule deduplication never flags phrasing-only differences.
    const seenOptions = new Map<
      string,
      { templateId: string; title: string; summary: string; explanation: string }
    >();
    for (const tpl of templates) {
      for (const rule of tpl.rules) {
        if (rule.defaultOptionId && rule.options) {
          const defOpt = rule.options.find((o) => o.id === rule.defaultOptionId);
          expect(defOpt).toBeDefined();
          expect(rule.summary).toBe(defOpt!.summary);
          expect(rule.explanation).toBe(defOpt!.explanation);
        }
        for (const opt of rule.options ?? []) {
          const key = `${rule.key}:${opt.id}`;
          const prev = seenOptions.get(key);
          if (prev) {
            expect({
              key,
              title: rule.title,
              summary: opt.summary,
              explanation: opt.explanation,
            }).toEqual({
              key,
              title: prev.title,
              summary: prev.summary,
              explanation: prev.explanation,
            });
          } else {
            seenOptions.set(key, {
              templateId: tpl.id,
              title: rule.title,
              summary: opt.summary,
              explanation: opt.explanation,
            });
          }
        }
      }
    }

    // Rejects templates whose rules lack options or have a mismatched defaultOptionId
    expect(
      rawTournamentRuleTemplateSchema.safeParse({
        id: 'invalid-tpl',
        version: '1.0',
        name: { de: 'Ungültig' },
        defaultForfeitScore: { winner: 1, loser: 0 },
        rules: [
          {
            key: 'offside',
            title: { de: 'Abseits' },
            defaultOptionId: 'missing',
            options: [
              {
                id: 'no',
                summary: { de: 'Aufgehoben' },
                explanation: { de: 'Die Abseitsregel ist aufgehoben.' },
              },
            ],
          },
        ],
      }).success,
    ).toBe(false);
    expect(
      rawTournamentRuleTemplateSchema.safeParse({
        id: 'invalid-empty',
        version: '1.0',
        name: { de: 'Ungültig' },
        defaultForfeitScore: { winner: 1, loser: 0 },
        rules: [
          {
            key: 'offside',
            title: { de: 'Abseits' },
            defaultOptionId: 'no',
            options: [],
          },
        ],
      }).success,
    ).toBe(false);
  });

  it('applies SFV category defaults and tracks TEMPLATE / OVERRIDDEN / EXCLUDED / CUSTOM provenance', () => {
    const templates = loadTournamentTemplates();
    const futsal = templates.find(
      (t) => t.id === BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL,
    )!;

    const baseRules = createTournamentRulesFromTemplate(futsal);

    // Category defaults defined by the externalized template are applied (TEMPLATE or EXCLUDED when excluded: true)
    for (const catDefault of futsal.categoryDefaults ?? []) {
      const resolvedCat = resolveTournamentRules(
        baseRules,
        futsal,
        catDefault.categories[0],
      );
      const matchedRule = resolvedCat.rules.find(
        (r) => r.ruleKey === catDefault.ruleKey,
      )!;
      expect(matchedRule.provenance).toBe(
        catDefault.excluded ? 'EXCLUDED' : 'TEMPLATE',
      );
      if (catDefault.optionId) {
        expect(matchedRule.selectedOptionId).toBe(catDefault.optionId);
      }
      expect(resolvedCat.forfeitScoreOverridden).toBe(false);
    }

    // Re-enabling a category-excluded rule via { excluded: false } marks it OVERRIDDEN and exposes it publicly
    const pubGDefault = toPublicTournamentRules(baseRules, futsal, 'JUNIOREN_G');
    expect(
      pubGDefault.entries.some((e) => e.id === 'tpl_penalty_shootout'),
    ).toBe(false);
    const reEnabledG = {
      ...baseRules,
      overrides: [{ ruleKey: 'penalty_shootout', excluded: false }],
    };
    const resolvedReEnabled = resolveTournamentRules(
      reEnabledG,
      futsal,
      'JUNIOREN_G',
    );
    expect(
      resolvedReEnabled.rules.find((r) => r.ruleKey === 'penalty_shootout')
        ?.provenance,
    ).toBe('OVERRIDDEN');
    expect(
      toPublicTournamentRules(reEnabledG, futsal, 'JUNIOREN_G').entries.some(
        (e) => e.id === 'tpl_penalty_shootout',
      ),
    ).toBe(true);

    // Apply hybrid overrides: option switch, free-text explanation override, exclusion, forfeit override, and custom rule
    const customized = {
      ...baseRules,
      forfeitScore: { winner: 3, loser: 0 },
      overrides: [
        { ruleKey: 'goal_scoring_zone', optionId: 'opponent_half_only' },
        {
          ruleKey: 'goalkeeper_distribution',
          explanation: 'Eigene Erklärung zum Abstoss.',
        },
        { ruleKey: 'ceiling_hit', excluded: true },
      ],
      customRules: [
        {
          id: 'custom_1',
          title: 'Kumulierte Fouls',
          summary: 'Ab dem 5. Foul gibt es 9-m-Strafstoss',
          explanation: 'Detaillierte Erklärung zu den kumulierten Fouls.',
        },
      ],
    };

    const resolvedCustom = resolveTournamentRules(customized, futsal, 'JUNIOREN_E');
    expect(resolvedCustom.forfeitScoreOverridden).toBe(true);
    expect(
      resolvedCustom.rules.find((r) => r.ruleKey === 'goal_scoring_zone'),
    ).toMatchObject({
      provenance: 'OVERRIDDEN',
      selectedOptionId: 'opponent_half_only',
      summary: 'Nur aus gegnerischer Platzhälfte',
      });
    expect(
      resolvedCustom.rules.find((r) => r.ruleKey === 'goalkeeper_distribution'),
    ).toMatchObject({
      provenance: 'OVERRIDDEN',
      explanation: 'Eigene Erklärung zum Abstoss.',
      });
    expect(
      resolvedCustom.rules.find((r) => r.ruleKey === 'ceiling_hit')?.provenance,
    ).toBe('EXCLUDED');
    expect(
      resolvedCustom.rules.find((r) => r.id === 'custom_1')?.provenance,
    ).toBe('CUSTOM');

    // Public projection omits excluded rules and strips all provenance metadata
    const pub = toPublicTournamentRules(customized, futsal, 'JUNIOREN_E');
    expect(pub.forfeitScore).toEqual({ winner: 3, loser: 0 });
    expect(pub.entries.some((e) => e.id === 'tpl_ceiling_hit')).toBe(false);
    expect(pub.entries.some((e) => e.id === 'custom_1')).toBe(true);
    for (const entry of pub.entries) {
      expect(Object.keys(entry).every((k) => ['id', 'title', 'summary', 'explanation'].includes(k))).toBe(true);
    }  });

  it('filters disabled entries and strips templateKey in PublicEventRegulations', () => {
    const eventTpl = loadEventDefaultTemplate();
    const regs = createEventRegulationsFromTemplate(eventTpl);
    regs.entries[0].enabled = false;
    regs.entries.push({
      id: 'custom_ev_1',
      title: 'Parkplätze',
      explanation: 'Parkieren nur auf dem bezeichneten Schulhausplatz.',
      enabled: true,
      });
    regs.cancellationAddendum = 'Zusätzlicher Hinweis zur Abmeldung.';

    const pub = toPublicEventRegulations(regs);
    expect(pub.cancellationAddendum).toBe('Zusätzlicher Hinweis zur Abmeldung.');
    expect(pub.entries.some((e) => e.id === regs.entries[0].id)).toBe(false);
    expect(pub.entries.some((e) => e.id === 'custom_ev_1')).toBe(true);
    for (const entry of pub.entries) {
      expect('templateKey' in entry).toBe(false);
      expect('enabled' in entry).toBe(false);
    }  });

  it('normalizes legacy EventRegulations and TournamentRules seamlessly', () => {
    const eventTpl = loadEventDefaultTemplate();
    const templates = loadTournamentTemplates();

    const normalizedEv = normalizeEventRegulations(
      {
        shinGuardsMandatory: false,
        oneTeamPerPlayerInCategory: true,
        maxCoachesOnBench: 3,
        noSmokingInVenue: true,
        noFoodInPlayingArea: true,
        cancellationPolicyText: 'Abmeldung bis 14 Tage vor Turnierbeginn kostenlos.',
        liabilityDisclaimerText: 'Eigene Haftungsklausel.',
        awardsPolicyText: 'Medaillen für alle.',
        customNotes: 'Hallenordnung beachten.',
      },
      eventTpl,
    );
    expect(normalizedEv.cancellationAddendum).toBeUndefined();
    expect(
      normalizedEv.entries.find((e) => e.templateKey === 'shin_guards')?.enabled,
    ).toBe(false);
    expect(
      normalizedEv.entries.find((e) => e.templateKey === 'liability_insurance')
        ?.explanation,
    ).toBe('Eigene Haftungsklausel.');
    expect(
      normalizedEv.entries.find((e) => e.id === 'evt_custom_legacy')?.explanation,
    ).toBe('Hallenordnung beachten.');

    const normalizedTour = normalizeTournamentRules(
      {
        presetId: 'SFV_INDOOR_FUTSAL',
        offside: false,
        backPassRule: true,
        backPassMode: 'STANDARD',
        goalScoringZone: 'OPPONENT_HALF_ONLY',
        ceilingHit: 'INDIRECT_FREE_KICK_HALFWAY',
        forfeitScore: { winner: 2, loser: 0 },
        customNotes: 'Sonderregel lokal.',
      },
      templates,
      'JUNIOREN_E',
    );
    expect(normalizedTour.templateId).toBe(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL);
    expect(normalizedTour.forfeitScore).toEqual({ winner: 2, loser: 0 });
    expect(normalizedTour.overrides).toContainEqual({
      ruleKey: 'goal_scoring_zone',
      optionId: 'opponent_half_only',
      });
    expect(normalizedTour.overrides).toContainEqual({
      ruleKey: 'ceiling_hit',
      optionId: 'indirect_free_kick_halfway',
    });
    expect(normalizedTour.customRules).toHaveLength(1);

    // Legacy kinderfussball & sfv-indoor-hall templateIds normalize cleanly to the 3 canonical templates
    expect(
      normalizeTournamentRules(
        {
          templateId: 'kinderfussball',
          forfeitScore: { winner: 1, loser: 0 },
          overrides: [],
          customRules: [],
        },
        templates,
        'JUNIOREN_G',
      ).templateId,
    ).toBe(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL);
    expect(
      normalizeTournamentRules(
        {
          templateId: 'sfv-indoor-hall',
          forfeitScore: { winner: 1, loser: 0 },
          overrides: [],
          customRules: [],
        },
        templates,
        'JUNIOREN_E',
      ).templateId,
    ).toBe(BUILTIN_TEMPLATE_IDS.INDOOR_HALL);
  });

  it('deduplicates identical rules across categories and groups category-specific variants', () => {
    const templates = loadTournamentTemplates();
    const futsal = templates.find(
      (t) => t.id === BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL,
    )!;
    const hall = templates.find(
      (t) => t.id === BUILTIN_TEMPLATE_IDS.INDOOR_HALL,
    )!;
    const outdoor = templates.find(
      (t) => t.id === BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR,
    )!;

    // Empty
    expect(groupPublicTournamentRules([])).toEqual({
      mode: 'empty',
      differingExternalReferences: [],
      commonEntries: [],
      differingRules: [],
      differingForfeitScores: [],
    });

    // Single tournament
    const single = groupPublicTournamentRules([
      {
        id: 't1',
        label: 'Junioren E',
        rules: toPublicTournamentRules(
          createTournamentRulesFromTemplate(futsal),
          futsal,
          'JUNIOREN_E',
        ),
      },
    ]);
    expect(single.mode).toBe('single');
    expect(single.singleTournamentLabel).toBe('Junioren E');
    expect(single.commonEntries.length).toBe(futsal.rules.length);
    expect(single.differingRules).toEqual([]);

    // Multiple tournaments using indoor-hall with G1/G2 vs E/D7/D9 (3/5 strict majority for E/D7/D9):
    // Majority rules are promoted to commonEntries; ONLY collapsed "Junioren G" appears in differingRules,
    // and penalty_shootout (excluded for G1/G2) shows excludedTournamentLabels: ['Junioren G'].
    const hallBase = createTournamentRulesFromTemplate(hall);
    const majorityGrouped = groupPublicTournamentRules([
      {
        id: 'tg1',
        label: 'Junioren G · 1. Stärkeklasse',
        categoryKey: 'JUNIOREN_G',
        categoryLabel: 'Junioren G',
        rules: toPublicTournamentRules(hallBase, hall, 'JUNIOREN_G'),
      },
      {
        id: 'tg2',
        label: 'Junioren G · 2. Stärkeklasse',
        categoryKey: 'JUNIOREN_G',
        categoryLabel: 'Junioren G',
        rules: toPublicTournamentRules(hallBase, hall, 'JUNIOREN_G'),
      },
      {
        id: 'te',
        label: 'Junioren E · 1. Stärkeklasse',
        categoryKey: 'JUNIOREN_E',
        categoryLabel: 'Junioren E',
        rules: toPublicTournamentRules(hallBase, hall, 'JUNIOREN_E'),
      },
      {
        id: 'td7',
        label: 'Junioren D7 · 1. Stärkeklasse',
        categoryKey: 'JUNIOREN_D7',
        categoryLabel: 'Junioren D7',
        rules: toPublicTournamentRules(hallBase, hall, 'JUNIOREN_D7'),
      },
      {
        id: 'td9',
        label: 'Junioren D9 · 1. Stärkeklasse',
        categoryKey: 'JUNIOREN_D9',
        categoryLabel: 'Junioren D9',
        rules: toPublicTournamentRules(hallBase, hall, 'JUNIOREN_D9'),
      },
    ]);
    expect(majorityGrouped.mode).toBe('multi');
    expect(majorityGrouped.commonEntries.length).toBe(hall.rules.length);
    expect(
      majorityGrouped.commonEntries.find((e) => e.id === 'tpl_back_pass')?.summary,
    ).toBe('Standard-Rückpassregel');
    expect(
      majorityGrouped.commonEntries.find((e) => e.id === 'tpl_penalty_shootout')
        ?.excludedTournamentLabels,
    ).toEqual(['Junioren G']);
    expect(majorityGrouped.commonForfeitScore).toEqual({ winner: 1, loser: 0 });
    expect(majorityGrouped.differingForfeitScores).toEqual([]);
    const backPassDiff = majorityGrouped.differingRules.find(
      (r) => r.key === 'tpl_back_pass',
    )!;
    expect(
      backPassDiff.variants.map((v) => ({
        labels: v.tournamentLabels,
        summary: v.summary,
      })),
    ).toEqual([{ labels: ['Junioren G'], summary: 'Keine Rückpassregel' }]);

    // Partial SFV category split keeps individual strength-level labels (does NOT collapse)
    const futsalBase = createTournamentRulesFromTemplate(futsal);
    const partialCategorySplit = groupPublicTournamentRules([
      {
        id: 'tg1',
        label: 'Junioren G · 1. Stärkeklasse',
        categoryKey: 'JUNIOREN_G',
        categoryLabel: 'Junioren G',
        rules: toPublicTournamentRules(
          {
            ...futsalBase,
            overrides: [{ ruleKey: 'back_pass', optionId: 'none' }],
          },
          futsal,
          'JUNIOREN_G',
        ),
      },
      {
        id: 'tg2',
        label: 'Junioren G · 2. Stärkeklasse',
        categoryKey: 'JUNIOREN_G',
        categoryLabel: 'Junioren G',
        rules: toPublicTournamentRules(
          {
            ...futsalBase,
            overrides: [{ ruleKey: 'back_pass', optionId: 'standard' }],
          },
          futsal,
          'JUNIOREN_G',
        ),
      },
      {
        id: 'te',
        label: 'Junioren E · 1. Stärkeklasse',
        categoryKey: 'JUNIOREN_E',
        categoryLabel: 'Junioren E',
        rules: toPublicTournamentRules(futsalBase, futsal, 'JUNIOREN_E'),
      },
    ]);
    const partialBackPass = partialCategorySplit.differingRules.find(
      (r) => r.key === 'tpl_back_pass',
    )!;
    expect(partialBackPass.variants[0].tournamentLabels).toEqual([
      'Junioren G · 1. Stärkeklasse',
    ]);

    // Fully identical multi-tournament event yields zero differing rules
    const identical = groupPublicTournamentRules([
      {
        id: 'te1',
        label: 'Junioren E · 1. Stärkeklasse',
        categoryKey: 'JUNIOREN_E',
        categoryLabel: 'Junioren E',
        rules: toPublicTournamentRules(futsalBase, futsal, 'JUNIOREN_E'),
      },
      {
        id: 'te2',
        label: 'Junioren E · 2. Stärkeklasse',
        categoryKey: 'JUNIOREN_E',
        categoryLabel: 'Junioren E',
        rules: toPublicTournamentRules(futsalBase, futsal, 'JUNIOREN_E'),
      },
    ]);
    expect(identical.mode).toBe('multi');
    expect(identical.commonEntries.length).toBe(futsal.rules.length);
    expect(identical.differingRules).toEqual([]);
    expect(identical.differingForfeitScores).toEqual([]);

    // Mixed templates (Indoor Hall G + 2 Futsal + Outdoor C)
    const sharedCustom = {
      id: 'c_1',
      title: 'Ballgrösse Zusatz',
      explanation: 'Spielbälle werden gestellt.',
    };
    const mixed = groupPublicTournamentRules([
      {
        id: 'tk',
        label: 'Junioren G · offen',
        categoryKey: 'JUNIOREN_G',
        categoryLabel: 'Junioren G',
        rules: toPublicTournamentRules(
          {
            ...createTournamentRulesFromTemplate(hall, [sharedCustom]),
            forfeitScore: { winner: 3, loser: 0 },
          },
          hall,
          'JUNIOREN_G',
        ),
      },
      {
        id: 'ti1',
        label: 'Junioren D7 · 1. Stärkeklasse',
        categoryKey: 'JUNIOREN_D7',
        categoryLabel: 'Junioren D7',
        rules: toPublicTournamentRules(
          {
            ...createTournamentRulesFromTemplate(futsal, [
              { ...sharedCustom, id: 'c_different_id' },
            ]),
            forfeitScore: { winner: 1, loser: 0 },
          },
          futsal,
          'JUNIOREN_D7',
        ),
      },
      {
        id: 'ti2',
        label: 'Junioren D9 · 1. Stärkeklasse',
        categoryKey: 'JUNIOREN_D9',
        categoryLabel: 'Junioren D9',
        rules: toPublicTournamentRules(
          {
            ...createTournamentRulesFromTemplate(futsal, [
              { ...sharedCustom, id: 'c_third_id' },
            ]),
            forfeitScore: { winner: 1, loser: 0 },
          },
          futsal,
          'JUNIOREN_D9',
        ),
      },
      {
        id: 'to',
        label: 'Junioren C · 1. Stärkeklasse',
        categoryKey: 'JUNIOREN_C',
        categoryLabel: 'Junioren C',
        rules: toPublicTournamentRules(
          {
            ...createTournamentRulesFromTemplate(outdoor, [
              { ...sharedCustom, id: 'c_fourth_id' },
            ]),
            forfeitScore: { winner: 1, loser: 0 },
          },
          outdoor,
          'JUNIOREN_C',
        ),
      },
    ]);
    // Only 1 of 4 has externalReference -> no majority -> stays in differingExternalReferences
    expect(mixed.commonExternalReference).toBeUndefined();
    expect(mixed.differingExternalReferences).toHaveLength(1);
    expect(mixed.differingExternalReferences[0].tournamentLabels).toEqual([
      'Junioren C',
    ]);
    // 3 of 4 have 1:0 forfeit -> promoted to commonForfeitScore, only Junioren G (3:0) in differingForfeitScores!
    expect(mixed.commonForfeitScore).toEqual({ winner: 1, loser: 0 });
    expect(mixed.differingForfeitScores).toEqual([
      {
        tournamentIds: ['tk'],
        tournamentLabels: ['Junioren G'],
        forfeitScore: { winner: 3, loser: 0 },
      },
    ]);
    // Shared custom rule deduplicates into commonEntries despite differing IDs
    expect(
      mixed.commonEntries.some((entry) => entry.title === 'Ballgrösse Zusatz'),
    ).toBe(true);
    // Majority-present rule absent in Junioren G (penalty_shootout is identical in D7, D9, C = 3/4) -> promoted to commonEntries with excludedTournamentLabels: ['Junioren G']
    const penaltyCommon = mixed.commonEntries.find(
      (entry) => entry.id === 'tpl_penalty_shootout',
    );
    expect(penaltyCommon).toBeDefined();
    expect(penaltyCommon?.excludedTournamentLabels).toEqual(['Junioren G']);
    expect(
      mixed.differingRules.some((r) => r.key === 'tpl_penalty_shootout'),
    ).toBe(false);
  });
});
