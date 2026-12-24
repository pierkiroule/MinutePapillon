/**
 * Préparation et export des photos proposées par les joueurs.
 * Tout se fait sur l'appareil : aucune photo ne part sans un geste explicite.
 */

export const MAX_PHOTO_SIDE = 1400;
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
export const MODERATION_REPO = 'https://github.com/pierkiroule/MinutePapillon';

export interface PreparedPhoto {
  blob: Blob;
  width: number;
  height: number;
  mime: string;
}

export interface PhotoProposal {
  mysteryId: string;
  mysteryTitle: string;
  caption: string;
  createdAt: string;
  photo: { mime: string; width: number; height: number; dataUrl: string };
}

export function photoErrorMessage(file: File): string | null {
  if (!file.type.startsWith('image/')) return 'Ce fichier n’est pas une image.';
  if (file.size > MAX_PHOTO_BYTES) return 'Cette image dépasse 8 Mo. Choisis-en une plus légère.';
  return null;
}

/**
 * Redimensionne et recompresse la photo pour rester frugal : 1400 px de côté
 * au plus, WebP si le navigateur sait l'encoder, JPEG sinon.
 */
export async function preparePhoto(file: File): Promise<PreparedPhoto> {
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1, MAX_PHOTO_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * ratio);
  const height = Math.round(bitmap.height * ratio);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas indisponible');
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

  let blob = await encode('image/webp', 0.82);
  let mime = 'image/webp';
  if (!blob || blob.type !== 'image/webp') {
    blob = await encode('image/jpeg', 0.82);
    mime = 'image/jpeg';
  }
  if (!blob) throw new Error('Encodage impossible');
  return { blob, width, height, mime };
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Lecture impossible'));
    reader.readAsDataURL(blob);
  });
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

/**
 * Le paquet envoyé à la modération : un seul fichier JSON, lisible à la main,
 * qui contient la photo en data URL et les métadonnées du mystère visé.
 */
export function buildProposalBundle(proposal: PhotoProposal): { filename: string; json: string } {
  const filename = `proposition-photo-${slugify(proposal.mysteryId)}-${proposal.createdAt.slice(0, 10)}.json`;
  const json = JSON.stringify(
    {
      kind: 'minute-papillon/photo-proposal',
      version: 1,
      createdAt: proposal.createdAt,
      mysteryId: proposal.mysteryId,
      mysteryTitle: proposal.mysteryTitle,
      caption: proposal.caption.trim(),
      consent: 'La personne déclare avoir pris cette photo et accepte son examen pour publication.',
      photo: proposal.photo,
    },
    null,
    2,
  );
  return { filename, json };
}

/** Le canal de modération d'aujourd'hui : une proposition déposée sur le dépôt. */
export function moderationIssueUrl(proposal: PhotoProposal, filename: string): string {
  const title = `Photo proposée — ${proposal.mysteryTitle}`;
  const body = [
    'Cette proposition a été préparée depuis l’application.',
    '',
    `- Mystère : ${proposal.mysteryTitle} (\`${proposal.mysteryId}\`)`,
    proposal.caption.trim() ? `- Légende : ${proposal.caption.trim()}` : '- Légende : aucune',
    `- Photo : ${proposal.photo.width} × ${proposal.photo.height} px, ${proposal.photo.mime}`,
    '',
    `Merci de joindre le fichier \`${filename}\` à cette proposition.`,
    '',
    'Critères de modération : voir docs/photos-et-moderation.md.',
  ].join('\n');
  const params = new URLSearchParams({ title, body });
  return `${MODERATION_REPO}/issues/new?${params.toString()}`;
}
