import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HomeScreen } from './screens/HomeScreen';
import { PlayFlow } from './screens/PlayFlow';
import { HerbariumScreen } from './screens/HerbariumScreen';
import { CreateScreen } from './screens/CreateScreen';
import { FeedbackScreen } from './screens/FeedbackScreen';
import { currentSeason, findMystery } from './content/catalog';
import { dayKey } from './lib/dates';
import { createProgress, dayStatus, recordDiscovery, sanitizeProgress, wingColoring, } from './lib/progress';
import { createExperiment, noteCreation, noteDiscoveryDay, noteInvitation, noteListening, noteReplay, noteShare, noteAttempt, registerVisit, startSession, } from './lib/experiment';
import { localStore, readJson, writeJson } from './lib/storage';
import { resolveMode, storagePrefix } from './lib/mode';
import { buildShareUrl, shareOrCopy } from './lib/share';
import { getAudioEngine } from './lib/audioEngine';
const season = currentSeason;
export function App() {
    const mode = useMemo(() => resolveMode(window.location.search), []);
    const prefix = storagePrefix(mode);
    const progressKey = `${prefix}progress`;
    const experimentKey = `${prefix}experiment`;
    const [progress, setProgress] = useState(() => sanitizeProgress(readJson(localStore, progressKey, null), season));
    const [experiment, setExperiment] = useState(() => {
        const stored = readJson(localStore, experimentKey, null);
        return stored && stored.version === 1 ? stored : createExperiment(new Date().toISOString());
    });
    const [route, setRoute] = useState(() => {
        if (mode.kind === 'shared') {
            const mystery = findMystery(mode.mysteryId);
            if (mystery)
                return { name: 'play', mystery };
        }
        return { name: 'home' };
    });
    const [toast, setToast] = useState(null);
    const visited = useRef(false);
    useEffect(() => {
        writeJson(localStore, progressKey, progress);
    }, [progress, progressKey]);
    useEffect(() => {
        writeJson(localStore, experimentKey, experiment);
    }, [experiment, experimentKey]);
    useEffect(() => {
        if (visited.current)
            return;
        visited.current = true;
        setExperiment((value) => startSession(registerVisit(value, dayKey())));
    }, []);
    useEffect(() => {
        if (!toast)
            return;
        const timer = window.setTimeout(() => setToast(null), 3600);
        return () => window.clearTimeout(timer);
    }, [toast]);
    useEffect(() => {
        return () => getAudioEngine().stop();
    }, []);
    const status = dayStatus(progress, season, dayKey(), { allUnlocked: mode.kind === 'demo' });
    const coloring = wingColoring(progress, season);
    const lastDiscovery = useMemo(() => {
        const last = progress.discoveries[progress.discoveries.length - 1];
        if (!last)
            return null;
        const mystery = season.mysteries.find((item) => item.id === last.mysteryId);
        return mystery ? { mystery, discovery: last } : null;
    }, [progress.discoveries]);
    const startFlow = (mystery, startAt) => {
        setProgress((value) => ({ ...value, introSeen: true }));
        setRoute({ name: 'play', mystery, startAt });
    };
    const handleDiscovery = useCallback((mystery) => (input) => {
        const today = dayKey();
        setProgress((value) => recordDiscovery(value, season, {
            mysteryId: mystery.id,
            today,
            nowIso: new Date().toISOString(),
            word: input.word,
            attempts: input.attempts,
            replays: input.replays,
            listeningMs: input.listeningMs,
        }));
        setExperiment((value) => noteDiscoveryDay(value, mystery.id, today));
        setToast('Ce petit rien rejoint ton herbier.');
    }, []);
    const shareMystery = useCallback(async (mystery) => {
        const url = buildShareUrl(window.location.href, mystery.id);
        const outcome = await shareOrCopy({
            title: 'Minute Papillon•°',
            text: 'Un petit mystère sonore t’attend. Écoute, devine, puis découvre.',
            url,
        });
        if (outcome === 'shared' || outcome === 'copied') {
            setExperiment((value) => noteShare(value));
        }
        return outcome;
    }, []);
    const activeId = route.name === 'play' ? route.mystery.id : 'inconnu';
    const onAttempt = useCallback(() => setExperiment((value) => noteAttempt(value, activeId)), [activeId]);
    const onReplay = useCallback(() => setExperiment((value) => noteReplay(value, activeId)), [activeId]);
    const onListening = useCallback((durationMs) => setExperiment((value) => noteListening(value, activeId, durationMs)), [activeId]);
    const deleteAll = () => {
        localStore.remove(progressKey);
        localStore.remove(experimentKey);
        setProgress(createProgress());
        setExperiment(createExperiment(new Date().toISOString()));
        setToast('Tes données locales ont été effacées.');
        setRoute({ name: 'home' });
    };
    const leaveDemo = () => {
        const url = new URL(window.location.href);
        url.search = '';
        window.location.assign(url.toString());
    };
    return (_jsxs("main", { className: "app", children: [route.name === 'home' ? (_jsx(HomeScreen, { season: season, mode: mode, status: status, coloring: coloring, discoveredCount: progress.discoveries.length, introSeen: progress.introSeen, lastDiscovery: lastDiscovery, onStart: () => {
                    if (status.kind === 'available')
                        startFlow(status.mystery);
                }, onOpenHerbarium: () => setRoute({ name: 'herbarium' }), onOpenCreate: () => setRoute({ name: 'create' }), onOpenFeedback: () => setRoute({ name: 'feedback' }), onReplayLast: () => {
                    if (lastDiscovery)
                        startFlow(lastDiscovery.mystery, 'contemplate');
                }, onRestartDemo: () => {
                    setProgress(createProgress());
                    setToast('La démonstration recommence.');
                }, onLeaveDemo: leaveDemo })) : null, route.name === 'play' ? (_jsx(PlayFlow, { mystery: route.mystery, startAt: route.startAt ?? 'guess', onDiscovery: handleDiscovery(route.mystery), onExit: (to) => {
                    if (mode.kind === 'shared') {
                        setRoute({ name: 'shared-end' });
                        return;
                    }
                    setRoute(to === 'home' ? { name: 'home' } : { name: 'herbarium' });
                }, onShareMystery: () => shareMystery(route.mystery), onInvitationOpened: () => setExperiment((value) => noteInvitation(value)), onCreateMystery: () => setRoute({ name: 'create' }), onAttempt: onAttempt, onReplay: onReplay, onListening: onListening }, `${route.mystery.id}-${route.startAt ?? 'guess'}`)) : null, route.name === 'shared-end' ? (_jsx("div", { className: "screen", children: _jsxs("div", { className: "stack stack--loose", children: [_jsx("p", { className: "eyebrow", children: "Myst\u00E8re partag\u00E9" }), _jsx("h1", { className: "tagline", children: "Les petits riens continuent dehors." }), _jsx("p", { className: "lead", children: "Ce myst\u00E8re \u00E9tait un d\u00E9tour. Ta propre s\u00E9rie de petits riens t\u2019attend, sans rien bousculer." }), _jsx("div", { className: "actions", children: _jsx("a", { className: "btn btn--primary btn--wide", href: import.meta.env.BASE_URL, children: "D\u00E9couvrir mon myst\u00E8re du jour" }) })] }) })) : null, route.name === 'herbarium' ? (_jsx(HerbariumScreen, { season: season, progress: progress, onBack: () => setRoute({ name: 'home' }), onOpenMystery: (mystery) => startFlow(mystery, 'contemplate') })) : null, route.name === 'create' ? (_jsx(CreateScreen, { onBack: () => setRoute({ name: 'home' }), onCreation: () => setExperiment((value) => noteCreation(value)) })) : null, route.name === 'feedback' ? (_jsx(FeedbackScreen, { experiment: experiment, progress: progress, season: season, onUpdateExperiment: setExperiment, onDeleteAll: deleteAll, onBack: () => setRoute({ name: 'home' }) })) : null, toast ? (_jsx("p", { className: "toast", role: "status", children: toast })) : null] }));
}
