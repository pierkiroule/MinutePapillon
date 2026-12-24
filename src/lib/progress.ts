import { isValidDayKey } from './dates';
import type { Mystery, Season } from '../content/types';

export interface Discovery {
  mysteryId: string;
  /** Jour calendaire local de la découverte (`AAAA-MM-JJ`). */
  dayKey: string;
  discoveredAt: string;
  word: string | null;
  attempts: number;
  replays: number;
  listeningMs: number;
}

export interface ProgressState {
  version: 1;
  introSeen: boolean;
  lastDiscoveryDayKey: string | null;
  discoveries: Discovery[];
}

export type DayStatus =
  | { kind: 'available'; index: number; mystery: Mystery }
  | { kind: 'tomorrow'; index: number; mystery: Mystery | null }
  | { kind: 'season-complete'; index: number; mystery: null };

export function createProgress(): ProgressState {
  return { version: 1, introSeen: false, lastDiscoveryDayKey: null, discoveries: [] };
}

/** Nettoie un état lu depuis le stockage : on ne garde que ce qui est exploitable. */
export function sanitizeProgress(raw: unknown, season: Season): ProgressState {
  const state = createProgress();
  if (!raw || typeof raw !== 'object') return state;
  const candidate = raw as Partial<ProgressState>;
  state.introSeen = candidate.introSeen === true;
  if (isValidDayKey(candidate.lastDiscoveryDayKey)) {
    state.lastDiscoveryDayKey = candidate.lastDiscoveryDayKey;
  }
  const known = new Set(season.mysteries.map((m) => m.id));
  const seen = new Set<string>();
  for (const item of Array.isArray(candidate.discoveries) ? candidate.discoveries : []) {
    if (!item || typeof item !== 'object') continue;
    const discovery = item as Partial<Discovery>;
    if (typeof discovery.mysteryId !== 'string' || !known.has(discovery.mysteryId)) continue;
    if (seen.has(discovery.mysteryId)) continue;
    seen.add(discovery.mysteryId);
    state.discoveries.push({
      mysteryId: discovery.mysteryId,
      dayKey: isValidDayKey(discovery.dayKey) ? discovery.dayKey : '1970-01-01',
      discoveredAt:
        typeof discovery.discoveredAt === 'string'
          ? discovery.discoveredAt
          : new Date(0).toISOString(),
      word: typeof discovery.word === 'string' && discovery.word.trim() ? discovery.word.trim().slice(0, 40) : null,
      attempts: clampInt(discovery.attempts, 1, 3, 1),
      replays: clampInt(discovery.replays, 0, 999, 0),
      listeningMs: clampInt(discovery.listeningMs, 0, 3_600_000, 0),
    });
  }
  // Ordre de la saison, quel que soit l'ordre d'écriture.
  state.discoveries.sort(
    (a, b) => orderOf(a.mysteryId, season) - orderOf(b.mysteryId, season),
  );
  if (!state.lastDiscoveryDayKey && state.discoveries.length > 0) {
    state.lastDiscoveryDayKey = state.discoveries[state.discoveries.length - 1].dayKey;
  }
  return state;
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : fallback;
  return Math.min(max, Math.max(min, n));
}

function orderOf(mysteryId: string, season: Season): number {
  return season.mysteries.find((m) => m.id === mysteryId)?.order ?? Number.MAX_SAFE_INTEGER;
}

export function isDiscovered(state: ProgressState, mysteryId: string): boolean {
  return state.discoveries.some((d) => d.mysteryId === mysteryId);
}

export function discoveryOf(state: ProgressState, mysteryId: string): Discovery | undefined {
  return state.discoveries.find((d) => d.mysteryId === mysteryId);
}

export function discoveredMysteries(state: ProgressState, season: Season): Mystery[] {
  return season.mysteries.filter((mystery) => isDiscovered(state, mystery.id));
}

export function isSeasonComplete(state: ProgressState, season: Season): boolean {
  return season.mysteries.every((mystery) => isDiscovered(state, mystery.id));
}

/**
 * Le premier mystère est disponible immédiatement. Ensuite, un seul mystère
 * s'ouvre par jour calendaire local, et seulement si le précédent est découvert.
 * Une absence ne cumule jamais plusieurs ouvertures.
 */
export function dayStatus(
  state: ProgressState,
  season: Season,
  today: string,
  options: { allUnlocked?: boolean } = {},
): DayStatus {
  const count = state.discoveries.length;
  const next = season.mysteries[count];

  if (options.allUnlocked) {
    if (next) return { kind: 'available', index: count, mystery: next };
    return { kind: 'season-complete', index: count, mystery: null };
  }

  if (!next) return { kind: 'season-complete', index: count, mystery: null };
  if (count === 0) return { kind: 'available', index: 0, mystery: next };

  const last = state.lastDiscoveryDayKey;
  if (!last) return { kind: 'available', index: count, mystery: next };
  if (today > last) return { kind: 'available', index: count, mystery: next };
  return { kind: 'tomorrow', index: count, mystery: next };
}

export interface RecordDiscoveryInput {
  mysteryId: string;
  today: string;
  nowIso: string;
  word: string | null;
  attempts: number;
  replays: number;
  listeningMs: number;
}

export function recordDiscovery(
  state: ProgressState,
  season: Season,
  input: RecordDiscoveryInput,
): ProgressState {
  if (isDiscovered(state, input.mysteryId)) return state;
  if (!season.mysteries.some((m) => m.id === input.mysteryId)) return state;
  const discovery: Discovery = {
    mysteryId: input.mysteryId,
    dayKey: input.today,
    discoveredAt: input.nowIso,
    word: input.word ? input.word.trim().slice(0, 40) || null : null,
    attempts: clampInt(input.attempts, 1, 3, 1),
    replays: clampInt(input.replays, 0, 999, 0),
    listeningMs: clampInt(input.listeningMs, 0, 3_600_000, 0),
  };
  const discoveries = [...state.discoveries, discovery].sort(
    (a, b) => orderOf(a.mysteryId, season) - orderOf(b.mysteryId, season),
  );
  return {
    ...state,
    discoveries,
    lastDiscoveryDayKey: input.today,
  };
}

export interface WingColoring {
  zone: string;
  color: string;
  mysteryId: string;
}

/** La coloration ne dépend que des mystères découverts, jamais des réussites. */
export function wingColoring(state: ProgressState, season: Season): WingColoring[] {
  return discoveredMysteries(state, season).map((mystery) => ({
    zone: mystery.butterflyZone,
    color: mystery.butterflyColor,
    mysteryId: mystery.id,
  }));
}
