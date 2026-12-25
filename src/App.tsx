import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HomeScreen } from './screens/HomeScreen';
import { PlayFlow } from './screens/PlayFlow';
import type { DiscoveryInput } from './screens/PlayFlow';
import { HerbariumScreen } from './screens/HerbariumScreen';
import { CreateScreen } from './screens/CreateScreen';
import { FeedbackScreen } from './screens/FeedbackScreen';
import { PhotoScreen } from './screens/PhotoScreen';
import { ResonanceFlow } from './screens/ResonanceFlow';
import { StudioScreen } from './screens/StudioScreen';
import { currentSeason, findMystery } from './content/catalog';
import { drawMystery } from './lib/draw';
import { recordResonance, sanitizeResonance } from './lib/resonance';
import type { ResonanceState } from './lib/resonance';
import { sanitizeStudio } from './lib/studio';
import type { StudioState } from './lib/studio';
import { dayKey } from './lib/dates';
import {
  createProgress,
  recordDiscovery,
  sanitizeProgress,
  wingColoring,
} from './lib/progress';
import type { DayStatus, ProgressState } from './lib/progress';
import {
  createExperiment,
  noteCreation,
  notePhotoProposal,
  noteDiscoveryDay,
  noteInvitation,
  noteListening,
  noteReplay,
  noteShare,
  noteAttempt,
  registerVisit,
  startSession,
} from './lib/experiment';
import type { ExperimentState } from './lib/experiment';
import { localStore, readJson, writeJson } from './lib/storage';
import { resolveMode, storagePrefix } from './lib/mode';
import { buildShareUrl, shareOrCopy } from './lib/share';
import { getAudioEngine } from './lib/audioEngine';
import type { Mystery } from './content/types';

type Route =
  | { name: 'home' }
  | { name: 'play'; mystery: Mystery; startAt?: 'guess' | 'contemplate' }
  | { name: 'herbarium' }
  | { name: 'create' }
  | { name: 'feedback' }
  | { name: 'photo'; mysteryId?: string }
  | { name: 'resonance'; mystery: Mystery }
  | { name: 'studio' }
  | { name: 'shared-end' };

const season = currentSeason;

export function App() {
  const mode = useMemo(() => resolveMode(window.location.search), []);
  const prefix = storagePrefix(mode);
  const progressKey = `${prefix}progress`;
  const experimentKey = `${prefix}experiment`;

  const [progress, setProgress] = useState<ProgressState>(() =>
    sanitizeProgress(readJson<unknown>(localStore, progressKey, null), season),
  );
  const [experiment, setExperiment] = useState<ExperimentState>(() => {
    const stored = readJson<ExperimentState | null>(localStore, experimentKey, null);
    return stored && stored.version === 1 ? stored : createExperiment(new Date().toISOString());
  });
  const [route, setRoute] = useState<Route>(() => {
    if (mode.kind === 'shared') {
      const mystery = findMystery(mode.mysteryId);
      if (mystery) return { name: 'play', mystery };
    }
    return { name: 'home' };
  });
  const resonanceKey = `${prefix}resonance`;
  const studioKey = `${prefix}studio`;
  const [resonance, setResonance] = useState<ResonanceState>(() =>
    sanitizeResonance(readJson<unknown>(localStore, resonanceKey, null), season),
  );
  const [studio, setStudio] = useState<StudioState>(() =>
    sanitizeStudio(readJson<unknown>(localStore, studioKey, null), season),
  );
  const [toast, setToast] = useState<string | null>(null);
  const visited = useRef(false);

  useEffect(() => {
    writeJson(localStore, progressKey, progress);
  }, [progress, progressKey]);

  useEffect(() => {
    writeJson(localStore, experimentKey, experiment);
  }, [experiment, experimentKey]);

  useEffect(() => {
    writeJson(localStore, resonanceKey, resonance);
  }, [resonance, resonanceKey]);

  useEffect(() => {
    writeJson(localStore, studioKey, studio);
  }, [studio, studioKey]);

  useEffect(() => {
    if (visited.current) return;
    visited.current = true;
    setExperiment((value) => startSession(registerVisit(value, dayKey())));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    return () => getAudioEngine().stop();
  }, []);

  // Tirage au hasard parmi les sons validés encore inconnus, sans répétition.
  const discoveredIds = progress.discoveries.map((item) => item.mysteryId);
  const drawKey = `${discoveredIds.length}-${studio.disabled.join(',')}-${mode.kind}`;
  const drawn = useMemo(
    () => drawMystery(season, discoveredIds, { disabled: studio.disabled }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [drawKey, season],
  );
  const status: DayStatus = drawn
    ? { kind: 'available', index: progress.discoveries.length, mystery: drawn }
    : { kind: 'season-complete', index: progress.discoveries.length, mystery: null };
  const coloring = wingColoring(progress, season);
  const lastDiscovery = useMemo(() => {
    const last = progress.discoveries[progress.discoveries.length - 1];
    if (!last) return null;
    const mystery = season.mysteries.find((item) => item.id === last.mysteryId);
    return mystery ? { mystery, discovery: last } : null;
  }, [progress.discoveries]);

  const startFlow = (mystery: Mystery, startAt?: 'guess' | 'contemplate') => {
    setProgress((value) => ({ ...value, introSeen: true }));
    setRoute({ name: 'play', mystery, startAt });
  };

  const handleDiscovery = useCallback(
    (mystery: Mystery) => (input: DiscoveryInput) => {
      const today = dayKey();
      setProgress((value) =>
        recordDiscovery(value, season, {
          mysteryId: mystery.id,
          today,
          nowIso: new Date().toISOString(),
          word: input.word,
          attempts: input.attempts,
          replays: input.replays,
          listeningMs: input.listeningMs,
        }),
      );
      setExperiment((value) => noteDiscoveryDay(value, mystery.id, today));
      setToast('Ce petit rien rejoint ton herbier.');
    },
    [],
  );

  const shareMystery = useCallback(
    async (mystery: Mystery) => {
      const url = buildShareUrl(window.location.href, mystery.id);
      const outcome = await shareOrCopy({
        title: 'La minute du papillon sonore',
        text: 'Un petit mystère sonore t’attend. Écoute, devine, puis découvre.',
        url,
      });
      if (outcome === 'shared' || outcome === 'copied') {
        setExperiment((value) => noteShare(value));
      }
      return outcome;
    },
    [],
  );

  const activeId = route.name === 'play' ? route.mystery.id : 'inconnu';
  const onAttempt = useCallback(
    () => setExperiment((value) => noteAttempt(value, activeId)),
    [activeId],
  );
  const onReplay = useCallback(
    () => setExperiment((value) => noteReplay(value, activeId)),
    [activeId],
  );
  const onListening = useCallback(
    (durationMs: number) => setExperiment((value) => noteListening(value, activeId, durationMs)),
    [activeId],
  );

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

  return (
    <main className="app">
      {route.name === 'home' ? (
        <HomeScreen
          season={season}
          mode={mode}
          status={status}
          coloring={coloring}
          discoveredCount={progress.discoveries.length}
          introSeen={progress.introSeen}
          lastDiscovery={lastDiscovery}
          onStart={() => {
            if (status.kind === 'available') startFlow(status.mystery);
          }}
          onOpenHerbarium={() => setRoute({ name: 'herbarium' })}
          onOpenCreate={() => setRoute({ name: 'create' })}
          onOpenPhoto={() => setRoute({ name: 'photo' })}
          onOpenFeedback={() => setRoute({ name: 'feedback' })}
          onOpenResonance={() => {
            const next = drawn ?? season.mysteries[0];
            setRoute({ name: 'resonance', mystery: next });
          }}
          onOpenStudio={() => setRoute({ name: 'studio' })}
          onReplayLast={() => {
            if (lastDiscovery) startFlow(lastDiscovery.mystery, 'contemplate');
          }}
          onRestartDemo={() => {
            setProgress(createProgress());
            setToast('La démonstration recommence.');
          }}
          onLeaveDemo={leaveDemo}
        />
      ) : null}

      {route.name === 'play' ? (
        <PlayFlow
          key={`${route.mystery.id}-${route.startAt ?? 'guess'}`}
          mystery={route.mystery}
          startAt={route.startAt ?? 'guess'}
          onDiscovery={handleDiscovery(route.mystery)}
          onExit={(to) => {
            if (mode.kind === 'shared') {
              setRoute({ name: 'shared-end' });
              return;
            }
            setRoute(to === 'home' ? { name: 'home' } : { name: 'herbarium' });
          }}
          onShareMystery={() => shareMystery(route.mystery)}
          onInvitationOpened={() => setExperiment((value) => noteInvitation(value))}
          onCreateMystery={() => setRoute({ name: 'create' })}
          onProposePhoto={() => setRoute({ name: 'photo', mysteryId: route.mystery.id })}
          onAttempt={onAttempt}
          onReplay={onReplay}
          onListening={onListening}
        />
      ) : null}

      {route.name === 'shared-end' ? (
        <div className="screen">
          <div className="stack stack--loose">
            <p className="eyebrow">Mystère partagé</p>
            <h1 className="tagline">Les petits riens continuent dehors.</h1>
            <p className="lead">
              Ce mystère était un détour. Ta propre série de petits riens t’attend, sans rien
              bousculer.
            </p>
            <div className="actions">
              <a className="btn btn--primary btn--wide" href={import.meta.env.BASE_URL}>
                Découvrir mon mystère du jour
              </a>
            </div>
          </div>
        </div>
      ) : null}

      {route.name === 'herbarium' ? (
        <HerbariumScreen
          season={season}
          progress={progress}
          onBack={() => setRoute({ name: 'home' })}
          onOpenMystery={(mystery) => startFlow(mystery, 'contemplate')}
        />
      ) : null}

      {route.name === 'create' ? (
        <CreateScreen
          onBack={() => setRoute({ name: 'home' })}
          onCreation={() => setExperiment((value) => noteCreation(value))}
        />
      ) : null}

      {route.name === 'photo' ? (
        <PhotoScreen
          season={season}
          initialMysteryId={route.mysteryId ?? (status.kind === 'available' ? status.mystery.id : undefined)}
          onBack={() => setRoute({ name: 'home' })}
          onProposed={() => {
            setExperiment((value) => notePhotoProposal(value));
            setToast('Proposition gardée sur cet appareil.');
          }}
        />
      ) : null}

      {route.name === 'resonance' ? (
        <ResonanceFlow
          key={route.mystery.id}
          mystery={route.mystery}
          onExit={() => setRoute({ name: 'home' })}
          onKeep={(input) => {
            setResonance((value) =>
              recordResonance(value, {
                mysteryId: route.mystery.id,
                dayKey: dayKey(),
                createdAt: new Date().toISOString(),
                word: input.word,
                thought: input.thought,
              }),
            );
            setToast(input.word || input.thought ? 'Gardé dans ton carnet.' : 'La résonance reste en toi.');
            setRoute({ name: 'home' });
          }}
        />
      ) : null}

      {route.name === 'studio' ? (
        <StudioScreen
          season={season}
          studio={studio}
          onUpdate={setStudio}
          onBack={() => setRoute({ name: 'home' })}
          onPreview={(mysteryId, mode) => {
            const mystery = findMystery(mysteryId);
            if (!mystery) return;
            setRoute(mode === 'jeu' ? { name: 'play', mystery } : { name: 'resonance', mystery });
          }}
        />
      ) : null}

      {route.name === 'feedback' ? (
        <FeedbackScreen
          experiment={experiment}
          progress={progress}
          season={season}
          onUpdateExperiment={setExperiment}
          onDeleteAll={deleteAll}
          onBack={() => setRoute({ name: 'home' })}
        />
      ) : null}

      {toast ? (
        <p className="toast" role="status">
          {toast}
        </p>
      ) : null}
    </main>
  );
}
