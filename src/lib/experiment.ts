/**
 * Mesures d'expérimentation, strictement locales. Aucune identité, aucune
 * transmission automatique, aucun mot personnel, aucun enregistrement.
 */
export interface MysteryMetrics {
  attempts: number;
  replays: number;
  listeningMs: number;
  discoveredDay: string | null;
}

export interface SeasonAnswers {
  noticedSound: string;
  wantedToShare: string;
  nextSeason: string;
}

export interface ExperimentState {
  version: 1;
  firstVisit: string;
  visitDays: string[];
  sessions: number;
  mysteries: Record<string, MysteryMetrics>;
  invitationsOpened: number;
  /** Actions de partage déclenchées, et non partages effectivement reçus. */
  sharesTriggered: number;
  creationsMade: number;
  /** Propositions de photos préparées sur cet appareil, jamais transmises seules. */
  photoProposals: number;
  answers: SeasonAnswers;
}

export function createExperiment(nowIso: string): ExperimentState {
  return {
    version: 1,
    firstVisit: nowIso,
    visitDays: [],
    sessions: 0,
    mysteries: {},
    invitationsOpened: 0,
    sharesTriggered: 0,
    creationsMade: 0,
    photoProposals: 0,
    answers: { noticedSound: '', wantedToShare: '', nextSeason: '' },
  };
}

function metrics(state: ExperimentState, mysteryId: string): MysteryMetrics {
  return state.mysteries[mysteryId] ?? { attempts: 0, replays: 0, listeningMs: 0, discoveredDay: null };
}

function withMetrics(
  state: ExperimentState,
  mysteryId: string,
  patch: Partial<MysteryMetrics>,
): ExperimentState {
  return {
    ...state,
    mysteries: { ...state.mysteries, [mysteryId]: { ...metrics(state, mysteryId), ...patch } },
  };
}

export function registerVisit(state: ExperimentState, day: string): ExperimentState {
  if (state.visitDays.includes(day)) return state;
  return { ...state, visitDays: [...state.visitDays, day].sort() };
}

export function startSession(state: ExperimentState): ExperimentState {
  return { ...state, sessions: state.sessions + 1 };
}

export function noteAttempt(state: ExperimentState, mysteryId: string): ExperimentState {
  return withMetrics(state, mysteryId, { attempts: metrics(state, mysteryId).attempts + 1 });
}

export function noteReplay(state: ExperimentState, mysteryId: string): ExperimentState {
  return withMetrics(state, mysteryId, { replays: metrics(state, mysteryId).replays + 1 });
}

export function noteListening(
  state: ExperimentState,
  mysteryId: string,
  durationMs: number,
): ExperimentState {
  if (!Number.isFinite(durationMs) || durationMs <= 0) return state;
  const previous = metrics(state, mysteryId).listeningMs;
  return withMetrics(state, mysteryId, {
    listeningMs: Math.min(previous + Math.round(durationMs), 3_600_000),
  });
}

export function noteDiscoveryDay(
  state: ExperimentState,
  mysteryId: string,
  day: string,
): ExperimentState {
  return withMetrics(state, mysteryId, { discoveredDay: day });
}

export function notePhotoProposal(state: ExperimentState): ExperimentState {
  return { ...state, photoProposals: state.photoProposals + 1 };
}

export function noteInvitation(state: ExperimentState): ExperimentState {
  return { ...state, invitationsOpened: state.invitationsOpened + 1 };
}

export function noteShare(state: ExperimentState): ExperimentState {
  return { ...state, sharesTriggered: state.sharesTriggered + 1 };
}

export function noteCreation(state: ExperimentState): ExperimentState {
  return { ...state, creationsMade: state.creationsMade + 1 };
}

export function setAnswer(
  state: ExperimentState,
  key: keyof SeasonAnswers,
  value: string,
): ExperimentState {
  return { ...state, answers: { ...state.answers, [key]: value.slice(0, 500) } };
}

/** Bilan volontairement exportable : sans identité, sans mots personnels. */
export function exportExperiment(state: ExperimentState, nowIso: string): string {
  const payload = {
    application: 'La minute du papillon sonore',
    nature: 'bilan local d’expérimentation, sans identifiant personnel',
    exportedAt: nowIso,
    firstVisit: state.firstVisit,
    visitDays: state.visitDays,
    visitsCount: state.visitDays.length,
    sessions: state.sessions,
    mysteries: Object.fromEntries(
      Object.entries(state.mysteries).map(([id, value]) => [
        id,
        {
          attempts: value.attempts,
          replays: value.replays,
          listeningSeconds: Math.round(value.listeningMs / 1000),
          discoveredDay: value.discoveredDay,
        },
      ]),
    ),
    discoveriesCount: Object.values(state.mysteries).filter((m) => m.discoveredDay).length,
    invitationsOpened: state.invitationsOpened,
    sharesTriggered: state.sharesTriggered,
    creationsMade: state.creationsMade,
    photoProposals: state.photoProposals,
    answers: state.answers,
  };
  return JSON.stringify(payload, null, 2);
}
