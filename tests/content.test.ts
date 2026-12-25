import { describe, expect, it } from 'vitest';
import { currentSeason, seasons } from '../src/content/catalog';
import { validateSeasons } from '../src/content/validate';
import { BUTTERFLY_ZONES, CATEGORY_LABELS } from '../src/content/types';

const season = currentSeason;

describe('catalogue éditorial', () => {
  it('ne publie que la saison des résonances', () => {
    expect(seasons).toHaveLength(1);
    expect(seasons[0].id).toBe(season.id);
  });

  it('donne quatre propositions distinctes et une bonne réponse pour chaque mystère', () => {
    for (const mystery of season.mysteries) {
      expect(mystery.options).toHaveLength(4);
      const ids = mystery.options.map((option) => option.id);
      const labels = mystery.options.map((option) => option.label.toLowerCase());
      expect(new Set(ids).size).toBe(4);
      expect(new Set(labels).size).toBe(4);
      expect(ids).toContain(mystery.correctOptionId);
    }
  });

  it('garde les extraits entre 3 et 8 secondes et la contemplation entre 8 et 30', () => {
    for (const mystery of season.mysteries) {
      const extrait = mystery.mysteryEnd - mystery.mysteryStart;
      const contemplation = mystery.contemplationEnd - mystery.contemplationStart;
      expect(extrait).toBeGreaterThanOrEqual(3);
      expect(extrait).toBeLessThanOrEqual(8);
      expect(contemplation).toBeGreaterThanOrEqual(8);
      expect(contemplation).toBeLessThanOrEqual(30);
      expect(mystery.contemplationStart).toBeGreaterThanOrEqual(0);
    }
  });

  it('colore les ailes dans l’une des sept zones connues', () => {
    for (const mystery of season.mysteries) {
      expect(BUTTERFLY_ZONES).toContain(mystery.butterflyZone);
    }
    expect(new Set(season.mysteries.map((m) => m.butterflyZone)).size).toBe(BUTTERFLY_ZONES.length);
  });

  it('documente crédits et licence pour chaque son', () => {
    for (const mystery of season.mysteries) {
      expect(mystery.credits.author.length).toBeGreaterThan(0);
      expect(mystery.credits.license).toMatch(/CC0|public domain|domaine public|CC BY/i);
      expect(mystery.credits.url).toMatch(/^https:\/\//);
      expect(mystery.audioSrc.startsWith('audio/')).toBe(true);
    }
  });

  it('range chaque mystère dans une catégorie connue', () => {
    for (const mystery of season.mysteries) {
      expect(Object.keys(CATEGORY_LABELS)).toContain(mystery.category);
    }
  });

  it('ouvre un monde sonore de plusieurs fragments sensoriels par mystère', () => {
    for (const mystery of season.mysteries) {
      expect(mystery.sonicWorld.length).toBeGreaterThanOrEqual(4);
      expect(mystery.sonicWorld.length).toBeLessThanOrEqual(8);
      expect(new Set(mystery.sonicWorld).size).toBe(mystery.sonicWorld.length);
      for (const line of mystery.sonicWorld) {
        expect(line.trim().length).toBeGreaterThan(17);
        expect(line).not.toBe(mystery.poeticSentence);
      }
    }
  });
});

describe('validation des contenus', () => {
  const clone = () => JSON.parse(JSON.stringify(season)) as typeof season;

  it('refuse un mystère avec trois propositions', () => {
    const broken = clone();
    broken.mysteries[0].options.pop();
    expect(validateSeasons([broken]).some((issue) => issue.message.includes('quatre propositions'))).toBe(true);
  });

  it('refuse une bonne réponse absente des propositions', () => {
    const broken = clone();
    broken.mysteries[0].correctOptionId = 'inexistant';
    expect(validateSeasons([broken]).some((issue) => issue.message.includes('correctOptionId'))).toBe(true);
  });

  it('refuse un extrait trop long', () => {
    const broken = clone();
    broken.mysteries[0].mysteryEnd = broken.mysteries[0].mysteryStart + 12;
    expect(validateSeasons([broken]).some((issue) => issue.message.includes('extrait'))).toBe(true);
  });

  it('refuse un ordre qui ne suit pas la position dans la saison', () => {
    const broken = clone();
    broken.mysteries[1].order = 7;
    expect(validateSeasons([broken]).some((issue) => issue.message.includes('order attendu'))).toBe(true);
  });

  it('accepte la saison réelle sans réserve', () => {
    expect(validateSeasons([clone()])).toEqual([]);
  });
});
