import { useState } from 'react';
import type { Mystery } from '../content/types';

interface KeepStepProps {
  mystery: Mystery;
  onKeep: (word: string | null) => void;
}

export function KeepStep({ mystery, onKeep }: KeepStepProps) {
  const [word, setWord] = useState<string | null>(null);
  const [custom, setCustom] = useState('');

  const chosen = custom.trim() || word;

  return (
    <div className="screen">
      <div className="stack stack--loose">
        <div className="stack">
          <p className="eyebrow">Ton herbier sonore</p>
          <h1 className="tagline">Quel mot emportes-tu avec toi&nbsp;?</h1>
          <p className="lead">
            Un seul mot suffit. Il restera attaché à ce petit merveilleux, dans ton herbier.
          </p>
        </div>

        <div className="chips" role="group" aria-label="Mots proposés">
          {mystery.resonanceWords.map((candidate) => {
            const selected = !custom.trim() && word === candidate;
            return (
              <button
                key={candidate}
                type="button"
                className={`word-chip${selected ? ' word-chip--selected' : ''}`}
                aria-pressed={selected}
                onClick={() => {
                  setWord(candidate);
                  setCustom('');
                }}
                style={
                  selected
                    ? { borderColor: mystery.butterflyColor, background: `${mystery.butterflyColor}22` }
                    : undefined
                }
              >
                {candidate}
              </button>
            );
          })}
        </div>

        <div className="field">
          <label htmlFor="custom-word">Ou un mot à toi (facultatif)</label>
          <input
            id="custom-word"
            className="input"
            type="text"
            value={custom}
            maxLength={40}
            placeholder="un mot qui te vient…"
            onChange={(event) => setCustom(event.target.value)}
          />
        </div>

        <div className="actions">
          <button
            type="button"
            className="btn btn--primary btn--wide"
            onClick={() => onKeep(chosen ? chosen.slice(0, 40) : null)}
          >
            Déposer dans mon herbier
          </button>
          <button type="button" className="btn btn--quiet btn--wide" onClick={() => onKeep(null)}>
            Continuer sans mot
          </button>
        </div>
        <p className="tiny center">
          Une nouvelle nuance se diffuse doucement dans les ailes du papillon.
        </p>
      </div>
    </div>
  );
}
