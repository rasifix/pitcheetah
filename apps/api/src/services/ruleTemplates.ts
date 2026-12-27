import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BUILTIN_TEMPLATE_IDS,
  localizeEventRuleTemplate,
  localizeTournamentRuleTemplate,
  rawEventRuleTemplateSchema,
  rawTournamentRuleTemplateSchema,
} from '@pitcheetah/shared';
import type {
  EventRuleTemplate,
  Locale,
  RawEventRuleTemplate,
  RawTournamentRuleTemplate,
  RuleTemplateCatalog,
  TournamentRuleTemplate,
} from '@pitcheetah/shared';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_RULE_TEMPLATES_DIR = path.resolve(
  __dirname,
  '../../../../packages/shared/rule-templates',
);

const PREFERRED_TEMPLATE_ORDER: string[] = [
  BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL,
  BUILTIN_TEMPLATE_IDS.SFV_INDOOR_HALL,
  BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR,
  BUILTIN_TEMPLATE_IDS.KINDERFUSSBALL,
];

function sortTemplates(
  templates: RawTournamentRuleTemplate[],
): RawTournamentRuleTemplate[] {
  return [...templates].sort((a, b) => {
    const idxA = PREFERRED_TEMPLATE_ORDER.indexOf(a.id);
    const idxB = PREFERRED_TEMPLATE_ORDER.indexOf(b.id);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.id.localeCompare(b.id);
  });
}

export class RuleTemplateService {
  private readonly rawEventTemplate: RawEventRuleTemplate;
  private readonly rawTournamentTemplates: RawTournamentRuleTemplate[];

  constructor(templatesDir: string = DEFAULT_RULE_TEMPLATES_DIR) {
    const eventPath = path.join(templatesDir, 'event', 'default.json');
    const rawEventJson = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
    this.rawEventTemplate = rawEventRuleTemplateSchema.parse(rawEventJson);

    const tournamentsDir = path.join(templatesDir, 'tournaments');
    const files = fs
      .readdirSync(tournamentsDir)
      .filter((name) => name.endsWith('.json'))
      .sort();

    const loaded: RawTournamentRuleTemplate[] = [];
    const seenIds = new Set<string>();
    for (const file of files) {
      const filePath = path.join(tournamentsDir, file);
      const rawJson = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      const parsed = rawTournamentRuleTemplateSchema.parse(rawJson);
      if (seenIds.has(parsed.id)) {
        throw new Error(`Duplicate tournament rule template id: ${parsed.id}`);
      }
      seenIds.add(parsed.id);
      loaded.push(parsed);
    }
    this.rawTournamentTemplates = sortTemplates(loaded);
  }

  getDefaultEventTemplate(locale: Locale = 'de'): EventRuleTemplate {
    return localizeEventRuleTemplate(this.rawEventTemplate, locale);
  }

  listTournamentTemplates(locale: Locale = 'de'): TournamentRuleTemplate[] {
    return this.rawTournamentTemplates.map((raw) =>
      localizeTournamentRuleTemplate(raw, locale),
    );
  }

  getTournamentTemplate(
    id: string,
    locale: Locale = 'de',
  ): TournamentRuleTemplate | undefined {
    const raw = this.rawTournamentTemplates.find((tpl) => tpl.id === id);
    return raw ? localizeTournamentRuleTemplate(raw, locale) : undefined;
  }

  getCatalog(locale: Locale = 'de'): RuleTemplateCatalog {
    return {
      defaultEventTemplate: this.getDefaultEventTemplate(locale),
      tournamentTemplates: this.listTournamentTemplates(locale),
    };
  }
}

let defaultServiceSingleton: RuleTemplateService | null = null;

export function getDefaultRuleTemplateService(): RuleTemplateService {
  if (!defaultServiceSingleton) {
    defaultServiceSingleton = new RuleTemplateService(
      process.env.RULE_TEMPLATES_DIR || DEFAULT_RULE_TEMPLATES_DIR,
    );
  }
  return defaultServiceSingleton;
}
