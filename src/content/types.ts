export type MysteryCategory =
  | 'murmures-du-vivant'
  | 'musiques-de-la-maison'
  | 'matieres-qui-parlent'
  | 'petites-meteorologies'
  | 'gestes-ordinaires'
  | 'resonances-urbaines'
  | 'sons-presque-invisibles';

export const CATEGORY_LABELS: Record<MysteryCategory, string> = {
  'murmures-du-vivant': 'Les murmures du vivant',
  'musiques-de-la-maison': 'Les musiques de la maison',
  'matieres-qui-parlent': 'Les matières qui parlent',
  'petites-meteorologies': 'Les petites météorologies',
  'gestes-ordinaires': 'Les gestes ordinaires',
  'resonances-urbaines': 'Les résonances urbaines',
  'sons-presque-invisibles': 'Les sons presque invisibles',
};

/** Sept zones de coloration du papillon, une par mystère de la saison. */
export type ButterflyZone =
  | 'aile-gauche-haute'
  | 'aile-gauche-basse'
  | 'aile-droite-haute'
  | 'aile-droite-basse'
  | 'corps'
  | 'antennes'
  | 'halo';

export const BUTTERFLY_ZONES: ButterflyZone[] = [
  'aile-gauche-haute',
  'aile-gauche-basse',
  'aile-droite-haute',
  'aile-droite-basse',
  'corps',
  'antennes',
  'halo',
];

export interface MysteryOption {
  id: string;
  label: string;
}

export interface Credits {
  title: string;
  author: string;
  source: string;
  url: string;
  license: string;
  licenseUrl: string;
}

/**
 * Une photo de la source, facultative. Elle n'illustre jamais le mystère
 * avant la révélation, et n'apparaît que si ses crédits sont complets.
 */
export interface PhotoCredits {
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
  url: string;
}

export interface MysteryPhoto {
  src: string;
  alt: string;
  caption?: string;
  credits: PhotoCredits;
}

export interface Mystery {
  id: string;
  seasonId: string;
  order: number;
  title: string;
  sourceName: string;
  audioSrc: string;
  mysteryStart: number;
  mysteryEnd: number;
  contemplationStart: number;
  contemplationEnd: number;
  options: MysteryOption[];
  correctOptionId: string;
  poeticSentence: string;
  /**
   * Le monde sonore : six fragments sensoriels qui décrivent ce que l'on
   * entend quand on prend le temps. Aucune explication, seulement des images.
   */
  sonicWorld: string[];
  resonanceWords: string[];
  realWorldInvitation: string;
  butterflyColor: string;
  butterflyZone: ButterflyZone;
  category: MysteryCategory;
  /** Thématique existentielle de la résonance, propre à la saison des résonances. */
  existentialTheme?: string;
  /** Question ouverte posée après la photographie. Jamais analysée, jamais envoyée. */
  resonanceQuestion?: string;
  /**
   * `capture-authentique` quand le son et l'image viennent du même événement,
   * `composition-editoriale` quand la photographie n'illustre que le sujet.
   */
  association?: 'capture-authentique' | 'composition-editoriale';
  /** `valide` après contrôle humain, `a-valider` tant que personne n'a écouté. */
  validationStatus?: 'valide' | 'a-valider';
  /** Date de vérification des licences (AAAA-MM-JJ). */
  verifiedAt?: string;
  credits: Credits;
  /** Indice textuel facultatif pour les personnes qui n'entendent pas ce son. */
  listeningHint?: string;
  /** Photo de la source, révélée avec le nom. Absente tant que la base n'est pas nourrie. */
  photo?: MysteryPhoto;
  /** L'estampe acoustique, révélée avec le nom de la source. */
  illustration?: Illustration;
  audioMetadata?: AudioMetadata;
  /** La question d'identification, formulée sans révéler la réponse. */
  identificationQuestion?: string;
  /** Les trois énigmes de résonance, posées après l'identification. */
  resonanceQuestions?: ResonanceQuestion[];
  /** L'invitation à la seconde écoute, ouverte et sans réponse attendue. */
  finalInvitation?: string;
  /** Un mystère en brouillon ne sort jamais du tirage. */
  publicationStatus?: PublicationStatus;
}


/** Une énigme de résonance : elle ne demande jamais de reconnaître le son. */
export interface ResonanceSource {
  title: string;
  author: string;
  date: string;
  reference: string;
}

export interface ResonanceOption {
  id: string;
  text: string;
}

export interface ResonanceQuestion {
  id: string;
  question: string;
  options: ResonanceOption[];
  correctAnswerId: string;
  revelation: string;
  domains: string[];
  actors: string[];
  historicalPeriod: string;
  geographicalContext: string;
  sources: ResonanceSource[];
  /** `verifie` pour un fait établi, `interpretation` pour une lecture assumée. */
  verificationStatus: 'verifie' | 'interpretation';
}

/** L'estampe acoustique : une illustration originale, jamais une photographie. */
export interface Illustration {
  src: string;
  alt: string;
  credit: string;
}

export interface AudioMetadata {
  durationSeconds: number;
  sampleRate: number;
  channels: number;
  bitrateKbps: number;
  format: string;
  loudnessLufs: number | null;
  truePeakDbtp: number | null;
  sha256: string | null;
  licenseClass: 'CC0' | 'domaine-public';
}

export type PublicationStatus = 'brouillon' | 'valide';

export interface Season {
  id: string;
  title: string;
  subtitle: string;
  closingSentence: string;
  mysteries: Mystery[];
}
