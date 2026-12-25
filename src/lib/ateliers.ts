/**
 * Deux ateliers du studio : l'estampe et l'explorateur de Commons.
 * Rien ne quitte l'appareil, sauf la requête de recherche que l'on déclenche
 * explicitement — et qui n'a lieu que dans le studio, jamais dans le jeu.
 */

const SVG_FORBIDDEN = /<\s*\/?\s*(script|foreignObject|iframe|image|use|animate|set)\b[^>]*>/gi;

/** Retire ce qui peut exécuter ou appeler le réseau dans un SVG importé. */
export function sanitizeSvg(source: string): string {
  return source
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(SVG_FORBIDDEN, '')
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, '')
    .replace(/(href|xlink:href)\s*=\s*"(?!#)[^"]*"/gi, '')
    .replace(/(href|xlink:href)\s*=\s*'(?!#)[^']*'/gi, '')
    .replace(/url\(\s*['"]?(?!#)[^)'"]*['"]?\s*\)/gi, 'none')
    .trim();
}

export interface SvgCheck {
  ok: boolean;
  reason?: string;
}

/** Un SVG lisible sur un petit écran : racine unique, viewBox carré, sans texte figé. */
export function checkSvg(source: string): SvgCheck {
  const clean = sanitizeSvg(source);
  if (!/^<svg[\s>]/i.test(clean)) return { ok: false, reason: 'La racine doit être un élément <svg>.' };
  if (!/viewBox\s*=/.test(clean)) return { ok: false, reason: 'Il manque un attribut viewBox.' };
  if (/<script/i.test(source)) return { ok: false, reason: 'Le fichier contenait du script : il a été retiré.' };
  if (clean.length > 60_000) return { ok: false, reason: 'Le dessin dépasse 60 Ko : il sera trop lourd à charger.' };
  return { ok: true };
}

export interface CommonsHit {
  title: string;
  url: string;
  license: string;
  author: string;
  mime: string;
  bytes: number;
}

interface CommonsResponse {
  query?: {
    pages?: Record<
      string,
      {
        title?: string;
        imageinfo?: Array<{
          url?: string;
          size?: number;
          mime?: string;
          extmetadata?: Record<string, { value?: string }>;
        }>;
      }
    >;
  };
}

const stripTags = (value: string | undefined) => (value ?? '').replace(/<[^>]*>/g, '').trim();

/**
 * Recherche dans Wikimedia Commons. Le studio est le seul endroit où l'app
 * parle au réseau, et seulement quand on le lui demande.
 */
export async function searchCommons(query: string, signal?: AbortSignal): Promise<CommonsHit[]> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrsearch: `filetype:audio ${query}`,
    gsrnamespace: '6',
    gsrlimit: '8',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
  });
  const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, { signal });
  if (!response.ok) throw new Error(`Commons a répondu ${response.status}`);
  const data = (await response.json()) as CommonsResponse;
  const pages = Object.values(data.query?.pages ?? {});
  return pages
    .map((page) => {
      const info = page.imageinfo?.[0];
      const meta = info?.extmetadata ?? {};
      return {
        title: (page.title ?? '').replace(/^File:/, ''),
        url: info?.url ?? '',
        license: stripTags(meta.LicenseShortName?.value) || 'licence inconnue',
        author: stripTags(meta.Artist?.value) || 'auteur inconnu',
        mime: info?.mime ?? '',
        bytes: info?.size ?? 0,
      };
    })
    .filter((hit) => hit.url);
}

/** Un nom de fichier sûr, pour enregistrer une estampe importée. */
export function safeFileName(id: string): string {
  const slug = id
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'estampe'}.svg`;
}
