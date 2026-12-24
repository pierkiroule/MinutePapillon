import { describe, expect, it } from 'vitest';
import { buildStandaloneHtml, escapeHtml, isSafeAudioDataUrl, safeJsonForScript } from '../src/lib/standalone';
const AUDIO = 'data:audio/mpeg;base64,AAAA';
function base(overrides = {}) {
    return {
        title: 'Ma cuisine',
        sourceName: 'Une cuillère',
        poeticSentence: 'Le métal se souvient.',
        options: [
            { id: 'a', label: 'Une cuillère' },
            { id: 'b', label: 'Une clé' },
            { id: 'c', label: 'Du verre' },
            { id: 'd', label: 'Du bois' },
        ],
        correctOptionId: 'a',
        audioDataUrl: AUDIO,
        mysteryStart: 1,
        mysteryEnd: 6,
        contemplationStart: 6,
        contemplationEnd: 20,
        creditsLine: 'Créé par moi',
        ...overrides,
    };
}
describe('mystère autonome', () => {
    it('génère un document complet sans dépendance réseau', () => {
        const html = buildStandaloneHtml(base());
        expect(html.startsWith('<!doctype html>')).toBe(true);
        expect(html).toContain('Minute Papillon');
        expect(html).toContain(AUDIO);
        expect(html).not.toMatch(/https?:\/\//);
        expect(html).toContain('Trois');
    });
    it('échappe les données saisies', () => {
        const html = buildStandaloneHtml(base({
            title: '<script>alert(1)</script>',
            poeticSentence: 'Une phrase "avec" des <balises> & des \'apostrophes\'',
            options: [
                { id: 'a', label: '<img src=x onerror=alert(1)>' },
                { id: 'b', label: 'B & B' },
                { id: 'c', label: 'C' },
                { id: 'd', label: 'D' },
            ],
        }));
        expect(html).not.toContain('<script>alert(1)</script>');
        expect(html).not.toContain('<img src=x onerror=alert(1)>');
        expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
        expect(html).toContain('\\u003cimg src=x onerror=alert(1)\\u003e');
        expect(html).toContain('\\u0026');
        expect(html).toContain('\\"avec\\"');
        expect(html).toContain('\\u003cbalises\\u003e');
    });
    it('neutralise la fermeture de balise script dans le JSON embarqué', () => {
        const html = buildStandaloneHtml(base({
            options: [
                { id: 'a', label: '</script><script>alert(1)</script>' },
                { id: 'b', label: 'B' },
                { id: 'c', label: 'C' },
                { id: 'd', label: 'D' },
            ],
        }));
        const occurrences = html.split('</script>').length - 1;
        expect(occurrences).toBe(1);
        expect(html).toContain('\\u003c/script\\u003e');
    });
    it('refuse une URL audio qui n’est pas un data URL audio', () => {
        expect(() => buildStandaloneHtml(base({ audioDataUrl: 'https://exemple.test/son.mp3' }))).toThrow();
        expect(() => buildStandaloneHtml(base({ audioDataUrl: 'data:text/html;base64,AAAA' }))).toThrow();
        expect(() => buildStandaloneHtml(base({ audioDataUrl: 'javascript:alert(1)' }))).toThrow();
    });
    it('refuse moins de quatre propositions ou une bonne réponse absente', () => {
        expect(() => buildStandaloneHtml(base({ options: [{ id: 'a', label: 'A' }] }))).toThrow(/quatre/);
        expect(() => buildStandaloneHtml(base({ correctOptionId: 'z' }))).toThrow(/bonne réponse/);
    });
    it('refuse des bornes audio incohérentes', () => {
        expect(() => buildStandaloneHtml(base({ mysteryEnd: 0 }))).toThrow(/Bornes/);
        expect(() => buildStandaloneHtml(base({ contemplationEnd: 2 }))).toThrow(/Bornes/);
    });
});
describe('échappement', () => {
    it('échappe les cinq caractères sensibles', () => {
        expect(escapeHtml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&#39;');
    });
    it('échappe les caractères de séparation de ligne Unicode', () => {
        expect(safeJsonForScript({ text: 'a\u2028b\u2029c' })).toBe('{"text":"a\\u2028b\\u2029c"}');
    });
    it('reconnaît uniquement les data URLs audio', () => {
        expect(isSafeAudioDataUrl('data:audio/webm;codecs=opus;base64,AAA')).toBe(false);
        expect(isSafeAudioDataUrl('data:audio/webm;base64,AAA')).toBe(true);
        expect(isSafeAudioDataUrl('data:audio/mp4;base64,AAA=')).toBe(true);
        expect(isSafeAudioDataUrl('data:audio/mp4;base64,')).toBe(false);
    });
});
