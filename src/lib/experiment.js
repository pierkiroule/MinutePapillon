export function createExperiment(nowIso) {
    return {
        version: 1,
        firstVisit: nowIso,
        visitDays: [],
        sessions: 0,
        mysteries: {},
        invitationsOpened: 0,
        sharesTriggered: 0,
        creationsMade: 0,
        answers: { noticedSound: '', wantedToShare: '', nextSeason: '' },
    };
}
function metrics(state, mysteryId) {
    return state.mysteries[mysteryId] ?? { attempts: 0, replays: 0, listeningMs: 0, discoveredDay: null };
}
function withMetrics(state, mysteryId, patch) {
    return {
        ...state,
        mysteries: { ...state.mysteries, [mysteryId]: { ...metrics(state, mysteryId), ...patch } },
    };
}
export function registerVisit(state, day) {
    if (state.visitDays.includes(day))
        return state;
    return { ...state, visitDays: [...state.visitDays, day].sort() };
}
export function startSession(state) {
    return { ...state, sessions: state.sessions + 1 };
}
export function noteAttempt(state, mysteryId) {
    return withMetrics(state, mysteryId, { attempts: metrics(state, mysteryId).attempts + 1 });
}
export function noteReplay(state, mysteryId) {
    return withMetrics(state, mysteryId, { replays: metrics(state, mysteryId).replays + 1 });
}
export function noteListening(state, mysteryId, durationMs) {
    if (!Number.isFinite(durationMs) || durationMs <= 0)
        return state;
    const previous = metrics(state, mysteryId).listeningMs;
    return withMetrics(state, mysteryId, {
        listeningMs: Math.min(previous + Math.round(durationMs), 3600000),
    });
}
export function noteDiscoveryDay(state, mysteryId, day) {
    return withMetrics(state, mysteryId, { discoveredDay: day });
}
export function noteInvitation(state) {
    return { ...state, invitationsOpened: state.invitationsOpened + 1 };
}
export function noteShare(state) {
    return { ...state, sharesTriggered: state.sharesTriggered + 1 };
}
export function noteCreation(state) {
    return { ...state, creationsMade: state.creationsMade + 1 };
}
export function setAnswer(state, key, value) {
    return { ...state, answers: { ...state.answers, [key]: value.slice(0, 500) } };
}
/** Bilan volontairement exportable : sans identité, sans mots personnels. */
export function exportExperiment(state, nowIso) {
    const payload = {
        application: 'Minute Papillon',
        nature: 'bilan local d’expérimentation, sans identifiant personnel',
        exportedAt: nowIso,
        firstVisit: state.firstVisit,
        visitDays: state.visitDays,
        visitsCount: state.visitDays.length,
        sessions: state.sessions,
        mysteries: Object.fromEntries(Object.entries(state.mysteries).map(([id, value]) => [
            id,
            {
                attempts: value.attempts,
                replays: value.replays,
                listeningSeconds: Math.round(value.listeningMs / 1000),
                discoveredDay: value.discoveredDay,
            },
        ])),
        discoveriesCount: Object.values(state.mysteries).filter((m) => m.discoveredDay).length,
        invitationsOpened: state.invitationsOpened,
        sharesTriggered: state.sharesTriggered,
        creationsMade: state.creationsMade,
        answers: state.answers,
    };
    return JSON.stringify(payload, null, 2);
}
