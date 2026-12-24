import { describe, expect, it } from 'vitest';
import { createExperiment, exportExperiment, noteAttempt, noteCreation, noteDiscoveryDay, noteInvitation, noteListening, noteReplay, noteShare, registerVisit, setAnswer, startSession, } from '../src/lib/experiment';
describe('mesures locales', () => {
    it('compte les jours de visite une seule fois', () => {
        let state = registerVisit(createExperiment('2026-03-01T08:00:00.000Z'), '2026-03-01');
        state = registerVisit(state, '2026-03-01');
        state = registerVisit(state, '2026-03-02');
        expect(state.visitDays).toEqual(['2026-03-01', '2026-03-02']);
        expect(startSession(state).sessions).toBe(1);
    });
    it('accumule essais, réécoutes et durée d’écoute', () => {
        let state = createExperiment('2026-03-01T08:00:00.000Z');
        state = noteAttempt(state, 'pluie-miniature');
        state = noteAttempt(state, 'pluie-miniature');
        state = noteReplay(state, 'pluie-miniature');
        state = noteListening(state, 'pluie-miniature', 12000);
        state = noteListening(state, 'pluie-miniature', 8000);
        expect(state.mysteries['pluie-miniature']).toMatchObject({
            attempts: 2,
            replays: 1,
            listeningMs: 20000,
        });
    });
    it('ignore une durée d’écoute absurde', () => {
        const state = noteListening(createExperiment('2026-03-01T08:00:00.000Z'), 'x', -50);
        expect(state.mysteries.x).toBeUndefined();
    });
    it('compte séparément invitations, partages et créations', () => {
        let state = createExperiment('2026-03-01T08:00:00.000Z');
        state = noteInvitation(state);
        state = noteShare(state);
        state = noteCreation(state);
        expect(state).toMatchObject({ invitationsOpened: 1, sharesTriggered: 1, creationsMade: 1 });
    });
});
describe('export du bilan', () => {
    it('produit un JSON sans identité ni mot personnel', () => {
        let state = createExperiment('2026-03-01T08:00:00.000Z');
        state = registerVisit(state, '2026-03-01');
        state = noteAttempt(state, 'pluie-miniature');
        state = noteReplay(state, 'pluie-miniature');
        state = noteListening(state, 'pluie-miniature', 15000);
        state = noteDiscoveryDay(state, 'pluie-miniature', '2026-03-01');
        state = setAnswer(state, 'noticedSound', 'un grillon le soir');
        const json = exportExperiment(state, '2026-03-08T10:00:00.000Z');
        const parsed = JSON.parse(json);
        expect(parsed.application).toBe('Minute Papillon');
        expect(parsed.visitDays).toEqual(['2026-03-01']);
        expect(parsed.discoveriesCount).toBe(1);
        expect(parsed.mysteries['pluie-miniature'].listeningSeconds).toBe(15);
        expect(parsed.answers.noticedSound).toBe('un grillon le soir');
        expect(json).not.toMatch(/word/i);
        expect(json).not.toMatch(/audio/i);
        expect(json).not.toMatch(/email|name|identité/i);
    });
    it('exporte un bilan vide valide', () => {
        const parsed = JSON.parse(exportExperiment(createExperiment('2026-03-01T08:00:00.000Z'), '2026-03-01T09:00:00.000Z'));
        expect(parsed.discoveriesCount).toBe(0);
        expect(parsed.visitDays).toEqual([]);
    });
});
