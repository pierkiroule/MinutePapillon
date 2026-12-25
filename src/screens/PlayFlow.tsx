import { useCallback, useRef, useState } from 'react';
import { GuessStep } from './GuessStep';
import { RevealStep } from './RevealStep';
import { ResonanceQuizStep } from './ResonanceQuizStep';
import { KeepStep } from './KeepStep';
import { ProlongStep } from './ProlongStep';
import { useMysteryPlayer } from '../lib/useMysteryPlayer';
import type { Mystery } from '../content/types';

export type FlowStep = 'guess' | 'reveal' | 'quiz' | 'keep' | 'prolong';

export interface DiscoveryInput {
  word: string | null;
  attempts: number;
  replays: number;
  listeningMs: number;
}

interface PlayFlowProps {
  mystery: Mystery;
  onDiscovery: (input: DiscoveryInput) => void;
  remaining: number;
  onNextMystery: () => void;
  onExit: (to: 'home' | 'herbarium') => void;
  onShareMystery: () => Promise<'shared' | 'copied' | 'unavailable' | 'cancelled' | 'downloaded'>;
  onInvitationOpened: () => void;
  onCreateMystery: () => void;
  onAttempt: () => void;
  onReplay: () => void;
  onListening: (durationMs: number) => void;
  onStepChange?: (step: FlowStep) => void;
  startAt?: FlowStep;
}

export function PlayFlow({
  mystery,
  onDiscovery,
  remaining,
  onNextMystery,
  onExit,
  onShareMystery,
  onInvitationOpened,
  onCreateMystery,
  onAttempt,
  onReplay,
  onListening,
  onStepChange,
  startAt = 'guess',
}: PlayFlowProps) {
  const [step, setStep] = useState<FlowStep>(startAt);
  const [attempts, setAttempts] = useState(1);
  const [replays, setReplays] = useState(0);
  const [contemplativeMs, setContemplativeMs] = useState(0);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const headingRef = useRef<HTMLDivElement>(null);

  const player = useMysteryPlayer(mystery, {
    onReplay: () => {
      setReplays((value) => value + 1);
      onReplay();
    },
    onListening: (durationMs, range) => {
      if (range === 'contemplation') {
        setContemplativeMs((value) => value + durationMs);
        onListening(durationMs);
      }
    },
  });

  const stop = player.stop;
  const goTo = useCallback(
    (next: FlowStep) => {
      stop();
      setStep(next);
      onStepChange?.(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [stop, onStepChange],
  );

  const handleAnswered = ({ attempts: used }: { revealed: boolean; found: boolean; attempts: number }) => {
    setAttempts(used);
    onAttempt();
    goTo('reveal');
  };

  const handleKeep = (word: string | null) => {
    onDiscovery({
      word,
      attempts,
      replays,
      listeningMs: contemplativeMs,
    });
    goTo('prolong');
  };

  return (
    <div ref={headingRef}>
      {step === 'guess' ? (
        <GuessStep
          mystery={mystery}
          playing={player.playing && player.activeRange === 'mystery'}
          analyser={player.analyser}
          onToggle={() => player.toggle('mystery')}
          onAnswered={handleAnswered}
        />
      ) : null}

      {step === 'reveal' ? (
        <RevealStep
          mystery={mystery}
          playing={player.playing && player.activeRange === 'contemplation'}
          analyser={player.analyser}
          onContinue={() => goTo(mystery.resonanceQuestions?.length ? 'quiz' : 'keep')}
        />
      ) : null}

      {step === 'quiz' ? (
        <ResonanceQuizStep
          mystery={mystery}
          playing={player.playing && player.activeRange === 'contemplation'}
          analyser={player.analyser}
          onToggleListen={() => player.toggle('contemplation')}
          onDone={() => goTo('keep')}
        />
      ) : null}

      {step === 'keep' ? <KeepStep mystery={mystery} onKeep={handleKeep} /> : null}

      {step === 'prolong' ? (
        <ProlongStep
          mystery={mystery}
          remaining={remaining}
          onNextMystery={onNextMystery}
          onInvitationOpened={onInvitationOpened}
          onShareMystery={onShareMystery}
          onCreateMystery={onCreateMystery}
          onFinish={() => onExit('home')}
          onOpenHerbarium={() => onExit('herbarium')}
          shareFeedback={shareFeedback}
          setShareFeedback={setShareFeedback}
        />
      ) : null}
    </div>
  );
}
