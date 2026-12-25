import { useMemo, useState } from 'react';
import { Butterfly } from '../components/Butterfly';
import { PlayButton } from '../components/PlayButton';
import { useMysteryPlayer } from '../lib/useMysteryPlayer';
import { assetUrl } from '../lib/assets';
import type { Mystery } from '../content/types';

type Step = 'listen' | 'photo' | 'question' | 'note';

interface ResonanceFlowProps {
  mystery: Mystery;
  onExit: () => void;
  onKeep: (input: { word: string | null; thought: string | null }) => void;
}

/**
 * La résonance : écouter sans chercher, découvrir la photographie, recevoir une
 * question ouverte, réécouter librement, garder un mot si on le souhaite.
 * Aucune bonne réponse, aucun compte, aucune analyse de ce qui est écrit.
 */
export function ResonanceFlow({ mystery, onExit, onKeep }: ResonanceFlowProps) {
  const [step, setStep] = useState<Step>('listen');
  const [word, setWord] = useState('');
  const [thought, setThought] = useState('');
  const player = useMysteryPlayer(mystery);
  const photo = mystery.photo;
  const wordChoices = useMemo(() => mystery.resonanceWords.slice(0, 4), [mystery.resonanceWords]);

  const leave = () => {
    player.stop();
    onExit();
  };

  const keep = () => {
    player.stop();
    onKeep({ word: word.trim() || null, thought: thought.trim() || null });
  };

  return (
    <div className="screen resonance">
      <div className="butterfly-stage">
        <Butterfly
          analyser={player.analyser}
          playing={player.playing}
          coloring={[{ zone: mystery.butterflyZone, color: mystery.butterflyColor, mysteryId: mystery.id }]}
          label="Papillon qui écoute la résonance"
        />
      </div>

      {step === 'listen' ? (
        <div className="stack stack--loose">
          <p className="eyebrow">La résonance</p>
          <h1 className="tagline">Écoute, sans chercher à reconnaître.</h1>
          <p className="lead">
            Rien à deviner ici. Laisse venir ce que le son évoque, même si cela n’a aucun rapport.
          </p>
          <div className="actions actions--center">
            <PlayButton
              playing={player.playing}
              onClick={() => player.toggle('contemplation')}
              label="Écouter la résonance"
            />
          </div>
          <div className="actions">
            <button type="button" className="btn btn--primary btn--wide" onClick={() => setStep('photo')}>
              Voir ce que c’était
            </button>
            <button type="button" className="linkish" onClick={leave}>
              Sortir
            </button>
          </div>
        </div>
      ) : null}

      {step === 'photo' ? (
        <div className="stack stack--loose">
          {photo ? (
            <figure className="photo-card photo-card--resonance">
              <img src={assetUrl(photo.src)} alt={photo.alt} loading="lazy" decoding="async" />
              <figcaption className="tiny">
                {photo.credits.author} · {photo.credits.license} ·{' '}
                <a href={photo.credits.url} target="_blank" rel="noreferrer">
                  {photo.credits.source}
                </a>
              </figcaption>
            </figure>
          ) : null}
          <p className="eyebrow">C’était</p>
          <h2 className="source-name">{mystery.sourceName}</h2>
          <p className="muted">{mystery.title}</p>
          <div className="actions actions--center">
            <PlayButton
              playing={player.playing}
              onClick={() => player.toggle('contemplation')}
              label="Réécouter"
            />
          </div>
          <div className="actions">
            <button type="button" className="btn btn--primary btn--wide" onClick={() => setStep('question')}>
              Continuer
            </button>
            <button type="button" className="linkish" onClick={leave}>
              Sortir
            </button>
          </div>
        </div>
      ) : null}

      {step === 'question' ? (
        <div className="stack stack--loose">
          <p className="eyebrow">{mystery.existentialTheme ?? 'La résonance'}</p>
          <h2 className="resonance-question">
            {mystery.resonanceQuestion ?? 'Qu’est-ce que ce son réveille en toi ?'}
          </h2>
          <p className="tiny center">
            Personne ne lira ta réponse. Elle n’est pas enregistrée ici, et rien n’en sera déduit.
          </p>
          <div className="actions actions--center">
            <PlayButton
              playing={player.playing}
              onClick={() => player.toggle('contemplation')}
              label="Réécouter en gardant la question"
            />
          </div>
          <div className="actions">
            <button type="button" className="btn btn--primary btn--wide" onClick={() => setStep('note')}>
              Continuer
            </button>
            <button type="button" className="linkish" onClick={leave}>
              Sortir
            </button>
          </div>
        </div>
      ) : null}

      {step === 'note' ? (
        <div className="stack stack--loose">
          <p className="eyebrow">Ton carnet</p>
          <h2 className="tagline">Un mot, si tu veux.</h2>
          <div className="word-row">
            {wordChoices.map((choice) => (
              <button
                key={choice}
                type="button"
                className={word === choice ? 'word word--active' : 'word'}
                onClick={() => setWord(word === choice ? '' : choice)}
              >
                {choice}
              </button>
            ))}
          </div>
          <label className="field">
            <span className="tiny">Ou le tien</span>
            <input
              type="text"
              value={word}
              maxLength={40}
              onChange={(event) => setWord(event.target.value)}
              placeholder="un mot"
            />
          </label>
          <label className="field">
            <span className="tiny">Une pensée, si elle insiste (facultatif)</span>
            <textarea
              value={thought}
              maxLength={280}
              rows={3}
              onChange={(event) => setThought(event.target.value)}
              placeholder="Rien n’est envoyé, tout reste sur cet appareil."
            />
          </label>
          <div className="actions">
            <button type="button" className="btn btn--primary btn--wide" onClick={keep}>
              Garder dans mon carnet
            </button>
            <button type="button" className="linkish" onClick={() => { player.stop(); onKeep({ word: null, thought: null }); }}>
              Passer, sans rien garder
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
