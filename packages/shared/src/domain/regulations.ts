import { isKinderfussballCategory } from './sfv.js';
import type {
  PlayingFormat,
  RulePresetId,
  SfvCategory,
  TournamentRules,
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

export const RULE_PRESETS: Record<RulePresetId, TournamentRules> = {
  SFV_INDOOR_FUTSAL: {
    presetId: 'SFV_INDOOR_FUTSAL',
    offside: false,
    backPassRule: true,
    sidelines: 'KICK_IN',
    substitutions: 'FLYING',
    goalkeeperDistribution: 'OWN_HALF_FIRST',
    goalScoringZone: 'OPPONENT_HALF_ONLY',
    slidingTackles: 'FORBIDDEN',
    freeKicks: 'DIRECT_EXCEPT_BACKPASS', // Futsal: direct except back-pass
    restarts: 'STANDARD',
    ceilingHit: 'INDIRECT_FREE_KICK_HALFWAY', // Indoor: indirect free kick at halfway line
    ballType: 'FUTSAL',
    penaltyKickersCount: 3,
    forfeitScore: { winner: 1, loser: 0 },
    yellowCardMinutes: 2,
    redCardSanction: 'WHOLE_TOURNAMENT',
  },
  SFV_INDOOR_HALL: {
    presetId: 'SFV_INDOOR_HALL',
    offside: false,
    backPassRule: true,
    sidelines: 'KICK_IN',
    substitutions: 'FLYING',
    goalkeeperDistribution: 'OWN_HALF_FIRST',
    goalScoringZone: 'OPPONENT_HALF_ONLY',
    slidingTackles: 'FORBIDDEN',
    freeKicks: 'ALL_INDIRECT', // Classic indoor hall: indirect free kicks
    restarts: 'ALL_INDIRECT_5M',
    ceilingHit: 'INDIRECT_FREE_KICK_HALFWAY', // Indoor: indirect free kick at halfway line
    ballType: 'FUTSAL',
    penaltyKickersCount: 3,
    forfeitScore: { winner: 1, loser: 0 },
    yellowCardMinutes: 2,
    redCardSanction: 'WHOLE_TOURNAMENT',
  },
  SFV_OUTDOOR: {
    presetId: 'SFV_OUTDOOR',
    offside: true,
    backPassRule: true,
    sidelines: 'THROW_IN',
    substitutions: 'STOPPAGES',
    goalkeeperDistribution: 'ANYWHERE',
    goalScoringZone: 'ANYWHERE',
    slidingTackles: 'ALLOWED',
    freeKicks: 'DIRECT_EXCEPT_BACKPASS',
    restarts: 'STANDARD',
    ceilingHit: 'NOT_APPLICABLE',
    ballType: 'SIZE_5',
    penaltyKickersCount: 5,
    forfeitScore: { winner: 3, loser: 0 },
    yellowCardMinutes: 5,
    redCardSanction: 'WHOLE_TOURNAMENT',
  },
  KINDERFUSSBALL: {
    presetId: 'KINDERFUSSBALL',
    offside: false,
    backPassRule: false,
    sidelines: 'DRIBBLE_IN',
    substitutions: 'FLYING',
    goalkeeperDistribution: 'OWN_HALF_FIRST',
    goalScoringZone: 'ANYWHERE',
    slidingTackles: 'FORBIDDEN',
    freeKicks: 'ALL_INDIRECT',
    restarts: 'ALL_INDIRECT_5M',
    ceilingHit: 'INDIRECT_FREE_KICK_HALFWAY',
    ballType: 'SIZE_3',
    penaltyKickersCount: 3,
    forfeitScore: { winner: 3, loser: 0 },
    yellowCardMinutes: 2,
    redCardSanction: 'REST_OF_MATCH',
  },
};

/**
 * Returns a fresh copy of a Rule Preset adapted to the given SFV category.
 * In categories G, F, FF-7, and FF-9 (*Kinderfussball*), the back-pass rule
 * (*Rückpassregel*) is always waived (`backPassRule: false`) regardless of preset.
 */
export function getRulePresetForCategory(
  presetId: RulePresetId,
  category?: SfvCategory,
): TournamentRules {
  const base: TournamentRules = { ...RULE_PRESETS[presetId] };
  if (category && isKinderfussballCategory(category)) {
    base.backPassRule = false;
  }
  return base;
}
