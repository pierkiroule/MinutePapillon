import { useEffect, useMemo, useState } from 'react';
import { Butterfly } from '../components/Butterfly';
import { getAudioEngine } from '../lib/audioEngine';
import { assetUrl } from '../lib/assets';
import { readSignature, writeSignature } from '../lib/idb';
import { decodeEnvelope, envelopeToPath, pseudoEnvelope } from '../lib/signature';
import { formatFrenchDate } from '../lib/dates';
import { discoveredMysteries, discoveryOf, wingColoring } from '../lib/progress';
import type { ProgressState } from '../lib/progress';
import type { Mystery, Season } from '../content/types';

interface HerbariumScreenProps {
  season: Season;
  progress: ProgressState;
  onBack: () => void;
  onOpenMystery: (mystery: Mystery) => void;
}

function Specimen({
  mystery,
  word,
  dayKey,
  index,
  onOpen,
}: {
  mystery: Mystery;
  word: string | null;
  dayKey: string;
  index: number;
  onOpen: () => void;
}) {
  const [envelope, setEnvelope] = useState<number[] | null>(null);
  const engine = getAudioEngine();
  const [playing, setPlaying] = useState(false);
  const src = assetUrl(mystery.audioSrc);
  const cacheKey = `${mystery.id}:${mystery.contemplationStart}-${mystery.contemplationEnd}`;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const cached = await readSignature(cacheKey);
      if (cached && !cancelled) {
        setEnvelope(cached);
        return;
      }
      try {
        const computed = await decodeEnvelope(
          src,
          mystery.contemplationStart,
          mystery.contemplationEnd,
          128,
        );
        if (cancelled) return;
        setEnvelope(computed);
        void writeSignature(cacheKey, computed);
      } catch {
        if (!cancelled) setEnvelope(pseudoEnvelope(mystery.id, 128));
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [cacheKey, mystery.contemplationEnd, mystery.contemplationStart, mystery.id, src]);

  useEffect(() => {
    return engine.subscribe(() => {
      setPlaying(engine.isPlaying && engine.currentSource === src);
    });
  }, [engine, src]);

  useEffect(() => {
    return () => {
      if (engine.currentSource === src) engine.stop();
    };
  }, [engine, src]);

  const path = useMemo(
    () => envelopeToPath(envelope ?? pseudoEnvelope(mystery.id, 128), 320, 48, 2),
    [envelope, mystery.id],
  );

  const toggle = () => {
    if (playing) {
      engine.pause();
      return;
    }
    void engine.play({
      src,
      start: mystery.contemplationStart,
      end: mystery.contemplationEnd,
    });
  };

  return (
    <li className="specimen">
      <div className="specimen__head">
        <h2 className="specimen__title">
          {index}. {mystery.title}
        </h2>
        <span className="specimen__date">{formatFrenchDate(dayKey)}</span>
      </div>
      <svg
        className="specimen__signature"
        viewBox="0 0 320 48"
        role="img"
        aria-label={`Signature acoustique de ${mystery.sourceName}`}
        preserveAspectRatio="none"
      >
        <line x1="0" y1="24" x2="320" y2="24" stroke={mystery.butterflyColor} strokeWidth="0.6" opacity="0.35" />
        <path d={path} fill={`${mystery.butterflyColor}66`} stroke={mystery.butterflyColor} strokeWidth="1.1" />
      </svg>
      {mystery.illustration ? (
        <figure className="estampe estampe--herbier">
          <img
            src={mystery.illustration.src}
            alt={mystery.illustration.alt}
            loading="lazy"
            decoding="async"
            width={240}
            height={240}
          />
        </figure>
      ) : null}
      <p className="muted">{mystery.sourceName}</p>
      <p className="specimen__word">{word ? `« ${word} »` : 'Aucun mot gardé, seulement le son.'}</p>
      <p className="muted">{mystery.poeticSentence}</p>
      <div className="actions actions--row" style={{ justifyContent: 'flex-start' }}>
        <button type="button" className="btn btn--quiet" onClick={toggle} aria-pressed={playing}>
          {playing ? 'Pause' : 'Réécouter'}
        </button>
        <button type="button" className="btn btn--quiet" onClick={onOpen}>
          Rouvrir
        </button>
      </div>
      <p className="tiny">Invitation : {mystery.realWorldInvitation}</p>
    </li>
  );
}

export function HerbariumScreen({ season, progress, onBack, onOpenMystery }: HerbariumScreenProps) {
  const discovered = discoveredMysteries(progress, season);

  return (
    <div className="screen">
      <div className="topbar">
        <button type="button" className="linkish" onClick={onBack}>
          ← Retour
        </button>
        <p className="topbar__brand">La minute du papillon sonore</p>
      </div>

      <div className="stack stack--loose">
        <header className="stack" style={{ gap: '0.4rem' }}>
          <p className="eyebrow">Carnet de curiosités acoustiques</p>
          <h1 className="brand">Mon herbier sonore</h1>
          <p className="lead">
            {discovered.length === 0
              ? 'Il attend ton premier petit rien.'
              : `${discovered.length} ${discovered.length > 1 ? 'petits riens' : 'petit rien'} déjà cueilli${discovered.length > 1 ? 's' : ''}.`}
          </p>
        </header>

        <div className="butterfly-stage" style={{ minHeight: '6rem' }}>
          <Butterfly coloring={wingColoring(progress, season)} small label="Papillon de ton parcours" />
        </div>

        {discovered.length === 0 ? (
          <div className="card">
            <h2 className="card__title">Rien à remplir, rien à terminer</h2>
            <p className="muted">
              Cet espace se remplit au rythme de tes découvertes. Aucune case vide ne t’attend.
            </p>
            <button type="button" className="btn btn--quiet" onClick={onBack} style={{ marginTop: '0.75rem' }}>
              Revenir à l’accueil
            </button>
          </div>
        ) : (
          <ul className="herbarium">
            {discovered.map((mystery, index) => {
              const discovery = discoveryOf(progress, mystery.id);
              if (!discovery) return null;
              return (
                <Specimen
                  key={mystery.id}
                  mystery={mystery}
                  word={discovery.word}
                  dayKey={discovery.dayKey}
                  index={index + 1}
                  onOpen={() => onOpenMystery(mystery)}
                />
              );
            })}
          </ul>
        )}

        {discovered.length > 0 ? (
          <p className="tiny center">Rouvrir un mystère permet de le réécouter et de le partager.</p>
        ) : null}
      </div>
    </div>
  );
}
