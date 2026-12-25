import { useEffect, useState } from 'react';
import { Butterfly } from '../components/Butterfly';
import type { Mystery } from '../content/types';

interface RevealStepProps {
  mystery: Mystery;
  analyser: AnalyserNode | null;
  playing: boolean;
  onContinue: () => void;
}

/**
 * 03 •° Révéler : le nom, l'estampe, et l'annonce des trois mondes.
 * L'estampe apparaît comme un dépôt de pigments, sans jamais dévoiler le son
 * avant l'identification.
 */
export function RevealStep({ mystery, analyser, playing, onContinue }: RevealStepProps) {
  const [ready, setReady] = useState(false);
  const [revealed, setRevealed] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 1400);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const lines = mystery.sonicWorld;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(lines.length);
      return;
    }
    const timers = lines
      .slice(1)
      .map((_, index) => window.setTimeout(() => setRevealed(index + 2), 520 * (index + 1)));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [mystery.sonicWorld]);

  const questions = mystery.resonanceQuestions ?? [];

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

        {mystery.illustration ? (
          <figure className="reveal__line estampe estampe--reveal">
            <img
              src={mystery.illustration.src}
              alt={mystery.illustration.alt}
              width={240}
              height={240}
              decoding="async"
            />
            <figcaption className="tiny">{mystery.illustration.credit}</figcaption>
          </figure>
        ) : null}

        <section className="sonic-world reveal__line reveal__line--3" aria-label="Le monde sonore">
          <p className="eyebrow">Le monde sonore</p>
          <ul className="sonic-world__lines">
            {mystery.sonicWorld.map((line, index) => (
              <li key={line} data-visible={index < revealed}>
                {line}
              </li>
            ))}
          </ul>
        </section>

        <div className="reveal__line reveal__line--4 stack">
          {questions.length ? (
            <p className="lead center">
              Tu as reconnu ce son. Mais connais-tu les mondes qu’il relie ?
            </p>
          ) : null}
          <button type="button" className="btn btn--primary btn--wide" onClick={onContinue} disabled={!ready}>
            {questions.length ? `Découvrir ses ${questions.length} mondes` : 'Garder cet instant'}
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
