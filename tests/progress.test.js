import { describe, expect, it } from 'vitest';
import { seasonOne } from '../src/content/season-one';
import { createProgress, dayStatus, discoveredMysteries, isSeasonComplete, recordDiscovery, sanitizeProgress, wingColoring, } from '../src/lib/progress';
import { dayKey } from '../src/lib/dates';
import { resolveMode, storagePrefix } from '../src/lib/mode';
const season = seasonOne;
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
describe('progression quotidienne', () => {
    it('ouvre le premier mystère dès la première utilisation', () => {
        const status = dayStatus(createProgress(), season, '2026-03-01');
        expect(status.kind).toBe('available');
        if (status.kind === 'available')
            expect(status.mystery.id).toBe(ids[0]);
    });
    it('ne rouvre rien le jour même après une découverte', () => {
        const state = discover();
        const status = dayStatus(state, season, '2026-03-01');
        expect(status.kind).toBe('tomorrow');
    });
    it('ouvre le mystère suivant le jour calendaire suivant', () => {
        const state = discover();
        const status = dayStatus(state, season, '2026-03-02');
        expect(status.kind).toBe('available');
        if (status.kind === 'available')
            expect(status.mystery.id).toBe(ids[1]);
    });
    it('ne cumule jamais plusieurs mystères après une absence', () => {
        const state = discover();
        const status = dayStatus(state, season, '2026-04-15');
        expect(status.kind).toBe('available');
        if (status.kind === 'available') {
            expect(status.mystery.id).toBe(ids[1]);
            expect(status.index).toBe(1);
        }
    });
    it('signale la fin de saison après sept découvertes', () => {
        let state = createProgress();
        ids.forEach((_, index) => {
            state = discover(state, index, `2026-03-0${index + 1}`);
        });
        expect(isSeasonComplete(state, season)).toBe(true);
        expect(dayStatus(state, season, '2026-03-20').kind).toBe('season-complete');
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
describe('persistance', () => {
    it('nettoie un état corrompu', () => {
        const restored = sanitizeProgress({
            version: 1,
            introSeen: true,
            lastDiscoveryDayKey: 'pas-une-date',
            discoveries: [
                { mysteryId: ids[0], dayKey: '2026-03-01', discoveredAt: 'x', attempts: 9, replays: -3 },
                { mysteryId: 'inconnu', dayKey: '2026-03-01' },
                { mysteryId: ids[0], dayKey: '2026-03-02' },
                'n’importe quoi',
            ],
        }, season);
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
        const restored = sanitizeProgress({
            version: 1,
            introSeen: true,
            lastDiscoveryDayKey: '2026-03-05',
            discoveries: [
                { mysteryId: ids[2], dayKey: '2026-03-03', discoveredAt: 'x', attempts: 1, replays: 0, listeningMs: 0 },
                { mysteryId: ids[0], dayKey: '2026-03-01', discoveredAt: 'x', attempts: 1, replays: 0, listeningMs: 0 },
            ],
        }, season);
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
        state = discover(state, 1, '2026-03-02');
        state = discover(state, 2, '2026-03-03');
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
    it('débloque tous les mystères en démonstration', () => {
        const status = dayStatus(createProgress(), season, '2026-03-01', { allUnlocked: true });
        expect(status.kind).toBe('available');
        const state = discover();
        const next = dayStatus(state, season, '2026-03-01', { allUnlocked: true });
        expect(next.kind).toBe('available');
        if (next.kind === 'available')
            expect(next.mystery.id).toBe(ids[1]);
    });
    it('isole un mystère partagé de la progression quotidienne', () => {
        const mode = resolveMode(`?mystere=${ids[3]}`);
        expect(mode).toEqual({ kind: 'shared', mysteryId: ids[3] });
        expect(storagePrefix(mode)).toBe('mp:shared:');
    });
    it('revient au jeu quotidien pour un identifiant inconnu', () => {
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
