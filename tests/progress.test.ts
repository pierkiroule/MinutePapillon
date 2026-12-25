import { describe, expect, it } from 'vitest';
import { currentSeason } from '../src/content/catalog';
import { drawMystery, remainingCount } from '../src/lib/draw';
import {
  createProgress,
  discoveredMysteries,
  isSeasonComplete,
  recordDiscovery,
  sanitizeProgress,
  seasonStatus,
  wingColoring,
} from '../src/lib/progress';
import { dayKey } from '../src/lib/dates';
import { resolveMode, storagePrefix } from '../src/lib/mode';

const season = currentSeason;
const ids = season.mysteries.map((mystery) => mystery.id);

function discover(state = createProgress(), index = 0, day = '2026-03-01') {
  return recordDiscovery(state, season, {
    mysteryId: ids[index],
    today: day,
    nowIso: `${day}T09:00:00.000Z`,
    word: 'fraîcheur',
    attempts: 1,
    replays: 2,
    listeningMs: 18000,
  });
}

function discoverAll() {
  return ids.reduce((state, _, index) => discover(state, index, `2026-03-01`), createProgress());
}

describe('progression libre', () => {
  it('ouvre un son dès la première utilisation', () => {
    const status = seasonStatus(createProgress(), season);
    expect(status.kind).toBe('available');
  });

  it('reste disponible le jour même après une découverte', () => {
    const status = seasonStatus(discover(), season);
    expect(status.kind).toBe('available');
  });

  it('ne compte aucune attente, même après plusieurs sons d’affilée', () => {
    let state = discover();
    state = discover(state, 1);
    state = discover(state, 2);
    expect(seasonStatus(state, season).kind).toBe('available');
    expect(state.discoveries).toHaveLength(3);
  });

  it('signale la fin de saison après les vingt-cinq sons', () => {
    const state = discoverAll();
    expect(isSeasonComplete(state, season)).toBe(true);
    expect(seasonStatus(state, season).kind).toBe('season-complete');
    expect(remainingCount(season, state.discoveries.map((d) => d.mysteryId))).toBe(0);
  });

  it('ignore une découverte déjà enregistrée', () => {
    const state = discover();
    const again = discover(state, 0, '2026-03-02');
    expect(again.discoveries).toHaveLength(1);
    expect(again.lastDiscoveryDayKey).toBe('2026-03-01');
  });

  it('ignore un mystère inconnu', () => {
    const state = recordDiscovery(createProgress(), season, {
      mysteryId: 'inexistant',
      today: '2026-03-01',
      nowIso: '2026-03-01T09:00:00.000Z',
      word: null,
      attempts: 1,
      replays: 0,
      listeningMs: 0,
    });
    expect(state.discoveries).toHaveLength(0);
  });
});

describe('tirage au hasard', () => {
  it('ne propose jamais un son déjà découvert', () => {
    const state = discover();
    const discovered = state.discoveries.map((d) => d.mysteryId);
    for (let i = 0; i < 200; i += 1) {
      const drawn = drawMystery(season, discovered);
      expect(drawn).not.toBeNull();
      expect(discovered).not.toContain(drawn?.id);
    }
  });

  it('tire parmi les vingt-cinq sons, sans ordre imposé', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 400; i += 1) {
      const drawn = drawMystery(season, []);
      if (drawn) seen.add(drawn.id);
    }
    expect(seen.size).toBeGreaterThan(20);
  });

  it('suit la source d’aléa injectée', () => {
    expect(drawMystery(season, [], { random: () => 0 })?.id).toBe(ids[0]);
    expect(drawMystery(season, [], { random: () => 0.999999 })?.id).toBe(ids[ids.length - 1]);
    const middle = drawMystery(season, [], { random: () => 0.5 });
    expect(middle?.id).toBe(ids[Math.floor(ids.length / 2)]);
  });

  it('écarte les sons masqués dans le studio', () => {
    for (let i = 0; i < 100; i += 1) {
      const drawn = drawMystery(season, [], { disabled: [ids[0], ids[1]] });
      expect([ids[0], ids[1]]).not.toContain(drawn?.id);
    }
    expect(remainingCount(season, [], [ids[0]])).toBe(24);
  });

  it('renvoie null quand tout a été découvert', () => {
    expect(drawMystery(season, ids)).toBeNull();
  });
});

describe('persistance', () => {
  it('nettoie un état corrompu', () => {
    const restored = sanitizeProgress(
      {
        version: 1,
        introSeen: true,
        lastDiscoveryDayKey: 'pas-une-date',
        discoveries: [
          { mysteryId: ids[0], dayKey: '2026-03-01', discoveredAt: 'x', attempts: 9, replays: -3 },
          { mysteryId: 'inconnu', dayKey: '2026-03-01' },
          { mysteryId: ids[0], dayKey: '2026-03-02' },
          'n’importe quoi',
        ],
      },
      season,
    );
    expect(restored.discoveries).toHaveLength(1);
    expect(restored.discoveries[0].attempts).toBe(3);
    expect(restored.discoveries[0].replays).toBe(0);
    expect(restored.lastDiscoveryDayKey).toBe('2026-03-01');
  });

  it('retombe sur un état vierge si la valeur est absurde', () => {
    expect(sanitizeProgress(null, season).discoveries).toEqual([]);
    expect(sanitizeProgress('texte', season).introSeen).toBe(false);
  });

  it('remet les découvertes dans l’ordre de la saison', () => {
    const restored = sanitizeProgress(
      {
        version: 1,
        introSeen: true,
        lastDiscoveryDayKey: '2026-03-05',
        discoveries: [
          { mysteryId: ids[2], dayKey: '2026-03-03', discoveredAt: 'x', attempts: 1, replays: 0, listeningMs: 0 },
          { mysteryId: ids[0], dayKey: '2026-03-01', discoveredAt: 'x', attempts: 1, replays: 0, listeningMs: 0 },
        ],
      },
      season,
    );
    expect(restored.discoveries.map((d) => d.mysteryId)).toEqual([ids[0], ids[2]]);
  });
});

describe('herbier et papillon', () => {
  it('ne colorie que les zones des mystères découverts', () => {
    const state = discover();
    const coloring = wingColoring(state, season);
    expect(coloring).toHaveLength(1);
    expect(coloring[0].zone).toBe(season.mysteries[0].butterflyZone);
    expect(coloring[0].color).toBe(season.mysteries[0].butterflyColor);
  });

  it('colore autant de zones que de mystères découverts', () => {
    let state = discover();
    state = discover(state, 1);
    state = discover(state, 2);
    expect(wingColoring(state, season)).toHaveLength(3);
    expect(discoveredMysteries(state, season)).toHaveLength(3);
  });

  it('ne dépend jamais du nombre d’essais', () => {
    const fast = discover();
    const slow = recordDiscovery(createProgress(), season, {
      mysteryId: ids[0],
      today: '2026-03-01',
      nowIso: '2026-03-01T09:00:00.000Z',
      word: null,
      attempts: 3,
      replays: 0,
      listeningMs: 0,
    });
    expect(wingColoring(fast, season)).toEqual(wingColoring(slow, season));
  });
});

describe('isolation des modes', () => {
  it('isole le mode démonstration', () => {
    const mode = resolveMode('?demo=1');
    expect(mode.kind).toBe('demo');
    expect(storagePrefix(mode)).toBe('mp:demo:');
    expect(storagePrefix({ kind: 'daily' })).toBe('mp:daily:');
  });

  it('isole un mystère partagé de la progression', () => {
    const mode = resolveMode(`?mystere=${ids[3]}`);
    expect(mode).toEqual({ kind: 'shared', mysteryId: ids[3] });
    expect(storagePrefix(mode)).toBe('mp:shared:');
  });

  it('revient au jeu pour un identifiant inconnu', () => {
    expect(resolveMode('?mystere=inexistant').kind).toBe('daily');
    expect(resolveMode('').kind).toBe('daily');
    expect(resolveMode('?demo=0').kind).toBe('daily');
  });
});

describe('dates', () => {
  it('produit une clé de jour locale stable', () => {
    expect(dayKey(new Date(2026, 2, 9, 23, 59))).toBe('2026-03-09');
    expect(dayKey(new Date(2026, 0, 1, 0, 0))).toBe('2026-01-01');
  });
});
