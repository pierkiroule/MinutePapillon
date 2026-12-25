import { useEffect, useRef, useState } from 'react';
import { PlayButton } from '../components/PlayButton';
import { correctAnswer, evaluateAnswer, isLastQuestion, progressLabel } from '../lib/resonanceQuiz';
import type { Mystery, ResonanceQuestion } from '../content/types';

interface ResonanceQuizStepProps {
  mystery: Mystery;
  playing: boolean;
  analyser: AnalyserNode | null;
  onToggleListen: () => void;
  onDone: () => void;
}

/**
 * 04 •° S'émerveiller : trois énigmes de résonance, une par monde.
 * Chaque réponse — juste ou fausse — ouvre immédiatement sa révélation
 * documentaire. Aucun score, aucun retour en arrière nécessaire.
 */
export function ResonanceQuizStep({ mystery, playing, onToggleListen, onDone }: ResonanceQuizStepProps) {
  const questions = mystery.resonanceQuestions ?? [];
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const question: ResonanceQuestion | undefined = questions[index];
  const total = questions.length;
  const finished = index >= total;

  useEffect(() => {
    headingRef.current?.focus();
  }, [index, finished]);

  const choose = (optionId: string) => {
    if (answer) return;
    setAnswer(optionId);
  };

  if (!total) {
    return (
      <div className="screen stack">
        <p className="lead center">Ce son n’a pas encore ses trois mondes.</p>
        <button type="button" className="btn btn--primary btn--wide" onClick={onDone}>
          Garder cet instant
        </button>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="screen stack stack--loose">
        <div className="center stack">
          <p className="eyebrow">05 •° Résonner</p>
          <h1 className="resonance-question" ref={headingRef} tabIndex={-1}>
            Le même son, une autre oreille
          </h1>
          <p className="poem">{mystery.finalInvitation ?? 'Et maintenant, écoute encore.'}</p>
        </div>
        <p className="lead center">Le son n’a pas changé. C’est ton oreille qui a changé.</p>
        <PlayButton
          playing={playing}
          onClick={onToggleListen}
          label={playing ? 'Interrompre l’écoute' : 'Réécouter le même son'}
          hint={playing ? 'Le son se déploie…' : 'Le même enregistrement, écouté autrement'}
        />
        <button type="button" className="btn btn--primary btn--wide" onClick={onDone}>
          Garder cet instant
        </button>
      </div>
    );
  }

  const answered = answer !== null;
  const correct = answered && evaluateAnswer(question, answer) === 'correct';
  const answerText = correctAnswer(question)?.text ?? '';

  return (
    <div className="screen stack stack--loose">
      <div className="quiz-head">
        <p className="eyebrow">
          {progressLabel(index, total)} · {question.domains.slice(0, 2).join(' · ')}
        </p>
        <h1 className="resonance-question" ref={headingRef} tabIndex={-1}>
          {question.question}
        </h1>
      </div>

      <button
        type="button"
        className="btn btn--quiet btn--wide"
        onClick={onToggleListen}
        aria-pressed={playing}
      >
        {playing ? 'Interrompre le son' : 'Réécouter le son'}
      </button>

      <ul className="options" role="list">
        {question.options.map((option) => {
          const chosen = answer === option.id;
          const isRight = answered && option.id === question.correctAnswerId;
          return (
            <li key={option.id}>
              <button
                type="button"
                className={`option${chosen ? ' option--chosen' : ''}${isRight ? ' option--right' : ''}`}
                onClick={() => choose(option.id)}
                aria-pressed={chosen}
                disabled={answered}
              >
                <span className="option__label">{option.text}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {answered ? (
        <section className="revelation" aria-live="polite">
          <p className="revelation__verdict">
            {correct ? 'C’est bien cela.' : 'Pas tout à fait — et c’est ainsi qu’on apprend.'}
          </p>
          {!correct && answerText ? (
            <p className="tiny">La réponse juste : « {answerText} »</p>
          ) : null}
          <p className="revelation__text">{question.revelation}</p>
          {question.sources.length ? (
            <ul className="revelation__sources">
              {question.sources.map((source) => (
                <li key={`${source.title}-${source.date}`}>
                  <span className="revelation__source-title">{source.title}</span> — {source.author}
                  {source.date ? `, ${source.date}` : ''}
                  {source.reference ? `. ${source.reference}` : ''}
                </li>
              ))}
            </ul>
          ) : null}
          {question.historicalPeriod && question.historicalPeriod !== '—' ? (
            <p className="tiny">
              {question.historicalPeriod}
              {question.geographicalContext && question.geographicalContext !== '—'
                ? ` · ${question.geographicalContext}`
                : ''}
            </p>
          ) : null}
          <button
            type="button"
            className="btn btn--primary btn--wide"
            onClick={() => {
              setAnswer(null);
              setIndex(index + 1);
            }}
          >
            {isLastQuestion(index, total) ? 'Réécouter autrement' : 'Le monde suivant'}
          </button>
        </section>
      ) : (
        <p className="tiny center">Une seule réponse est juste. Aucune importance si ce n’est pas la tienne.</p>
      )}
    </div>
  );
}
