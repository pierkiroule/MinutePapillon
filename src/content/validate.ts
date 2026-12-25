import { BUTTERFLY_ZONES, CATEGORY_LABELS } from './types';
import type { Mystery, Season } from './types';

export interface ValidationIssue {
  seasonId: string;
  mysteryId: string | null;
  message: string;
}

const HEX = /^#[0-9a-fA-F]{6}$/;

function validateMystery(
  mystery: Mystery,
  index: number,
  season: Season,
  issues: ValidationIssue[],
  seenIds: Set<string>,
  seenZones: Set<string>,
) {
  const where = { seasonId: season.id, mysteryId: mystery.id };
  const fail = (message: string) => issues.push({ ...where, message });

  if (!mystery.id || seenIds.has(mystery.id)) fail('identifiant absent ou dupliqué');
  seenIds.add(mystery.id);

  if (mystery.seasonId !== season.id) fail('seasonId incohérent avec la saison');
  if (mystery.order !== index + 1) fail(`order attendu ${index + 1}, reçu ${mystery.order}`);
  if (!mystery.title?.trim()) fail('titre manquant');
  if (!mystery.sourceName?.trim()) fail('nom de la source manquant');
  if (!mystery.poeticSentence?.trim()) fail('phrase poétique manquante');
  if (!mystery.realWorldInvitation?.trim()) fail('invitation manquante');

  const world = mystery.sonicWorld ?? [];
  if (world.length < 4 || world.length > 8) {
    fail(`monde sonore : 4 à 8 fragments attendus, reçu ${world.length}`);
  }
  if (world.some((line) => !line?.trim())) fail('fragment de monde sonore vide');
  if (world.some((line) => line.length < 18 || line.length > 165)) {
    fail('fragment de monde sonore hors bornes (18 à 165 caractères)');
  }
  if (new Set(world.map((line) => line.trim().toLowerCase())).size !== world.length) {
    fail('fragments de monde sonore dupliqués');
  }
  if (world.some((line) => line.trim() === mystery.poeticSentence.trim())) {
    fail('le monde sonore répète la phrase poétique');
  }
  if (!mystery.audioSrc?.trim() || /^https?:/.test(mystery.audioSrc)) {
    fail('audioSrc doit être un chemin local');
  }

  if (mystery.options.length !== 4) fail('quatre propositions exactement sont requises');
  const optionIds = new Set(mystery.options.map((o) => o.id));
  const labels = new Set(mystery.options.map((o) => o.label.trim().toLowerCase()));
  if (optionIds.size !== mystery.options.length) fail('identifiants de propositions dupliqués');
  if (labels.size !== mystery.options.length) fail('libellés de propositions dupliqués');
  if (mystery.options.some((o) => !o.label?.trim())) fail('libellé de proposition vide');
  if (!optionIds.has(mystery.correctOptionId)) fail('correctOptionId absent des propositions');

  if (!(mystery.mysteryStart >= 0)) fail('mysteryStart négatif');
  const mysteryDuration = mystery.mysteryEnd - mystery.mysteryStart;
  if (mysteryDuration < 3 || mysteryDuration > 8) {
    fail(`extrait mystérieux hors bornes (${mysteryDuration.toFixed(1)} s)`);
  }
  // Les deux écoutes peuvent se superposer : c'est le même enregistrement,
  // simplement écouté deux fois. Seule la fin doit aller plus loin.
  if (mystery.contemplationEnd <= mystery.mysteryEnd) {
    fail('la contemplation doit aller au-delà de l’extrait mystérieux');
  }
  const contemplationDuration = mystery.contemplationEnd - mystery.contemplationStart;
  if (contemplationDuration < 8 || contemplationDuration > 30) {
    fail(`séquence contemplative hors bornes (${contemplationDuration.toFixed(1)} s)`);
  }

  if (mystery.resonanceWords.length !== 4) fail('quatre mots de résonance sont requis');
  if (new Set(mystery.resonanceWords).size !== mystery.resonanceWords.length) {
    fail('mots de résonance dupliqués');
  }

  if (!HEX.test(mystery.butterflyColor)) fail('butterflyColor doit être un hexadécimal #RRGGBB');
  if (!BUTTERFLY_ZONES.includes(mystery.butterflyZone)) fail('zone de papillon inconnue');
  // Une saison courte garde une zone par mystère ; une saison longue les recycle.
  if (season.mysteries.length <= BUTTERFLY_ZONES.length && seenZones.has(mystery.butterflyZone)) {
    fail('zone de papillon déjà utilisée dans la saison');
  }
  seenZones.add(mystery.butterflyZone);

  if (!(mystery.category in CATEGORY_LABELS)) fail('catégorie inconnue');

  const credits = mystery.credits;
  if (!credits?.title || !credits?.author || !credits?.source) fail('crédits incomplets');
  if (!/^https?:\/\//.test(credits?.url ?? '')) fail('URL de crédit invalide');
  if (!/^https?:\/\//.test(credits?.licenseUrl ?? '')) fail('URL de licence invalide');
  if (!credits?.license) fail('licence manquante');

  if (mystery.photo) {
    const photo = mystery.photo;
    if (!/^\.?\/?photos\/[a-z0-9/-]+\.webp$/.test(photo.src)) {
      fail('photo : src doit pointer vers photos/<nom>.webp');
    }
    if ((photo.alt ?? '').trim().length < 20) fail('photo : description alternative trop courte');
    if (photo.caption !== undefined && photo.caption.length > 120) fail('photo : légende trop longue');
    const pc = photo.credits;
    if (!pc?.author || !pc?.license || !pc?.source) fail('photo : crédits incomplets');
    if (!/^https?:\/\//.test(pc?.url ?? '')) fail('photo : URL de crédit invalide');
    if (!/^https?:\/\//.test(pc?.licenseUrl ?? '')) fail('photo : URL de licence invalide');
  }
}

export function validateSeasons(seasons: Season[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seasonIds = new Set<string>();

  for (const season of seasons) {
    if (!season.id || seasonIds.has(season.id)) {
      issues.push({ seasonId: season.id, mysteryId: null, message: 'saison dupliquée ou sans id' });
    }
    seasonIds.add(season.id);
    if (!season.title?.trim()) {
      issues.push({ seasonId: season.id, mysteryId: null, message: 'titre de saison manquant' });
    }
    if (season.mysteries.length === 0) {
      issues.push({ seasonId: season.id, mysteryId: null, message: 'saison vide' });
    }
    const seenIds = new Set<string>();
    const seenZones = new Set<string>();
    season.mysteries.forEach((mystery, index) =>
      validateMystery(mystery, index, season, issues, seenIds, seenZones),
    );
  }

  const allIds = new Set<string>();
  for (const season of seasons) {
    for (const mystery of season.mysteries) {
      if (allIds.has(mystery.id)) {
        issues.push({ seasonId: season.id, mysteryId: mystery.id, message: 'id présent dans deux saisons' });
      }
      allIds.add(mystery.id);
    }
  }

  return issues;
}
