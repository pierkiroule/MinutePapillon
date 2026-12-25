import { describe, expect, it } from 'vitest';
import { currentSeason } from '../src/content/catalog';
import { correctAnswer, evaluateAnswer, isLastQuestion, progressLabel } from '../src/lib/resonanceQuiz';

const mysteries = currentSeason.mysteries;

describe('les trois mondes', () => {
  it('propose exactement trois énigmes par mystère', () => {
    for (const mystery of mysteries) {
      expect(mystery.resonanceQuestions, mystery.id).toHaveLength(3);
    }
  });

  it('donne quatre réponses distinctes et une seule juste', () => {
    for (const mystery of mysteries) {
      for (const question of mystery.resonanceQuestions ?? []) {
        expect(question.options).toHaveLength(4);
        const texts = question.options.map((option) => option.text.trim().toLowerCase());
        expect(new Set(texts).size).toBe(4);
        expect(texts).not.toContain(question.question.trim().toLowerCase());
      }
    }
  });

  it('reconnaît la bonne réponse et refuse les autres', () => {
    for (const mystery of mysteries) {
      for (const question of mystery.resonanceQuestions ?? []) {
        expect(evaluateAnswer(question, question.correctAnswerId)).toBe('correct');
        for (const option of question.options) {
          if (option.id === question.correctAnswerId) continue;
          expect(evaluateAnswer(question, option.id)).toBe('incorrect');
        }
      }
    }
  });

  it('porte toujours une révélation documentée et au moins une source', () => {
    for (const mystery of mysteries) {
      for (const question of mystery.resonanceQuestions ?? []) {
        expect(question.revelation.length, question.id).toBeGreaterThan(60);
        expect(question.sources.length, question.id).toBeGreaterThan(0);
        for (const source of question.sources) {
          expect(source.title.trim()).not.toBe('');
          expect(source.author.trim()).not.toBe('');
          expect(source.date.trim()).not.toBe('');
          expect(source.reference.trim()).not.toBe('');
        }
      }
    }
  });

  it('ne demande jamais de regarder une image', () => {
    // « l’image du monde » est une figure de style ; « regarde la photo » serait une consigne.
    const forbidden = /(photo|photographie|illustration|image ci-|ci-dessus|ci-contre)/i;
    for (const mystery of mysteries) {
      for (const question of mystery.resonanceQuestions ?? []) {
        expect(question.question, question.id).not.toMatch(forbidden);
        expect(question.revelation, question.id).not.toMatch(forbidden);
        expect(question.question, question.id).not.toMatch(/regarde|observe/i);
      }
    }
  });

  it('distingue les faits établis des interprétations', () => {
    const statuses = new Set<string>();
    for (const mystery of mysteries) {
      for (const question of mystery.resonanceQuestions ?? []) {
        statuses.add(question.verificationStatus);
      }
    }
    expect(statuses.has('verifie')).toBe(true);
    expect([...statuses].every((status) => status === 'verifie' || status === 'interpretation')).toBe(true);
  });

  it('expose la bonne réponse pour l’affichage après coup', () => {
    for (const mystery of mysteries) {
      for (const question of mystery.resonanceQuestions ?? []) {
        const answer = correctAnswer(question);
        expect(answer).not.toBeNull();
        expect(answer?.id).toBe(question.correctAnswerId);
      }
    }
  });

  it('compte les mondes sans jamais produire de score', () => {
    expect(progressLabel(0, 3)).toBe('1 / 3');
    expect(progressLabel(2, 3)).toBe('3 / 3');
    expect(progressLabel(5, 3)).toBe('3 / 3');
    expect(isLastQuestion(1, 3)).toBe(false);
    expect(isLastQuestion(2, 3)).toBe(true);
    expect(isLastQuestion(3, 3)).toBe(true);
  });

  it('propose une invitation finale pour chaque mystère', () => {
    for (const mystery of mysteries) {
      expect(mystery.finalInvitation?.trim().length, mystery.id).toBeGreaterThan(10);
    }
  });
});
