import type { ResonanceQuestion } from '../content/types';

/**
 * La logique des trois mondes, isolée du rendu : elle se teste sans navigateur.
 * Aucun score, aucun cumul : chaque énigme est une rencontre, pas une évaluation.
 */
export type AnswerOutcome = 'correct' | 'incorrect';

export function evaluateAnswer(question: ResonanceQuestion, optionId: string): AnswerOutcome {
  return optionId === question.correctAnswerId ? 'correct' : 'incorrect';
}

export function correctAnswer(question: ResonanceQuestion) {
  return question.options.find((option) => option.id === question.correctAnswerId) ?? null;
}

export function isLastQuestion(index: number, total: number): boolean {
  return index >= total - 1;
}

export function progressLabel(index: number, total: number): string {
  return `${Math.min(index + 1, total)} / ${total}`;
}
