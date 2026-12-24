import { useState } from 'react';
import { Butterfly } from '../components/Butterfly';
import { PlayButton, SoundWave } from '../components/PlayButton';
import { answerQuiz, createQuiz, MAX_ATTEMPTS, shuffleOptions } from '../lib/quiz';
import { CATEGORY_LABELS } from '../content/types';
import type { Mystery } from '../content/types';

interface GuessStepProps {
  mystery: Mystery;
  playing: boolean;
  analyser: AnalyserNode | null;
  onToggle: () => void;
  onAnswered: (result: { revealed: boolean; found: boolean; attempts: number }) => void;
}

export function GuessStep({ mystery, playing, analyser, onToggle, onAnswered }: GuessStepProps) {
  const [quiz, setQuiz] = useState(createQuiz);
  const [message, setMessage] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [options] = useState(() => shuffleOptions(mystery.options, `${mystery.id}-partie`));

  const handleAnswer = (optionId: string) => {
    const outcome = answerQuiz(quiz, optionId, mystery.correctOptionId);
    if (outcome.lastOutcome === 'ignored') return;
    setQuiz(outcome);
    setMessage(outcome.message);
    if (outcome.revealed) {
      const delay = outcome.found ? 1100 : 1700;
      window.setTimeout(
        () => onAnswered({ revealed: true, found: outcome.found, attempts: outcome.attempts }),
        delay,
      );
    }
  };

  return (
    <div className="screen">
      <p className="eyebrow center">
        Mystère {mystery.order} · {CATEGORY_LABELS[mystery.category]}
      </p>
      <div className="butterfly-stage">
        <Butterfly analyser={analyser} playing={playing} label="Papillon qui écoute le son mystérieux" />
      </div>
      <div className="stack stack--loose">
        <PlayButton playing={playing} onClick={onToggle} />
        <SoundWave analyser={analyser} playing={playing} />
        <ul className="options">
          {options.map((option) => (
            <li key={option.id}>
              <button
                type="button"
                className={`option${quiz.wrongIds.includes(option.id) ? '' : ''}`}
                disabled={quiz.revealed || quiz.wrongIds.includes(option.id)}
                onClick={() => handleAnswer(option.id)}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
        <p className="feedback" aria-live="polite">
          {message}
        </p>
        <div className="center stack" style={{ gap: '0.25rem' }}>
          <div className="progress-dots" aria-label={`${quiz.attempts} essai(s) sur ${MAX_ATTEMPTS}`}>
            {Array.from({ length: MAX_ATTEMPTS }, (_, index) => (
              <span key={index} data-done={index < quiz.attempts} />
            ))}
          </div>
          <p className="tiny">
            {quiz.attempts === 0
              ? 'Trois essais, sans jamais perdre.'
              : `${MAX_ATTEMPTS - quiz.attempts} essai(s) restant(s).`}
          </p>
        </div>
        {mystery.listeningHint ? (
          <div className="center">
            <button
              type="button"
              className="linkish"
              onClick={() => setShowHint((value) => !value)}
              aria-expanded={showHint}
            >
              {showHint ? 'Masquer l’indice' : 'Je n’entends pas ce son'}
            </button>
            {showHint ? (
              <p className="muted" style={{ marginTop: '0.35rem' }}>
                {mystery.listeningHint}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
