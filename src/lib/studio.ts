import type { Mystery, Season } from '../content/types';

/** Réglages locaux du studio : rien n'est publié, tout reste sur l'appareil. */
export interface StudioState {
  version: 1;
  disabled: string[];
  /** Statut choisi à la main, prioritaire sur le statut du catalogue. */
  statuses: Record<string, 'valide' | 'a-valider'>;
}

export function createStudio(): StudioState {
  return { version: 1, disabled: [], statuses: {} };
}

export function sanitizeStudio(raw: unknown, season: Season): StudioState {
  const state = createStudio();
  if (!raw || typeof raw !== 'object') return state;
  const known = new Set(season.mysteries.map((m) => m.id));
  const candidate = raw as Partial<StudioState>;
  state.disabled = (Array.isArray(candidate.disabled) ? candidate.disabled : []).filter(
    (id): id is string => typeof id === 'string' && known.has(id),
  );
  for (const [id, value] of Object.entries(candidate.statuses ?? {})) {
    if (known.has(id) && (value === 'valide' || value === 'a-valider')) state.statuses[id] = value;
  }
  return state;
}

export function toggleMystery(state: StudioState, mysteryId: string): StudioState {
  const disabled = state.disabled.includes(mysteryId)
    ? state.disabled.filter((id) => id !== mysteryId)
    : [...state.disabled, mysteryId];
  return { ...state, disabled };
}

export function setStatus(state: StudioState, mysteryId: string, status: 'valide' | 'a-valider'): StudioState {
  return { ...state, statuses: { ...state.statuses, [mysteryId]: status } };
}

export function effectiveStatus(mystery: Mystery, studio: StudioState): 'valide' | 'a-valider' {
  return studio.statuses[mystery.id] ?? mystery.validationStatus ?? 'valide';
}

/** Export lisible du catalogue, licences comprises, sans aucune donnée personnelle. */
export function exportCatalog(season: Season, studio: StudioState): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    season: { id: season.id, title: season.title },
    mysteries: season.mysteries.map((mystery) => ({
      id: mystery.id,
      order: mystery.order,
      title: mystery.title,
      sourceName: mystery.sourceName,
      category: mystery.category,
      existentialTheme: mystery.existentialTheme ?? null,
      resonanceQuestion: mystery.resonanceQuestion ?? null,
      association: mystery.association ?? 'composition-editoriale',
      status: effectiveStatus(mystery, studio),
      disabled: studio.disabled.includes(mystery.id),
      verifiedAt: mystery.verifiedAt ?? null,
      audio: { src: mystery.audioSrc, ...mystery.credits },
      photo: mystery.photo
        ? { src: mystery.photo.src, alt: mystery.photo.alt, ...mystery.photo.credits }
        : null,
    })),
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function downloadText(filename: string, text: string, type = 'application/json'): void {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
