import type { Mystery, Season } from '../content/types';

/** Un mystère est jouable s'il a passé le contrôle humain (ou n'a pas de statut). */
export function isPlayable(mystery: Mystery): boolean {
  return (mystery.validationStatus ?? 'valide') === 'valide';
}

export interface DrawOptions {
  /** Identifiants écartés localement depuis le studio. */
  disabled?: string[];
  /** Source d'aléa injectable, pour les tests. */
  random?: () => number;
}

/**
 * Tire un mystère au hasard parmi ceux qui sont jouables et encore inconnus.
 * Aucune répétition : un mystère découvert sort définitivement du tirage.
 * Renvoie `null` quand tout a été découvert.
 */
export function drawMystery(
  season: Season,
  discovered: string[],
  options: DrawOptions = {},
): Mystery | null {
  const seen = new Set(discovered);
  const disabled = new Set(options.disabled ?? []);
  const pool = season.mysteries.filter(
    (mystery) => !seen.has(mystery.id) && !disabled.has(mystery.id) && isPlayable(mystery),
  );
  if (pool.length === 0) return null;
  const random = options.random ?? Math.random;
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  return pool[index];
}

/** Nombre de mystères encore à découvrir, toutes catégories confondues. */
export function remainingCount(season: Season, discovered: string[], disabled: string[] = []): number {
  const seen = new Set(discovered);
  const off = new Set(disabled);
  return season.mysteries.filter((m) => !seen.has(m.id) && !off.has(m.id) && isPlayable(m)).length;
}
