import { describe, expect, it } from 'vitest';
import { seasonOne } from '../src/content/season-one';
import { seasons, contentIssues, findMystery } from '../src/content/catalog';
import { validateSeasons } from '../src/content/validate';
import { BUTTERFLY_ZONES, CATEGORY_LABELS } from '../src/content/types';
describe('catalogue éditorial', () => {
    it('ne contient aucune erreur de validation', () => {
        expect(contentIssues).toEqual([]);
        expect(validateSeasons(seasons)).toEqual([]);
    });
    it('propose sept mystères pour la première saison', () => {
        expect(seasonOne.mysteries).toHaveLength(7);
        expect(seasonOne.mysteries.map((m) => m.order)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });
    it('donne quatre propositions distinctes et une bonne réponse pour chaque mystère', () => {
        for (const mystery of seasonOne.mysteries) {
            expect(mystery.options).toHaveLength(4);
            const ids = mystery.options.map((option) => option.id);
            const labels = mystery.options.map((option) => option.label.toLowerCase());
            expect(new Set(ids).size).toBe(4);
            expect(new Set(labels).size).toBe(4);
            expect(ids).toContain(mystery.correctOptionId);
        }
    });
    it('garde les extraits entre 3 et 8 secondes et la contemplation entre 15 et 30', () => {
        for (const mystery of seasonOne.mysteries) {
            const extrait = mystery.mysteryEnd - mystery.mysteryStart;
            const contemplation = mystery.contemplationEnd - mystery.contemplationStart;
            expect(extrait).toBeGreaterThanOrEqual(3);
            expect(extrait).toBeLessThanOrEqual(8);
            expect(contemplation).toBeGreaterThanOrEqual(15);
            expect(contemplation).toBeLessThanOrEqual(30);
            expect(mystery.contemplationStart).toBeGreaterThanOrEqual(mystery.mysteryEnd);
        }
    });
    it('utilise une zone de papillon différente par mystère', () => {
        const zones = seasonOne.mysteries.map((mystery) => mystery.butterflyZone);
        expect(new Set(zones).size).toBe(zones.length);
        for (const zone of zones)
            expect(BUTTERFLY_ZONES).toContain(zone);
    });
    it('documente crédits et licence pour chaque son', () => {
        for (const mystery of seasonOne.mysteries) {
            expect(mystery.credits.author.length).toBeGreaterThan(0);
            expect(mystery.credits.license).toMatch(/CC0|domaine public|CC BY/);
            expect(mystery.credits.url).toMatch(/^https:\/\//);
            expect(mystery.credits.licenseUrl).toMatch(/^https:\/\//);
            expect(mystery.audioSrc.startsWith('audio/')).toBe(true);
        }
    });
    it('range chaque mystère dans une catégorie connue', () => {
        for (const mystery of seasonOne.mysteries) {
            expect(Object.keys(CATEGORY_LABELS)).toContain(mystery.category);
        }
    });
    it('ouvre un monde sonore de six fragments sensoriels par mystère', () => {
        for (const mystery of seasonOne.mysteries) {
            expect(mystery.sonicWorld.length).toBeGreaterThanOrEqual(4);
            expect(mystery.sonicWorld.length).toBeLessThanOrEqual(8);
            expect(new Set(mystery.sonicWorld).size).toBe(mystery.sonicWorld.length);
            for (const line of mystery.sonicWorld) {
                expect(line.trim().length).toBeGreaterThan(17);
                expect(line).not.toBe(mystery.poeticSentence);
                expect(line).not.toContain(mystery.sourceName);
            }
        }
    });
    it('retrouve un mystère par identifiant', () => {
        expect(findMystery('musique-du-matin')?.sourceName).toContain('Cuillère');
        expect(findMystery('inexistant')).toBeUndefined();
    });
});
describe('validation des contenus', () => {
    const clone = () => JSON.parse(JSON.stringify(seasonOne));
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
        expect(validateSeasons([broken]).some((issue) => issue.message.includes('extrait mystérieux'))).toBe(true);
    });
    it('refuse deux zones de papillon identiques', () => {
        const broken = clone();
        broken.mysteries[1].butterflyZone = broken.mysteries[0].butterflyZone;
        expect(validateSeasons([broken]).some((issue) => issue.message.includes('zone de papillon'))).toBe(true);
    });
    it('refuse un monde sonore absent', () => {
        const broken = clone();
        delete broken.mysteries[0].sonicWorld;
        expect(validateSeasons([broken]).some((issue) => issue.message.includes('monde sonore'))).toBe(true);
    });
    it('refuse un monde sonore trop court ou répétitif', () => {
        const tooShort = clone();
        tooShort.mysteries[0].sonicWorld = tooShort.mysteries[0].sonicWorld.slice(0, 2);
        expect(validateSeasons([tooShort]).some((issue) => issue.message.includes('monde sonore'))).toBe(true);
        const repeated = clone();
        repeated.mysteries[0].sonicWorld[1] = repeated.mysteries[0].sonicWorld[0];
        expect(validateSeasons([repeated]).some((issue) => issue.message.includes('dupliqués'))).toBe(true);
    });
    it('refuse un fragment de monde sonore trop bavard', () => {
        const broken = clone();
        broken.mysteries[0].sonicWorld[0] = 'a'.repeat(180);
        expect(validateSeasons([broken]).some((issue) => issue.message.includes('hors bornes'))).toBe(true);
    });
    it('refuse un identifiant dupliqué', () => {
        const broken = clone();
        broken.mysteries[1].id = broken.mysteries[0].id;
        expect(validateSeasons([broken]).some((issue) => issue.message.includes('dupliqué'))).toBe(true);
    });
});
