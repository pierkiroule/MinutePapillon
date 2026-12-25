import { describe, expect, it } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import { resonanceSeason, seasons, contentIssues } from '../src/content/catalog';
import { validateSeasons } from '../src/content/validate';
import { drawMystery, isPlayable, remainingCount } from '../src/lib/draw';
import { createResonance, noteOf, recordResonance, sanitizeResonance } from '../src/lib/resonance';
import { createStudio, effectiveStatus, exportCatalog, sanitizeStudio, setStatus, toggleMystery } from '../src/lib/studio';
import type { Season } from '../src/content/types';

const season = resonanceSeason;
const ids = season.mysteries.map((m) => m.id);

describe('catalogue des résonances', () => {
  it('contient vingt-cinq mystères numérotés sans trou', () => {
    expect(season.mysteries).toHaveLength(25);
    expect(season.mysteries.map((m) => m.order)).toEqual(
      Array.from({ length: 25 }, (_, index) => index + 1),
    );
  });

  it('ne signale aucune erreur de contenu sur les deux saisons', () => {
    expect(validateSeasons(seasons)).toEqual([]);
    expect(contentIssues).toEqual([]);
  });

  it('déclare quatre propositions distinctes et une bonne réponse parmi elles', () => {
    for (const mystery of season.mysteries) {
      const labels = mystery.options.map((option) => option.label);
      expect(new Set(labels).size).toBe(4);
      expect(labels).toContain(mystery.sourceName);
      expect(mystery.options.some((option) => option.id === mystery.correctOptionId)).toBe(true);
    }
  });

  it('porte une question existentielle et une thématique', () => {
    for (const mystery of season.mysteries) {
      expect(mystery.existentialTheme?.trim().length ?? 0).toBeGreaterThan(2);
      expect(mystery.resonanceQuestion?.trim().endsWith('?')).toBe(true);
    }
  });

  it('associe chaque son à une licence libre nommée et documentée', () => {
    for (const mystery of season.mysteries) {
      expect(mystery.credits.license).toMatch(/^(cc0|public domain)/i);
      expect(mystery.credits.url).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      expect(['CC0', 'domaine-public']).toContain(mystery.audioMetadata?.licenseClass);
      // La classe de licence doit refléter la licence déclarée, jamais l'arrondir.
      const declared = /^cc0/i.test(mystery.credits.license) ? 'CC0' : 'domaine-public';
      expect(mystery.audioMetadata?.licenseClass).toBe(declared);
      expect(mystery.photo).toBeUndefined();
    }
  });

  it('pointe vers des médias réellement présents dans le dépôt', () => {
    for (const mystery of season.mysteries) {
      const audio = statSync(`public/${mystery.audioSrc}`);
      const illustration = statSync(`public/${mystery.illustration!.src}`);
      expect(audio.size).toBeGreaterThan(10_000);
      expect(audio.size).toBeLessThan(210 * 1024);
      expect(illustration.size).toBeGreaterThan(500);
      expect(illustration.size).toBeLessThan(12 * 1024);
    }
  });

  it('reste sous huit mégaoctets au total', () => {
    const total = season.mysteries.reduce(
      (sum, m) => sum + statSync(`public/${m.audioSrc}`).size + statSync(`public/${m.illustration!.src}`).size,
      0,
    );
    expect(total).toBeLessThan(8 * 1024 * 1024);
  });

  it('n’utilise aucune URL distante dans les chemins média', () => {
    const raw = readFileSync('src/content/resonances.json', 'utf8');
    const parsed = JSON.parse(raw) as { season: Season };
    for (const mystery of parsed.season.mysteries) {
      expect(mystery.audioSrc).not.toMatch(/^https?:/);
      expect(mystery.illustration!.src).not.toMatch(/^https?:/);
    }
  });

  it('garde un extrait mystérieux de trois à huit secondes et une contemplation plus longue', () => {
    for (const mystery of season.mysteries) {
      const extract = mystery.mysteryEnd - mystery.mysteryStart;
      expect(extract).toBeGreaterThanOrEqual(3);
      expect(extract).toBeLessThanOrEqual(8);
      expect(mystery.contemplationEnd).toBeGreaterThan(mystery.mysteryEnd);
    }
  });
});

describe('tirage aléatoire', () => {
  it('ne propose jamais un mystère déjà découvert', () => {
    const discovered = ids.slice(0, 20);
    for (let i = 0; i < 50; i += 1) {
      const drawn = drawMystery(season, discovered);
      expect(drawn).not.toBeNull();
      expect(discovered).not.toContain(drawn!.id);
    }
  });

  it('respecte une source d’aléa injectée', () => {
    expect(drawMystery(season, [], { random: () => 0 })?.id).toBe(ids[0]);
    expect(drawMystery(season, [], { random: () => 0.999 })?.id).toBe(ids[24]);
  });

  it('écarte les mystères désactivés et les contenus à valider', () => {
    const drawn = drawMystery(season, ids.slice(1), { disabled: [ids[2]], random: () => 0 });
    expect(drawn?.id).toBe(ids[0]);
    const short: Season = {
      ...season,
      mysteries: season.mysteries.map((m, index) =>
        index === 0 ? { ...m, validationStatus: 'a-valider' as const } : m,
      ),
    };
    expect(isPlayable(short.mysteries[0])).toBe(false);
    expect(drawMystery(short, [], { random: () => 0 })?.id).not.toBe(ids[0]);
  });

  it('renvoie null quand tout est découvert', () => {
    expect(drawMystery(season, ids)).toBeNull();
    expect(remainingCount(season, ids)).toBe(0);
  });
});

describe('carnet de résonances', () => {
  it('garde un mot par mystère et remplace sans dupliquer', () => {
    let state = createResonance();
    state = recordResonance(state, { mysteryId: ids[0], dayKey: '2026-01-02', createdAt: '2026-01-02T10:00:00Z', word: 'fraîcheur' });
    state = recordResonance(state, { mysteryId: ids[0], dayKey: '2026-01-03', createdAt: '2026-01-03T10:00:00Z', word: 'refuge' });
    expect(state.notes).toHaveLength(1);
    expect(noteOf(state, ids[0])?.word).toBe('refuge');
  });

  it('ignore les mystères inconnus et nettoie les entrées abîmées', () => {
    const state = sanitizeResonance(
      {
        notes: [
          { mysteryId: 'inconnu', dayKey: '2026-01-01', createdAt: '2026-01-01T00:00:00Z', word: 'x' },
          { mysteryId: ids[0], dayKey: 'pas-une-date', createdAt: 12, word: '  deux   mots  ', thought: 'a'.repeat(500) },
          'rien',
        ],
      },
      season,
    );
    expect(state.notes).toHaveLength(1);
    expect(state.notes[0].word).toBe('deux mots');
    expect(state.notes[0].dayKey).toBe('1970-01-01');
    expect(state.notes[0].thought?.length).toBe(280);
  });

  it('accepte un passage sans rien écrire', () => {
    const state = recordResonance(createResonance(), {
      mysteryId: ids[1],
      dayKey: '2026-01-04',
      createdAt: '2026-01-04T09:00:00Z',
      word: '   ',
      thought: null,
    });
    expect(state.notes[0].word).toBeNull();
    expect(state.notes[0].thought).toBeNull();
  });
});

describe('studio', () => {
  it('écarte et réintègre un mystère', () => {
    let studio = createStudio();
    studio = toggleMystery(studio, ids[3]);
    expect(studio.disabled).toEqual([ids[3]]);
    expect(drawMystery(season, ids.filter((id) => id !== ids[3]))).not.toBeNull();
    studio = toggleMystery(studio, ids[3]);
    expect(studio.disabled).toEqual([]);
  });

  it('fait primer le statut local sur celui du catalogue', () => {
    const studio = setStatus(createStudio(), ids[0], 'a-valider');
    expect(effectiveStatus(season.mysteries[0], studio)).toBe('a-valider');
  });

  it('nettoie les réglages inconnus', () => {
    const studio = sanitizeStudio({ disabled: ['inconnu', ids[0]], statuses: { inconnu: 'valide', [ids[1]]: 'a-valider' } }, season);
    expect(studio.disabled).toEqual([ids[0]]);
    expect(studio.statuses).toEqual({ [ids[1]]: 'a-valider' });
  });

  it('exporte un catalogue complet, sans donnée personnelle', () => {
    const payload = JSON.parse(exportCatalog(season, createStudio()));
    expect(payload.mysteries).toHaveLength(25);
    expect(payload.mysteries[0].audio.license).toBeTruthy();
    expect(payload.mysteries[0].audio.license).toBeTruthy();
    expect(JSON.stringify(payload)).not.toMatch(/word|thought|note/i);
  });
});
