import { seasonOne } from './season-one';
import { validateSeasons } from './validate';
export const seasons = [seasonOne];
export const currentSeason = seasons[0];
export function getSeason(seasonId) {
    return seasons.find((season) => season.id === seasonId);
}
export function findMystery(mysteryId) {
    for (const season of seasons) {
        const mystery = season.mysteries.find((candidate) => candidate.id === mysteryId);
        if (mystery)
            return mystery;
    }
    return undefined;
}
export function seasonOf(mysteryId) {
    return seasons.find((season) => season.mysteries.some((m) => m.id === mysteryId));
}
export const contentIssues = validateSeasons(seasons);
if (contentIssues.length > 0) {
    const message = contentIssues
        .map((issue) => `[${issue.seasonId}/${issue.mysteryId ?? 'saison'}] ${issue.message}`)
        .join('\n');
    if (import.meta.env?.DEV)
        throw new Error(`Contenus invalides :\n${message}`);
    // eslint-disable-next-line no-console
    console.error(`Contenus invalides :\n${message}`);
}
