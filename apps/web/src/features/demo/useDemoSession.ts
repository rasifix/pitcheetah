import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import type {
  OrganizerEventDetailDto,
  OrganizerTournamentDto,
} from '../../api/types';
import type { ScorekeeperMatchUpdateInput } from '../scorekeeper';
import {
  createClonedDemoState,
  getActiveSamplePreset,
} from './demoFixture';
import type { DemoSamplePreset } from './demoFixture';
import {
  completeDemoRound,
  computeDemoDeskView,
  computeDemoTvSnapshot,
  resetDemoState,
  startDemoRound,
  toggleDemoShowScores,
  updateDemoMatch,
} from './demoReducer';
import {
  getDemoSnapshot,
  setDemoState,
  subscribeDemoStore,
  switchSamplePreset,
} from './demoStorage';

export function useDemoSession() {
  const state = useSyncExternalStore(
    subscribeDemoStore,
    getDemoSnapshot,
    getDemoSnapshot,
  );
  const [error, setError] = useState<string | null>(null);

  const deskView = useMemo(() => computeDemoDeskView(state), [state]);
  const tvSnapshot = useMemo(() => computeDemoTvSnapshot(state), [state]);

  const startRound = useCallback((roundIndex: number) => {
    const result = startDemoRound(getDemoSnapshot(), roundIndex);
    if (result.error) {
      setError(result.error);
      return;
    }
    setError(null);
    setDemoState(result.state);
  }, []);

  const completeRound = useCallback((roundIndex: number) => {
    const result = completeDemoRound(getDemoSnapshot(), roundIndex);
    if (result.error) {
      setError(result.error);
      return;
    }
    setError(null);
    setDemoState(result.state);
  }, []);

  const updateMatch = useCallback(
    (
      input: ScorekeeperMatchUpdateInput,
      callbacks?: { onSuccess?: () => void },
    ) => {
      const result = updateDemoMatch(getDemoSnapshot(), input);
      if (result.error) {
        setError(result.error);
        return;
      }
      setError(null);
      setDemoState(result.state);
      callbacks?.onSuccess?.();
    },
    [],
  );

  const resetDemo = useCallback(() => {
    setError(null);
    setDemoState(resetDemoState(getDemoSnapshot()));
  }, []);

  const loadSample = useCallback((preset: DemoSamplePreset = 'standard') => {
    setError(null);
    switchSamplePreset(preset);
  }, []);

  const activeSamplePreset = getActiveSamplePreset(state.source);

  const loadCloned = useCallback(
    (event: OrganizerEventDetailDto, tournament: OrganizerTournamentDto) => {
      setError(null);
      setDemoState(createClonedDemoState(event, tournament));
    },
    [],
  );

  const toggleShowScores = useCallback(() => {
    setError(null);
    setDemoState(toggleDemoShowScores(getDemoSnapshot()));
  }, []);

  return {
    state,
    activeSamplePreset,
    deskView,
    tvSnapshot,
    error,
    clearError: () => setError(null),
    startRound,
    completeRound,
    updateMatch,
    resetDemo,
    loadSample,
    loadCloned,
    toggleShowScores,
  };
}
