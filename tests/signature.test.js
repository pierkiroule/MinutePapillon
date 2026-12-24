import { describe, expect, it } from 'vitest';
import { computeEnvelope, envelopeToPath, pseudoEnvelope, } from '../src/lib/signature';
import { buildShareUrl } from '../src/lib/share';
describe('signatures acoustiques', () => {
    it('normalise l’enveloppe entre 0 et 1', () => {
        const samples = new Float32Array(960);
        for (let i = 0; i < samples.length; i += 1) {
            samples[i] = Math.sin((i / 960) * Math.PI * 8) * 0.6;
        }
        const envelope = computeEnvelope(samples, 96);
        expect(envelope).toHaveLength(96);
        for (const value of envelope) {
            expect(value).toBeGreaterThanOrEqual(0);
            expect(value).toBeLessThanOrEqual(1);
        }
        expect(Math.max(...envelope)).toBeCloseTo(1, 5);
    });
    it('gère un signal silencieux', () => {
        const envelope = computeEnvelope(new Float32Array(1000), 16);
        expect(envelope).toHaveLength(16);
        expect(envelope.every((value) => value === 0)).toBe(true);
    });
    it('produit un chemin SVG fermé et exploitable', () => {
        const path = envelopeToPath([0.1, 0.5, 0.9, 0.4, 0.2], 320, 48);
        expect(path.startsWith('M ')).toBe(true);
        expect(path.endsWith('Z')).toBe(true);
        expect(path).toContain('Q');
        expect(path).not.toContain('NaN');
        expect(path).not.toContain('Infinity');
    });
    it('produit une signature de repli déterministe', () => {
        expect(pseudoEnvelope('pluie-miniature')).toEqual(pseudoEnvelope('pluie-miniature'));
        expect(pseudoEnvelope('pluie-miniature')).not.toEqual(pseudoEnvelope('musique-du-froid'));
        expect(pseudoEnvelope('x', 20)).toHaveLength(20);
        expect(pseudoEnvelope('x').every((value) => value > 0 && value <= 1)).toBe(true);
    });
    it('reste borné avec une enveloppe vide', () => {
        expect(envelopeToPath([], 100, 40)).toBe('');
    });
});
describe('liens de partage', () => {
    it('construit un lien stable sans révéler la réponse', () => {
        const url = buildShareUrl('https://pierkiroule.github.io/MinutePapillon/?demo=1#top', 'musique-du-matin');
        expect(url).toBe('https://pierkiroule.github.io/MinutePapillon/?mystere=musique-du-matin');
        expect(url).not.toContain('cuillere');
    });
    it('conserve le chemin de base du déploiement', () => {
        const url = buildShareUrl('http://localhost:5173/MinutePapillon/', 'danse-invisible');
        expect(url).toContain('/MinutePapillon/?mystere=danse-invisible');
    });
});
