import { describe, expect, it } from 'vitest';
import {
  buildProposalBundle,
  moderationIssueUrl,
  photoErrorMessage,
  slugify,
} from '../src/lib/photo';
import type { PhotoProposal } from '../src/lib/photo';
import { validateSeasons } from '../src/content/validate';
import { currentSeason } from '../src/content/catalog';
import type { MysteryPhoto, Season } from '../src/content/types';

const proposal: PhotoProposal = {
  mysteryId: 'la-pluie-miniature',
  mysteryTitle: 'La pluie miniature',
  caption: '  Devant ma fenêtre, après l’orage.  ',
  createdAt: '2026-03-04T08:12:00.000Z',
  photo: {
    mime: 'image/webp',
    width: 1400,
    height: 933,
    dataUrl: 'data:image/webp;base64,AAAA',
  },
};

const goodPhoto: MysteryPhoto = {
  src: './photos/pluie-sur-feuilles.webp',
  alt: 'Gouttes de pluie accrochées au bord d’une feuille verte',
  caption: 'Après l’averse, le jardin retient la lumière.',
  credits: {
    author: 'Camille Untel',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    source: 'Wikimedia Commons',
    url: 'https://commons.wikimedia.org/wiki/File:Exemple.jpg',
  },
};

function seasonWith(photo: MysteryPhoto | undefined): Season {
  const [first, ...rest] = currentSeason.mysteries;
  return { ...currentSeason, mysteries: [{ ...first, photo }, ...rest] };
}

describe('photoErrorMessage', () => {
  it('accepte une image raisonnable', () => {
    const file = new File([new Uint8Array(1024)], 'a.jpg', { type: 'image/jpeg' });
    expect(photoErrorMessage(file)).toBeNull();
  });

  it('refuse un fichier qui n’est pas une image', () => {
    const file = new File(['bonjour'], 'note.txt', { type: 'text/plain' });
    expect(photoErrorMessage(file)).toBe('Ce fichier n’est pas une image.');
  });

  it('refuse au-delà de 8 Mo', () => {
    const file = new File([new Uint8Array(9 * 1024 * 1024)], 'lourde.jpg', { type: 'image/jpeg' });
    expect(photoErrorMessage(file)).toBe('Cette image dépasse 8 Mo. Choisis-en une plus légère.');
  });
});

describe('slugify', () => {
  it('normalise accents et ponctuation', () => {
    expect(slugify('La pluie miniature •°')).toBe('la-pluie-miniature');
    expect(slugify('  Été — déjà vu ! ')).toBe('ete-deja-vu');
  });
});

describe('paquet de proposition', () => {
  it('porte la photo, le mystère et la légende nettoyée', () => {
    const { filename, json } = buildProposalBundle(proposal);
    expect(filename).toBe('proposition-photo-la-pluie-miniature-2026-03-04.json');
    const bundle = JSON.parse(json);
    expect(bundle.kind).toBe('minute-papillon/photo-proposal');
    expect(bundle.version).toBe(1);
    expect(bundle.caption).toBe('Devant ma fenêtre, après l’orage.');
    expect(bundle.photo.dataUrl).toBe('data:image/webp;base64,AAAA');
    expect(bundle.photo.width).toBe(1400);
  });

  it('ne transporte aucune identité ni donnée d’expérimentation', () => {
    const bundle = JSON.parse(buildProposalBundle(proposal).json);
    expect(Object.keys(bundle).sort()).toEqual([
      'caption',
      'consent',
      'createdAt',
      'kind',
      'mysteryId',
      'mysteryTitle',
      'photo',
      'version',
    ]);
  });

  it('garde le texte saisi intact dans le JSON', () => {
    const bundle = JSON.parse(
      buildProposalBundle({ ...proposal, caption: '</script><b>coucou</b>' }).json,
    );
    expect(bundle.caption).toBe('</script><b>coucou</b>');
  });
});

describe('canal de modération', () => {
  it('ouvre une proposition sur le dépôt, sans révéler la photo', () => {
    const url = moderationIssueUrl(proposal, 'proposition-photo-x.json');
    expect(url.startsWith('https://github.com/pierkiroule/MinutePapillon/issues/new?')).toBe(true);
    expect(decodeURIComponent(url.replace(/\+/g, ' '))).toContain('La pluie miniature');
    expect(url).not.toContain('base64');
  });
});

describe('validation des photos de la base', () => {
  const issuesFor = (photo: MysteryPhoto | undefined) =>
    validateSeasons([seasonWith(photo)]).filter((issue) => issue.mysteryId === currentSeason.mysteries[0].id);

  it('accepte une photo documentée', () => {
    expect(issuesFor(goodPhoto)).toEqual([]);
  });

  it('ignore un mystère sans photo', () => {
    expect(issuesFor(undefined)).toEqual([]);
  });

  it('refuse une source distante ou non webp', () => {
    expect(issuesFor({ ...goodPhoto, src: 'https://exemple.fr/a.webp' }).length).toBeGreaterThan(0);
    expect(issuesFor({ ...goodPhoto, src: './photos/a.jpg' }).length).toBeGreaterThan(0);
  });

  it('exige une description alternative utile', () => {
    expect(issuesFor({ ...goodPhoto, alt: 'pluie' }).length).toBeGreaterThan(0);
  });

  it('exige des crédits complets', () => {
    const broken = { ...goodPhoto, credits: { ...goodPhoto.credits, author: '' } };
    expect(issuesFor(broken).length).toBeGreaterThan(0);
    const noLicenseUrl = { ...goodPhoto, credits: { ...goodPhoto.credits, licenseUrl: '' } };
    expect(issuesFor(noLicenseUrl).length).toBeGreaterThan(0);
  });

  it('borne la légende', () => {
    expect(issuesFor({ ...goodPhoto, caption: 'a'.repeat(121) }).length).toBeGreaterThan(0);
  });
});
