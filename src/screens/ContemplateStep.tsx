import { useEffect, useState } from 'react';
import { Butterfly } from '../components/Butterfly';
import { PlayButton } from '../components/PlayButton';
import type { Mystery } from '../content/types';

interface ContemplateStepProps {
  mystery: Mystery;
  playing: boolean;
  analyser: AnalyserNode | null;
  onToggle: () => void;
  onKeep: () => void;
}

export function ContemplateStep({ mystery, playing, analyser, onToggle, onKeep }: ContemplateStepProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="screen">
      <div className="butterfly-stage">
        <Butterfly
          analyser={analyser}
          playing={playing}
          coloring={[{ zone: mystery.butterflyZone, color: mystery.butterflyColor, mysteryId: mystery.id }]}
          label="Papillon qui écoute la source révélée"
        />
      </div>
      <div className="reveal stack stack--loose">
        <div className="reveal__line reveal__line--1">
          <p className="eyebrow">C’était</p>
          <h1 className="source-name">{mystery.sourceName}</h1>
        </div>
        <div className="reveal__line reveal__line--2">
          <p className="muted">{mystery.title}</p>
          <p className="poem">{mystery.poeticSentence}</p>
        </div>
        <div className="reveal__line reveal__line--3 stack">
          <p className="lead">Et si tu l’écoutais autrement, maintenant ?</p>
          <PlayButton
            playing={playing}
            onClick={onToggle}
            label={playing ? 'Interrompre l’écoute' : 'Réécouter ce son, en sachant ce qu’il est'}
            hint={playing ? 'Le son se déploie…' : 'Une réécoute de quelques secondes, si tu le souhaites'}
          />
        </div>
        <div className="reveal__line reveal__line--4 stack">
          <button type="button" className="btn btn--primary btn--wide" onClick={onKeep} disabled={!ready}>
            Garder cet instant
          </button>
          <p className="tiny center">
            {mystery.credits.title} — {mystery.credits.author} · {mystery.credits.license} ·{' '}
            {mystery.credits.source}
          </p>
        </div>
      </div>
    </div>
  );
}
