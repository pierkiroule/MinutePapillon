export const MAX_ATTEMPTS = 3;

export const GENTLE_MESSAGES = [
  'Et si c’était autre chose ?',
  'Écoute encore un instant…',
  'Un petit indice se cache peut-être dans ce son.',
];

export interface QuizState {
  attempts: number;
  wrongIds: string[];
  revealed: boolean;
  found: boolean;
}

export function createQuiz(): QuizState {
  return { attempts: 0, wrongIds: [], revealed: false, found: false };
}

export interface QuizOutcome extends QuizState {
  lastOutcome: 'correct' | 'wrong' | 'exhausted' | 'ignored';
  message: string | null;
}

/** Trois essais, aucune pénalité, révélation naturelle dans tous les cas. */
export function answerQuiz(state: QuizState, optionId: string, correctId: string): QuizOutcome {
  if (state.revealed) {
    return { ...state, lastOutcome: 'ignored', message: null };
  }
  if (state.wrongIds.includes(optionId)) {
    return { ...state, lastOutcome: 'ignored', message: null };
  }
  const attempts = state.attempts + 1;
  if (optionId === correctId) {
    return {
      attempts,
      wrongIds: state.wrongIds,
      revealed: true,
      found: true,
      lastOutcome: 'correct',
      message: 'Tu l’as reconnu.',
    };
  }
  const wrongIds = [...state.wrongIds, optionId];
  if (attempts >= MAX_ATTEMPTS) {
    return {
      attempts,
      wrongIds,
      revealed: true,
      found: false,
      lastOutcome: 'exhausted',
      message: 'Ce son était plus discret que prévu.',
    };
  }
  return {
    attempts,
    wrongIds,
    revealed: false,
    found: false,
    lastOutcome: 'wrong',
    message: GENTLE_MESSAGES[(attempts - 1) % GENTLE_MESSAGES.length],
  };
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Ordre aléatoire mais stable pendant toute la partie. */
export function shuffleOptions<T>(items: T[], seed: string): T[] {
  const random = mulberry32(hashSeed(seed));
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
