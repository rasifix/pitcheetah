import type { ScorePair } from '@pitcheetah/shared/domain/types';

export interface ScorekeeperMatchUpdateInput {
  matchId: string;
  body: {
    status?: 'LIVE' | 'FINISHED';
    regularScore?: ScorePair;
    penaltyScore?: ScorePair | null;
  };
}
