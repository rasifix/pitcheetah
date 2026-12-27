import { isKinderfussballCategory } from './sfv.js';
import type {
  CustomRuleEntry,
  EventRegulations,
  EventRuleEntry,
  EventRuleTemplate,
  ForfeitScore,
  Locale,
  LocalizedText,
  PlayingFormat,
  PublicEventRegulations,
  PublicRuleEntry,
  PublicTournamentRules,
  ResolvedTournamentRule,
  RuleTemplateId,
  SfvCategory,
  TemplateRuleDefinition,
  TournamentRuleOverride,
  TournamentRules,
  TournamentRuleTemplate,
} from './types.js';

export const PLAYING_FORMATS: PlayingFormat[] = [
  '4v4',
  '5v5',
  '6v6',
  '7v7',
  '9v9',
  '11v11',
  'SFV',
];

export const SFV_REGULATIONS_PDF_URL =
  'https://org.football.ch/portaldata/28/Resources/dokumente/de/05_junioren_breitenfussball/5.1_Ausfuehrungsbestimmungen_Kinder_und_Jugendfussball_2026_27.pdf';

export const BUILTIN_TEMPLATE_IDS = {
  SFV_INDOOR_FUTSAL: 'sfv-indoor-futsal',
  SFV_INDOOR_HALL: 'sfv-indoor-hall',
  SFV_OUTDOOR: 'sfv-outdoor',
  KINDERFUSSBALL: 'kinderfussball',
} as const;

export interface RawEventRuleTemplate {
  id: string;
  version: string;
  name: LocalizedText;
  entries: Array<{
    key: string;
    title: LocalizedText;
    explanation: LocalizedText;
    defaultEnabled?: boolean;
  }>;
}

export interface RawTournamentRuleTemplate {
  id: string;
  version: string;
  name: LocalizedText;
  description?: LocalizedText;
  externalReference?: {
    notice?: LocalizedText;
    label: LocalizedText;
    url: string;
  };
  defaultForfeitScore: ForfeitScore;
  categoryDefaults?: Array<{
    categories: SfvCategory[];
    ruleKey: string;
    optionId?: string;
    summary?: LocalizedText;
    explanation?: LocalizedText;
  }>;
  rules: Array<{
    key: string;
    title: LocalizedText;
    summary: LocalizedText;
    explanation: LocalizedText;
    defaultOptionId?: string;
    options?: Array<{
      id: string;
      summary: LocalizedText;
      explanation: LocalizedText;
    }>;
  }>;
}

function pickLocalized(text: LocalizedText, locale: Locale = 'de'): string {
  return text[locale] ?? text.de;
}

export function localizeEventRuleTemplate(
  raw: RawEventRuleTemplate,
  locale: Locale = 'de',
): EventRuleTemplate {
  return {
    id: raw.id,
    version: raw.version,
    name: pickLocalized(raw.name, locale),
    entries: raw.entries.map((entry) => ({
      key: entry.key,
      title: pickLocalized(entry.title, locale),
      explanation: pickLocalized(entry.explanation, locale),
      defaultEnabled: entry.defaultEnabled ?? true,
    })),
  };
}

export function localizeTournamentRuleTemplate(
  raw: RawTournamentRuleTemplate,
  locale: Locale = 'de',
): TournamentRuleTemplate {
  return {
    id: raw.id,
    version: raw.version,
    name: pickLocalized(raw.name, locale),
    ...(raw.description
      ? { description: pickLocalized(raw.description, locale) }
      : {}),
    ...(raw.externalReference
      ? {
          externalReference: {
            ...(raw.externalReference.notice
              ? { notice: pickLocalized(raw.externalReference.notice, locale) }
              : {}),
            label: pickLocalized(raw.externalReference.label, locale),
            url: raw.externalReference.url,
          },
        }
      : {}),
    defaultForfeitScore: {
      winner: raw.defaultForfeitScore.winner,
      loser: raw.defaultForfeitScore.loser,
    },
    ...(raw.categoryDefaults
      ? {
          categoryDefaults: raw.categoryDefaults.map((cd) => ({
            categories: [...cd.categories],
            ruleKey: cd.ruleKey,
            ...(cd.optionId ? { optionId: cd.optionId } : {}),
            ...(cd.summary
              ? { summary: pickLocalized(cd.summary, locale) }
              : {}),
            ...(cd.explanation
              ? { explanation: pickLocalized(cd.explanation, locale) }
              : {}),
          })),
        }
      : {}),
    rules: raw.rules.map((rule) => ({
      key: rule.key,
      title: pickLocalized(rule.title, locale),
      summary: pickLocalized(rule.summary, locale),
      explanation: pickLocalized(rule.explanation, locale),
      ...(rule.defaultOptionId ? { defaultOptionId: rule.defaultOptionId } : {}),
      ...(rule.options
        ? {
            options: rule.options.map((opt) => ({
              id: opt.id,
              summary: pickLocalized(opt.summary, locale),
              explanation: pickLocalized(opt.explanation, locale),
            })),
          }
        : {}),
    })),
  };
}

export function createEventRegulationsFromTemplate(
  template: EventRuleTemplate,
): EventRegulations {
  return {
    entries: template.entries.map((entry) => ({
      id: `evt_${entry.key}`,
      title: entry.title,
      explanation: entry.explanation,
      enabled: entry.defaultEnabled,
      templateKey: entry.key,
    })),
  };
}

export function createTournamentRulesFromTemplate(
  template: Pick<TournamentRuleTemplate, 'id' | 'version' | 'defaultForfeitScore'>,
  customRules: CustomRuleEntry[] = [],
): TournamentRules {
  return {
    templateId: template.id,
    templateVersion: template.version,
    forfeitScore: {
      winner: template.defaultForfeitScore.winner,
      loser: template.defaultForfeitScore.loser,
    },
    overrides: [],
    customRules: customRules.map((c) => ({ ...c })),
  };
}

export function createDefaultTournamentRules(
  templateId: RuleTemplateId = BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL,
  forfeitScore?: ForfeitScore,
): TournamentRules {
  const defaultScore =
    forfeitScore ??
    (templateId === BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR ||
    templateId === BUILTIN_TEMPLATE_IDS.KINDERFUSSBALL
      ? { winner: 3, loser: 0 }
      : { winner: 1, loser: 0 });
  return {
    templateId,
    forfeitScore: { ...defaultScore },
    overrides: [],
    customRules: [],
  };
}

export function getDefaultTemplateIdForCategory(
  category: SfvCategory,
  inheritedTemplateId?: RuleTemplateId,
): RuleTemplateId {
  if (isKinderfussballCategory(category)) {
    return BUILTIN_TEMPLATE_IDS.KINDERFUSSBALL;
  }
  if (
    inheritedTemplateId &&
    inheritedTemplateId !== BUILTIN_TEMPLATE_IDS.KINDERFUSSBALL
  ) {
    return inheritedTemplateId;
  }
  return BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL;
}

function getRuleTemplateBaseline(
  ruleDef: TemplateRuleDefinition,
  template: TournamentRuleTemplate,
  category?: SfvCategory,
): { title: string; summary: string; explanation: string; optionId?: string } {
  const catDefault = category
    ? template.categoryDefaults?.find(
        (cd) => cd.ruleKey === ruleDef.key && cd.categories.includes(category),
      )
    : undefined;

  let optionId = catDefault?.optionId ?? ruleDef.defaultOptionId;
  let summary = ruleDef.summary;
  let explanation = ruleDef.explanation;

  if (optionId && ruleDef.options) {
    const matchedOpt = ruleDef.options.find((o) => o.id === optionId);
    if (matchedOpt) {
      summary = matchedOpt.summary;
      explanation = matchedOpt.explanation;
    } else {
      optionId = ruleDef.defaultOptionId;
    }
  }
  if (catDefault?.summary) summary = catDefault.summary;
  if (catDefault?.explanation) explanation = catDefault.explanation;

  return {
    title: ruleDef.title,
    summary,
    explanation,
    ...(optionId ? { optionId } : {}),
  };
}

export function isOverrideEffective(
  override: TournamentRuleOverride,
  baseline: {
    title: string;
    summary: string;
    explanation: string;
    optionId?: string;
  },
  ruleDef: TemplateRuleDefinition,
): boolean {
  if (override.excluded) return true;
  if (override.title !== undefined && override.title.trim() !== baseline.title) {
    return true;
  }
  let effSummary = baseline.summary;
  let effExplanation = baseline.explanation;
  if (override.optionId && ruleDef.options) {
    const opt = ruleDef.options.find((o) => o.id === override.optionId);
    if (opt) {
      effSummary = opt.summary;
      effExplanation = opt.explanation;
    }
  }
  if (override.summary !== undefined) effSummary = override.summary.trim();
  if (override.explanation !== undefined) {
    effExplanation = override.explanation.trim();
  }
  if (override.optionId !== undefined && override.optionId !== baseline.optionId) {
    return true;
  }
  return effSummary !== baseline.summary || effExplanation !== baseline.explanation;
}

export interface ResolvedTournamentRuleSet {
  template?: TournamentRuleTemplate;
  forfeitScore: ForfeitScore;
  forfeitScoreOverridden: boolean;
  externalReference?: TournamentRuleTemplate['externalReference'];
  rules: ResolvedTournamentRule[];
}

export function resolveTournamentRules(
  rules: TournamentRules,
  template?: TournamentRuleTemplate,
  category?: SfvCategory,
): ResolvedTournamentRuleSet {
  const overrideByKey = new Map(
    (rules.overrides ?? []).map((o) => [o.ruleKey, o]),
  );

  const resolved: ResolvedTournamentRule[] = [];

  if (template) {
    for (const ruleDef of template.rules) {
      const baseline = getRuleTemplateBaseline(ruleDef, template, category);
      const override = overrideByKey.get(ruleDef.key);

      if (override?.excluded) {
        resolved.push({
          id: `tpl_${ruleDef.key}`,
          ruleKey: ruleDef.key,
          provenance: 'EXCLUDED',
          title: baseline.title,
          summary: baseline.summary,
          explanation: baseline.explanation,
          selectedOptionId: baseline.optionId,
          templateBaseline: baseline,
          options: ruleDef.options,
        });
        continue;
      }

      if (override && isOverrideEffective(override, baseline, ruleDef)) {
        const selectedOptionId = override.optionId ?? baseline.optionId;
        const matchedOpt = selectedOptionId
          ? ruleDef.options?.find((o) => o.id === selectedOptionId)
          : undefined;
        const title =
          override.title !== undefined && override.title.trim()
            ? override.title.trim()
            : baseline.title;
        const summary =
          override.summary !== undefined && override.summary.trim()
            ? override.summary.trim()
            : matchedOpt?.summary ?? baseline.summary;
        const explanation =
          override.explanation !== undefined && override.explanation.trim()
            ? override.explanation.trim()
            : matchedOpt?.explanation ?? baseline.explanation;

        resolved.push({
          id: `tpl_${ruleDef.key}`,
          ruleKey: ruleDef.key,
          provenance: 'OVERRIDDEN',
          title,
          summary,
          explanation,
          selectedOptionId,
          templateBaseline: baseline,
          options: ruleDef.options,
        });
        continue;
      }

      resolved.push({
        id: `tpl_${ruleDef.key}`,
        ruleKey: ruleDef.key,
        provenance: 'TEMPLATE',
        title: baseline.title,
        summary: baseline.summary,
        explanation: baseline.explanation,
        selectedOptionId: baseline.optionId,
        templateBaseline: baseline,
        options: ruleDef.options,
      });
    }
  }

  for (const custom of rules.customRules ?? []) {
    resolved.push({
      id: custom.id,
      provenance: 'CUSTOM',
      title: custom.title,
      ...(custom.summary ? { summary: custom.summary } : {}),
      explanation: custom.explanation,
    });
  }

  const forfeitScoreOverridden = template
    ? rules.forfeitScore.winner !== template.defaultForfeitScore.winner ||
      rules.forfeitScore.loser !== template.defaultForfeitScore.loser
    : false;

  return {
    template,
    forfeitScore: {
      winner: rules.forfeitScore.winner,
      loser: rules.forfeitScore.loser,
    },
    forfeitScoreOverridden,
    ...(template?.externalReference
      ? { externalReference: { ...template.externalReference } }
      : {}),
    rules: resolved,
  };
}

export function toPublicEventRegulations(
  regulations: EventRegulations,
): PublicEventRegulations {
  const entries: PublicRuleEntry[] = (regulations.entries ?? [])
    .filter((entry) => entry.enabled)
    .map((entry) => ({
      id: entry.id,
      title: entry.title,
      explanation: entry.explanation,
    }));
  const addendum = regulations.cancellationAddendum?.trim();
  return {
    ...(addendum ? { cancellationAddendum: addendum } : {}),
    entries,
  };
}

export function toPublicTournamentRules(
  rules: TournamentRules,
  template?: TournamentRuleTemplate,
  category?: SfvCategory,
): PublicTournamentRules {
  const resolved = resolveTournamentRules(rules, template, category);
  const entries: PublicRuleEntry[] = resolved.rules
    .filter((rule) => rule.provenance !== 'EXCLUDED')
    .map((rule) => ({
      id: rule.id,
      title: rule.title,
      ...(rule.summary ? { summary: rule.summary } : {}),
      explanation: rule.explanation,
    }));
  return {
    ...(resolved.externalReference
      ? {
          externalReference: {
            ...(resolved.externalReference.notice
              ? { notice: resolved.externalReference.notice }
              : {}),
            label: resolved.externalReference.label,
            url: resolved.externalReference.url,
          },
        }
      : {}),
    forfeitScore: {
      winner: resolved.forfeitScore.winner,
      loser: resolved.forfeitScore.loser,
    },
    entries,
  };
}

// ---------------------------------------------------------------------------
// Legacy record normalization (backwards compatibility for existing DB docs)
// ---------------------------------------------------------------------------

interface LegacyEventRegulationsShape {
  shinGuardsMandatory?: boolean;
  oneTeamPerPlayerInCategory?: boolean;
  maxCoachesOnBench?: number;
  noSmokingInVenue?: boolean;
  noFoodInPlayingArea?: boolean;
  cancellationPolicyText?: string;
  liabilityDisclaimerText?: string;
  awardsPolicyText?: string;
  customNotes?: string;
}

const LEGACY_DEFAULT_CANCEL_TEXT =
  'Abmeldung bis 14 Tage vor Turnierbeginn kostenlos.';

export function normalizeEventRegulations(
  raw: unknown,
  defaultEventTemplate: EventRuleTemplate,
): EventRegulations {
  if (
    raw &&
    typeof raw === 'object' &&
    Array.isArray((raw as EventRegulations).entries)
  ) {
    const typed = raw as EventRegulations;
    return {
      ...(typed.cancellationAddendum?.trim()
        ? { cancellationAddendum: typed.cancellationAddendum.trim() }
        : {}),
      entries: typed.entries.map((entry, idx) => ({
        id: entry.id || `evt_${idx + 1}`,
        title: entry.title,
        explanation: entry.explanation,
        enabled: entry.enabled !== false,
        ...(entry.templateKey ? { templateKey: entry.templateKey } : {}),
      })),
    };
  }

  const legacy = (raw ?? {}) as LegacyEventRegulationsShape;
  const seeded = createEventRegulationsFromTemplate(defaultEventTemplate);
  const entries: EventRuleEntry[] = seeded.entries.map((entry) => {
    if (entry.templateKey === 'shin_guards' && legacy.shinGuardsMandatory === false) {
      return { ...entry, enabled: false };
    }
    if (
      entry.templateKey === 'participation_one_team' &&
      legacy.oneTeamPerPlayerInCategory === false
    ) {
      return { ...entry, enabled: false };
    }
    if (
      entry.templateKey === 'coaches_on_bench' &&
      typeof legacy.maxCoachesOnBench === 'number' &&
      legacy.maxCoachesOnBench !== 2
    ) {
      return {
        ...entry,
        explanation: `Jede teilnehmende Mannschaft ist von einer erwachsenen Betreuungsperson zu begleiten. Pro Mannschaft dürfen sich höchstens ${legacy.maxCoachesOnBench} Betreuer/innen auf der Spielerbank aufhalten.`,
      };
    }
    if (entry.templateKey === 'no_smoking' && legacy.noSmokingInVenue === false) {
      return { ...entry, enabled: false };
    }
    if (
      entry.templateKey === 'food_and_drinks' &&
      legacy.noFoodInPlayingArea === false
    ) {
      return { ...entry, enabled: false };
    }
    if (
      entry.templateKey === 'liability_insurance' &&
      legacy.liabilityDisclaimerText?.trim()
    ) {
      return { ...entry, explanation: legacy.liabilityDisclaimerText.trim() };
    }
    if (entry.templateKey === 'awards' && legacy.awardsPolicyText?.trim()) {
      return { ...entry, explanation: legacy.awardsPolicyText.trim() };
    }
    return entry;
  });

  if (legacy.customNotes?.trim()) {
    entries.push({
      id: 'evt_custom_legacy',
      title: 'Weitere Hinweise',
      explanation: legacy.customNotes.trim(),
      enabled: true,
    });
  }

  const rawCancel = legacy.cancellationPolicyText?.trim();
  const cancellationAddendum =
    rawCancel && rawCancel !== LEGACY_DEFAULT_CANCEL_TEXT
      ? rawCancel
      : undefined;

  return {
    ...(cancellationAddendum ? { cancellationAddendum } : {}),
    entries,
  };
}

interface LegacyTournamentRulesShape {
  presetId?: string;
  offside?: boolean;
  backPassRule?: boolean;
  backPassMode?: 'NONE' | 'STANDARD' | 'FUTSAL';
  sidelines?: 'KICK_IN' | 'THROW_IN' | 'DRIBBLE_IN' | 'BOARDS_NO_OUT';
  cornerKick?: 'INDIRECT_KICK' | 'DIRECT_KICK';
  substitutions?: 'FLYING' | 'STOPPAGES';
  goalkeeperDistribution?: 'OWN_HALF_FIRST' | 'ANYWHERE';
  goalScoringZone?: 'OPPONENT_HALF_ONLY' | 'ANYWHERE';
  slidingTackles?: 'FORBIDDEN' | 'ALLOWED';
  freeKicks?: 'DIRECT_EXCEPT_BACKPASS' | 'ALL_INDIRECT';
  restarts?: 'ALL_INDIRECT_5M' | 'STANDARD';
  restartDistanceMeters?: number;
  ceilingHit?:
    | 'KICK_IN_NEAREST_SIDELINE'
    | 'INDIRECT_FREE_KICK_HALFWAY'
    | 'INDIRECT_FREE_KICK'
    | 'NOT_APPLICABLE';
  ballType?: 'FUTSAL' | 'SIZE_3' | 'SIZE_4' | 'SIZE_5';
  penaltyKickersCount?: number;
  forfeitScore?: { winner: number; loser: number };
  yellowCardMinutes?: number;
  redCardSanction?: 'WHOLE_TOURNAMENT' | 'REST_OF_MATCH';
  customNotes?: string;
}

const LEGACY_PRESET_MAP: Record<string, RuleTemplateId> = {
  SFV_INDOOR_FUTSAL: BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL,
  SFV_INDOOR_HALL: BUILTIN_TEMPLATE_IDS.SFV_INDOOR_HALL,
  SFV_OUTDOOR: BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR,
  KINDERFUSSBALL: BUILTIN_TEMPLATE_IDS.KINDERFUSSBALL,
};

export function normalizeTournamentRules(
  raw: unknown,
  templates: TournamentRuleTemplate[],
  category?: SfvCategory,
): TournamentRules {
  if (
    raw &&
    typeof raw === 'object' &&
    typeof (raw as TournamentRules).templateId === 'string' &&
    Array.isArray((raw as TournamentRules).overrides) &&
    Array.isArray((raw as TournamentRules).customRules)
  ) {
    const typed = raw as TournamentRules;
    return {
      templateId: typed.templateId,
      ...(typed.templateVersion ? { templateVersion: typed.templateVersion } : {}),
      forfeitScore: {
        winner: typed.forfeitScore?.winner ?? 1,
        loser: typed.forfeitScore?.loser ?? 0,
      },
      overrides: typed.overrides.map((o) => ({ ...o })),
      customRules: typed.customRules.map((c) => ({ ...c })),
    };
  }

  const legacy = (raw ?? {}) as LegacyTournamentRulesShape;
  const templateId =
    (legacy.presetId && LEGACY_PRESET_MAP[legacy.presetId]) ||
    BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL;
  const template = templates.find((t) => t.id === templateId);

  const overrides: TournamentRuleOverride[] = [];
  const maybeAddOptionOverride = (ruleKey: string, optionId: string | undefined) => {
    if (!optionId || !template) return;
    const ruleDef = template.rules.find((r) => r.key === ruleKey);
    if (!ruleDef?.options?.some((o) => o.id === optionId)) return;
    const baseline = getRuleTemplateBaseline(ruleDef, template, category);
    if (baseline.optionId !== optionId) {
      overrides.push({ ruleKey, optionId });
    }
  };

  if (legacy.offside !== undefined) {
    maybeAddOptionOverride('offside', legacy.offside ? 'yes' : 'no');
  }
  const backPassOpt =
    legacy.backPassMode === 'FUTSAL'
      ? 'futsal'
      : legacy.backPassMode === 'STANDARD'
        ? 'standard'
        : legacy.backPassMode === 'NONE'
          ? 'none'
          : legacy.backPassRule === false
            ? 'none'
            : legacy.backPassRule === true
              ? 'standard'
              : undefined;
  maybeAddOptionOverride('back_pass', backPassOpt);

  const sidelineMap: Record<string, string> = {
    KICK_IN: 'kick_in',
    THROW_IN: 'throw_in',
    DRIBBLE_IN: 'dribble_in',
    BOARDS_NO_OUT: 'boards_no_out',
  };
  if (legacy.sidelines) {
    maybeAddOptionOverride('sidelines', sidelineMap[legacy.sidelines]);
  }
  if (legacy.cornerKick) {
    maybeAddOptionOverride(
      'corner_kick',
      legacy.cornerKick === 'DIRECT_KICK' ? 'direct_kick' : 'indirect_kick',
    );
  }
  if (legacy.substitutions) {
    maybeAddOptionOverride(
      'substitutions',
      legacy.substitutions === 'STOPPAGES' ? 'stoppages' : 'flying',
    );
  }
  if (legacy.goalkeeperDistribution) {
    maybeAddOptionOverride(
      'goalkeeper_distribution',
      legacy.goalkeeperDistribution === 'ANYWHERE'
        ? 'anywhere'
        : 'own_half_first',
    );
  }
  if (legacy.goalScoringZone) {
    maybeAddOptionOverride(
      'goal_scoring_zone',
      legacy.goalScoringZone === 'ANYWHERE' ? 'anywhere' : 'opponent_half_only',
    );
  }
  if (legacy.slidingTackles) {
    maybeAddOptionOverride(
      'sliding_tackles',
      legacy.slidingTackles === 'ALLOWED' ? 'allowed' : 'forbidden',
    );
  }
  if (legacy.freeKicks) {
    maybeAddOptionOverride(
      'free_kicks',
      legacy.freeKicks === 'ALL_INDIRECT'
        ? 'all_indirect'
        : 'direct_except_backpass',
    );
  }
  if (legacy.restarts) {
    maybeAddOptionOverride(
      'restarts',
      legacy.restarts === 'ALL_INDIRECT_5M' ? 'indirect' : 'standard',
    );
  }
  if (legacy.ceilingHit) {
    const ceilingMap: Record<string, string> = {
      KICK_IN_NEAREST_SIDELINE: 'kick_in_nearest_sideline',
      INDIRECT_FREE_KICK_HALFWAY: 'indirect_free_kick_halfway',
      INDIRECT_FREE_KICK: 'indirect_free_kick_below',
      NOT_APPLICABLE: 'not_applicable',
    };
    maybeAddOptionOverride('ceiling_hit', ceilingMap[legacy.ceilingHit]);
  }
  if (legacy.ballType) {
    maybeAddOptionOverride('ball_type', legacy.ballType.toLowerCase());
  }
  if (legacy.redCardSanction) {
    maybeAddOptionOverride(
      'red_card',
      legacy.redCardSanction === 'REST_OF_MATCH'
        ? 'rest_of_match'
        : 'whole_tournament',
    );
  }

  const customRules: CustomRuleEntry[] = [];
  if (legacy.customNotes?.trim()) {
    customRules.push({
      id: 'custom_legacy',
      title: 'Weitere Hinweise',
      explanation: legacy.customNotes.trim(),
    });
  }

  return {
    templateId,
    ...(template?.version ? { templateVersion: template.version } : {}),
    forfeitScore: {
      winner: legacy.forfeitScore?.winner ?? template?.defaultForfeitScore.winner ?? 1,
      loser: legacy.forfeitScore?.loser ?? template?.defaultForfeitScore.loser ?? 0,
    },
    overrides,
    customRules,
  };
}
