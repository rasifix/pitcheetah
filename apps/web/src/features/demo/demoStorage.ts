import {
  createSampleDemoState,
  getActiveSamplePreset,
} from './demoFixture';
import type { DemoSamplePreset, DemoState } from './demoFixture';

export const DEMO_STORAGE_KEY = 'pitcheetah_demo_state_v1';
export const DEMO_PRESETS_STORAGE_KEY = 'pitcheetah_demo_presets_v1';
export const DEMO_SYNC_CHANNEL = 'pitcheetah-demo-sync';

type Listener = () => void;

const listeners = new Set<Listener>();
let currentState: DemoState | null = null;
let presetCache: Partial<Record<DemoSamplePreset, DemoState>> = {};
let channel: BroadcastChannel | null = null;
let initializedListeners = false;

function isValidDemoState(value: unknown): value is DemoState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<DemoState>;
  return (
    typeof candidate.version === 'number' &&
    typeof candidate.updatedAt === 'number' &&
    Boolean(candidate.source && typeof candidate.source === 'object') &&
    Boolean(candidate.event && typeof candidate.event.name === 'string') &&
    Boolean(
      candidate.tournament &&
        typeof candidate.tournament.id === 'string' &&
        Array.isArray(candidate.tournament.matches),
    ) &&
    Boolean(
      candidate.initialTournament &&
        typeof candidate.initialTournament.id === 'string',
    ) &&
    Boolean(candidate.rosters && Array.isArray(candidate.rosters.items))
  );
}

function readFromStorage(): DemoState | null {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidDemoState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeToStorage(state: DemoState): void {
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota or restricted-mode errors
  }
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function applyIncomingState(incoming: DemoState): void {
  if (
    currentState &&
    incoming.updatedAt <= currentState.updatedAt &&
    incoming.version <= currentState.version
  ) {
    return;
  }
  currentState = incoming;
  notifyListeners();
}

function ensureCrossTabSync(): void {
  if (initializedListeners || typeof window === 'undefined') return;
  initializedListeners = true;

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(DEMO_SYNC_CHANNEL);
      channel.onmessage = (event: MessageEvent<unknown>) => {
        if (isValidDemoState(event.data)) {
          applyIncomingState(event.data);
        }
      };
    }
  } catch {
    channel = null;
  }

  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key !== DEMO_STORAGE_KEY || !event.newValue) return;
    try {
      const parsed: unknown = JSON.parse(event.newValue);
      if (isValidDemoState(parsed)) {
        applyIncomingState(parsed);
      }
    } catch {
      // ignore invalid storage payload
    }
  });
}

export function getDemoSnapshot(): DemoState {
  ensureCrossTabSync();
  if (!currentState) {
    currentState = readFromStorage() ?? createSampleDemoState();
    writeToStorage(currentState);
  }
  return currentState;
}

function readPresetCache(): Partial<Record<DemoSamplePreset, DemoState>> {
  try {
    const raw = window.localStorage.getItem(DEMO_PRESETS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const result: Partial<Record<DemoSamplePreset, DemoState>> = {};
    for (const key of ['standard', 'large'] as const) {
      const candidate = (parsed as Record<string, unknown>)[key];
      if (isValidDemoState(candidate)) {
        result[key] = candidate;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function writePresetCache(
  cache: Partial<Record<DemoSamplePreset, DemoState>>,
): void {
  try {
    window.localStorage.setItem(DEMO_PRESETS_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage quota or restricted-mode errors
  }
}

function saveStateToPresetCache(state: DemoState): void {
  const preset = getActiveSamplePreset(state.source);
  if (!preset) return;
  presetCache = {
    ...readPresetCache(),
    ...presetCache,
    [preset]: state,
  };
  writePresetCache(presetCache);
}

export function setDemoState(next: DemoState): DemoState {
  ensureCrossTabSync();
  const prev = getDemoSnapshot();
  const stamped: DemoState = {
    ...next,
    version: Math.max(prev.version + 1, next.version),
    updatedAt: Math.max(Date.now(), prev.updatedAt + 1),
  };
  currentState = stamped;
  writeToStorage(stamped);
  saveStateToPresetCache(stamped);
  try {
    channel?.postMessage(stamped);
  } catch {
    // ignore postMessage errors
  }
  notifyListeners();
  return stamped;
}

export function switchSamplePreset(preset: DemoSamplePreset): DemoState {
  const prev = getDemoSnapshot();
  saveStateToPresetCache(prev);
  const activePreset = getActiveSamplePreset(prev.source);
  if (activePreset === preset) {
    return prev;
  }
  const mergedCache = { ...readPresetCache(), ...presetCache };
  const target = mergedCache[preset] ?? createSampleDemoState(preset);
  return setDemoState(target);
}

export function subscribeDemoStore(listener: Listener): () => void {
  ensureCrossTabSync();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Resets module-level cache (used by tests to isolate state between runs).
 */
export function resetDemoStoreForTests(): void {
  currentState = null;
  presetCache = {};
  try {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
    window.localStorage.removeItem(DEMO_PRESETS_STORAGE_KEY);
  } catch {
    // ignore
  }
}
