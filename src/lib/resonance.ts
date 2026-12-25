import { isValidDayKey } from './dates';
import type { Season } from '../content/types';

/**
 * Carnet de résonances : un mot ou une pensée par mystère, gardé uniquement
 * sur l'appareil. Aucune analyse, aucune transmission.
 */
export interface ResonanceNote {
  mysteryId: string;
  dayKey: string;
  createdAt: string;
  word: string | null;
  thought: string | null;
}

export interface ResonanceState {
  version: 1;
  notes: ResonanceNote[];
}

export function createResonance(): ResonanceState {
  return { version: 1, notes: [] };
}

const LIMIT = 280;

export function sanitizeResonance(raw: unknown, season: Season): ResonanceState {
  const state = createResonance();
  if (!raw || typeof raw !== 'object') return state;
  const known = new Set(season.mysteries.map((m) => m.id));
  const seen = new Set<string>();
  for (const item of Array.isArray((raw as Partial<ResonanceState>).notes) ? (raw as ResonanceState).notes : []) {
    if (!item || typeof item !== 'object') continue;
    const note = item as Partial<ResonanceNote>;
    if (typeof note.mysteryId !== 'string' || !known.has(note.mysteryId) || seen.has(note.mysteryId)) continue;
    seen.add(note.mysteryId);
    state.notes.push({
      mysteryId: note.mysteryId,
      dayKey: isValidDayKey(note.dayKey) ? note.dayKey : '1970-01-01',
      createdAt: typeof note.createdAt === 'string' ? note.createdAt : new Date(0).toISOString(),
      word: clean(note.word, 40),
      thought: clean(note.thought, LIMIT),
    });
  }
  return state;
}

function clean(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().replace(/\s+/g, ' ').slice(0, max);
  return trimmed || null;
}

export function recordResonance(
  state: ResonanceState,
  input: { mysteryId: string; dayKey: string; createdAt: string; word?: string | null; thought?: string | null },
): ResonanceState {
  const note: ResonanceNote = {
    mysteryId: input.mysteryId,
    dayKey: input.dayKey,
    createdAt: input.createdAt,
    word: clean(input.word, 40),
    thought: clean(input.thought, LIMIT),
  };
  const others = state.notes.filter((item) => item.mysteryId !== input.mysteryId);
  return { version: 1, notes: [...others, note] };
}

export function noteOf(state: ResonanceState, mysteryId: string): ResonanceNote | undefined {
  return state.notes.find((note) => note.mysteryId === mysteryId);
}
