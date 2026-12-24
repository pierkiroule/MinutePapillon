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
  const [revealed, setRevealed] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  // Les fragments du monde sonore s'ouvrent un à un, comme une écoute lente.
  useEffect(() => {
    const lines = mystery.sonicWorld;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(lines.length);
      return;
    }
    const timers = lines
      .slice(1)
      .map((_, index) => window.setTimeout(() => setRevealed(index + 2), 1600 * (index + 1)));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [mystery.sonicWorld]);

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
        <section className="sonic-world reveal__line reveal__line--4" aria-label="Le monde sonore">
          <p className="eyebrow">Le monde sonore</p>
          <ul className="sonic-world__lines">
            {mystery.sonicWorld.map((line, index) => (
              <li key={line} data-visible={index < revealed}>
                {line}
              </li>
            ))}
          </ul>
        </section>
        <div className="reveal__line reveal__line--5 stack">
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
