import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  BUILTIN_TEMPLATE_IDS,
  createEventRegulationsFromTemplate,
  createTournamentRulesFromTemplate,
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
    return localizeTournamentRuleTemplate(parsed, 'de');
  });
}

describe('externalized rule templates & resolution engine', () => {
  it('validates all externalized JSON template files against Zod schemas', () => {
    const eventTpl = loadEventDefaultTemplate();
    expect(eventTpl.id).toBe('event-default');
    expect(eventTpl.entries.length).toBeGreaterThanOrEqual(8);
    expect(eventTpl.entries.some((e) => e.key === 'locker_rooms')).toBe(true);

    const templates = loadTournamentTemplates();
    const ids = templates.map((t) => t.id);
    expect(ids).toContain(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL);
    expect(ids).toContain(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_HALL);
    expect(ids).toContain(BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR);
    expect(ids).toContain(BUILTIN_TEMPLATE_IDS.KINDERFUSSBALL);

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
  });

  it('applies SFV category defaults and tracks TEMPLATE / OVERRIDDEN / EXCLUDED / CUSTOM provenance', () => {
    const templates = loadTournamentTemplates();
    const futsal = templates.find(
      (t) => t.id === BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL,
    )!;

    const baseRules = createTournamentRulesFromTemplate(futsal);

    // Category defaults defined by the externalized template are applied with TEMPLATE provenance
    for (const catDefault of futsal.categoryDefaults ?? []) {
      const resolvedCat = resolveTournamentRules(
        baseRules,
        futsal,
        catDefault.categories[0],
      );
      const matchedRule = resolvedCat.rules.find(
        (r) => r.ruleKey === catDefault.ruleKey,
      )!;
      expect(matchedRule.provenance).toBe('TEMPLATE');
      if (catDefault.optionId) {
        expect(matchedRule.selectedOptionId).toBe(catDefault.optionId);
      }
      expect(resolvedCat.forfeitScoreOverridden).toBe(false);
    }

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
    }
  });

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
    }
  });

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
  });
});
