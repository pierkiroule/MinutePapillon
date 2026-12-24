import { describe, expect, it } from 'vitest';
import { GENTLE_MESSAGES, MAX_ATTEMPTS, answerQuiz, createQuiz, shuffleOptions, } from '../src/lib/quiz';
const CORRECT = 'bonne';
const WRONG_A = 'fausse-a';
const WRONG_B = 'fausse-b';
const WRONG_C = 'fausse-c';
describe('trois essais', () => {
    it('révèle immédiatement sur une bonne réponse', () => {
        const result = answerQuiz(createQuiz(), CORRECT, CORRECT);
        expect(result.revealed).toBe(true);
        expect(result.found).toBe(true);
        expect(result.attempts).toBe(1);
    });
    it('désactive la proposition fausse et reste bienveillant', () => {
        const result = answerQuiz(createQuiz(), WRONG_A, CORRECT);
        expect(result.revealed).toBe(false);
        expect(result.wrongIds).toEqual([WRONG_A]);
        expect(result.message).toBe(GENTLE_MESSAGES[0]);
    });
    it('révèle après trois essais sans parler de défaite', () => {
        const first = answerQuiz(createQuiz(), WRONG_A, CORRECT);
        const second = answerQuiz(first, WRONG_B, CORRECT);
        const state = answerQuiz(second, WRONG_C, CORRECT);
        expect(state.revealed).toBe(true);
        expect(state.found).toBe(false);
        expect(state.attempts).toBe(MAX_ATTEMPTS);
        expect(state.message).not.toMatch(/perdu|échec|raté/i);
    });
    it('ignore une proposition déjà écartée', () => {
        const first = answerQuiz(createQuiz(), WRONG_A, CORRECT);
        const again = answerQuiz(first, WRONG_A, CORRECT);
        expect(again.attempts).toBe(first.attempts);
        expect(again.lastOutcome).toBe('ignored');
    });
    it('ignore tout clic après révélation', () => {
        const revealed = answerQuiz(createQuiz(), CORRECT, CORRECT);
        const after = answerQuiz(revealed, WRONG_A, CORRECT);
        expect(after.lastOutcome).toBe('ignored');
        expect(after.wrongIds).toEqual([]);
    });
    it('ne produit jamais de message agressif', () => {
        for (const message of GENTLE_MESSAGES) {
            expect(message).not.toMatch(/faux|erreur|perdu|dommage/i);
        }
    });
});
describe('ordre des propositions', () => {
    const options = ['a', 'b', 'c', 'd'];
    it('mélange de façon stable pour une même partie', () => {
        const first = shuffleOptions(options, 'pluie-miniature-partie');
        const second = shuffleOptions(options, 'pluie-miniature-partie');
        expect(first).toEqual(second);
    });
    it('conserve toutes les propositions', () => {
        const shuffled = shuffleOptions(options, 'musique-du-froid-partie');
        expect([...shuffled].sort()).toEqual([...options].sort());
        expect(shuffled).toHaveLength(4);
    });
    it('ne modifie pas le tableau d’origine', () => {
        const source = [...options];
        shuffleOptions(source, 'graine');
        expect(source).toEqual(options);
    });
});
