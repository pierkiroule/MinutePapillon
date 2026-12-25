import { findMystery } from '../content/catalog';

export type Mode =
  | { kind: 'daily' }
  | { kind: 'demo' }
  | { kind: 'shared'; mysteryId: string };

export const DEMO_QUERY = 'demo';
export const SHARED_QUERY = 'mystere';
export const STUDIO_QUERY = 'studio';

/** `?demo=1` isole complètement la démonstration ; `?mystere=<id>` ouvre un mystère partagé. */
export function resolveMode(search: string): Mode {
  const params = new URLSearchParams(search);
  if (params.get(DEMO_QUERY) === '1') return { kind: 'demo' };
  const shared = params.get(SHARED_QUERY);
  if (shared && findMystery(shared)) return { kind: 'shared', mysteryId: shared };
  return { kind: 'daily' };
}

export function storagePrefix(mode: Mode): string {
  if (mode.kind === 'demo') return 'mp:demo:';
  // Un mystère partagé ne doit jamais toucher à la progression quotidienne.
  if (mode.kind === 'shared') return 'mp:shared:';
  return 'mp:daily:';
}

export function modeLabel(mode: Mode): string | null {
  if (mode.kind === 'demo') return 'Mode démonstration';
  if (mode.kind === 'shared') return 'Mystère partagé';
  return null;
}
