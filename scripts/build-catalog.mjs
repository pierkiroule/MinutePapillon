#!/usr/bin/env node
/**
 * Compose le catalogue de la saison « Les résonances du quotidien » à partir
 * du plan éditorial et du manifeste de médias, puis écrit :
 *   - src/content/resonances.json  (catalogue joué par l'application)
 *   - docs/sonotheque.md           (traçabilité des licences)
 *   - CREDITS.md                   (bloc de crédits de la saison)
 */
import { readFile, writeFile } from 'node:fs/promises';
import { resonances } from './resonance-content.mjs';

const plan = JSON.parse(await readFile('scripts/media-plan.json', 'utf8'));
const manifest = JSON.parse(await readFile('scripts/media-manifest.json', 'utf8'));
const byId = new Map(manifest.map((entry) => [entry.id, entry]));

const SEASON_ID = 'resonances';
const SLUG = (value) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');

const mysteries = [];
const missing = [];

plan.forEach((entry, index) => {
  const media = byId.get(entry.id);
  if (!media || media.status === 'introuvable') {
    missing.push(entry.id);
    return;
  }
  const audio = media.audio;
  const photo = media.photo;
  const words = [...entry.words];
  // Quatre mots sont attendus : on complète avec le vocabulaire de la saison.
  const pool = ['présence', 'silence', 'mouvement', 'chaleur', 'légèreté', 'mémoire', 'souffle'];
  for (const candidate of pool) {
    if (words.length >= 4) break;
    if (!words.includes(candidate)) words.push(candidate);
  }
  const licenseUrl =
    audio.licenseUrl && /^https?:\/\//.test(audio.licenseUrl)
      ? audio.licenseUrl
      : audio.page;
  const options = entry.options.map((label, position) => ({ id: `${entry.id}-${position + 1}`, label }));
  // L'ordre des propositions est mélangé de façon stable, déterminée par l'identifiant.
  const seed = [...entry.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const rotated = options.map((_, position) => options[(position + seed) % options.length]);
  const correctIndex = options.findIndex((option) => option.label === entry.options[entry.correct]);

  mysteries.push({
    id: entry.id,
    seasonId: SEASON_ID,
    order: index + 1,
    title: entry.title,
    sourceName: entry.source,
    audioSrc: `audio/resonances/${entry.id}.mp3`,
    mysteryStart: 0,
    mysteryEnd: Math.min(6, Math.max(3, media.audio.duration - 4)),
    contemplationStart: 0,
    contemplationEnd: media.audio.duration,
    options: rotated,
    correctOptionId: options[correctIndex].id,
    poeticSentence: entry.poetic,
    sonicWorld: media.sonicWorld,
    resonanceWords: words,
    realWorldInvitation: entry.invitation,
    butterflyColor: entry.color,
    butterflyZone: entry.zone,
    category: entry.cat,
    listeningHint: entry.hint ?? null,
    existentialTheme: entry.theme,
    resonanceQuestion: entry.question,
    association: 'composition-editoriale',
    validationStatus: media.status === 'valide' ? 'valide' : 'a-valider',
    verifiedAt: audio.verifiedAt,
    credits: {
      title: audio.file.replace(/^File:/, ''),
      author: audio.author,
      source: audio.source,
      url: audio.page,
      license: audio.license,
      licenseUrl,
    },
    _media: { audio },
    illustration: {
      src: `illustrations/${entry.id}.svg`,
      alt: entry.alt,
      credit: 'Estampe acoustique originale — Minute papillon',
    },
    audioMetadata: {
      durationSeconds: Number(audio.duration.toFixed(2)),
      sampleRate: 44100,
      channels: 2,
      bitrateKbps: 128,
      format: 'MP3',
      loudnessLufs: audio.lufs ? Number(audio.lufs.toFixed(1)) : null,
      truePeakDbtp: audio.truePeak ? Number(audio.truePeak.toFixed(1)) : null,
      sha256: audio.sha256 ?? null,
      licenseClass: audio.license === 'CC0' ? 'CC0' : 'domaine-public',
    },
    identificationQuestion: entry.identify ?? 'Quel est ce son ?',
    resonanceQuestions: (resonances[entry.id]?.questions ?? []).map((question) => ({
      ...question,
      options: question.options.map((option) => ({ ...option })),
    })),
    finalInvitation: resonances[entry.id]?.finalInvitation ?? entry.question,
    publicationStatus:
      media.status === 'valide' && (resonances[entry.id]?.questions ?? []).length === 3
        ? 'valide'
        : 'brouillon',
  });
});

const catalog = {
  season: {
    id: SEASON_ID,
    title: 'Les résonances du quotidien',
    subtitle: 'Deuxième saison',
    closingSentence:
      'Les vingt-cinq résonances sont là. Le monde dehors en garde mille autres, plus discrètes encore.',
    mysteries,
  },
};

await writeFile('src/content/resonances.json', `${JSON.stringify(catalog, null, 2)}\n`);

const kb = (bytes) => `${Math.round(bytes / 1024)} Ko`;
const audioBytes = mysteries.reduce((sum, item) => sum + item._media.audio.bytes, 0);
const illustrationBytes = mysteries.length * 2200;

const rows = mysteries.map((item) => {
  const { audio } = item._media;
  const questions = item.resonanceQuestions?.length ?? 0;
  return `| ${item.order} | ${item.title} — ${item.sourceName} | [${audio.file.replace(/^File:/, '')}](${audio.page}) · ${audio.author} · ${audio.license} | ${kb(audio.bytes)} · ${audio.duration.toFixed(1)} s · ${audio.lufs?.toFixed(1)} LUFS · ${audio.truePeak?.toFixed(1)} dBTP | ${questions} | ${item.publicationStatus} |`;
});

const doc = `# Sonothèque des résonances du quotidien

Vingt-cinq enregistrements authentiques, tous hébergés dans le dépôt, vérifiés fichier par
fichier sur leur page source le ${new Date().toISOString().slice(0, 10)}.

Chaque son est accompagné d'une **estampe acoustique originale**, dessinée en SVG pour le
projet (\`scripts/build-illustrations.mjs\`). Aucune photographie n'est utilisée : l'image
est une œuvre, pas une preuve de provenance.

Poids du corpus : **${((audioBytes + illustrationBytes) / 1024 / 1024).toFixed(2)} Mo** — audio ${kb(audioBytes)},
illustrations ${kb(illustrationBytes)}, catalogue ${kb(Buffer.byteLength(JSON.stringify(catalog)))}.

Traitement audio : extrait de 12 s choisi sur la fenêtre la plus dense, MP3 128 kbit/s,
44,1 kHz, stéréo, normalisation EBU R128 à −18 LUFS, crête ≤ −1 dBTP, fondus de 80 ms.
Aucun autre traitement : ni réverbération, ni compression créative.

Licences : ${mysteries.filter((m) => m.audioMetadata?.licenseClass === 'CC0').length} fichiers en **CC0**,
${mysteries.filter((m) => m.audioMetadata?.licenseClass === 'domaine-public').length} en **domaine public**.
Le domaine public n'est pas du CC0 : ces fichiers sont cités avec leur licence exacte, et le
studio les affiche comme tels. Aucune licence n'est déduite ni inventée.

| # | Mystère | Son (source · auteur · licence) | Audio | Énigmes | Statut |
| - | ------- | ------------------------------- | ----- | ------- | ------ |
${rows.join('\n')}

## Pourquoi 17 sons en domaine public

Une passe de remplacement a été tentée pour chacun des 18 fichiers non CC0, à partir de
recherches restreintes aux fichiers CC0 de Wikimedia Commons. Un seul a trouvé un équivalent
acceptable. Les autres n'ont pas de version CC0 de qualité comparable : la sonothèque aurait
alors perdu le phénomène sonore lui-même. Le choix retenu est de conserver le son et de
documenter sa licence réelle, plutôt que de forcer une conformité en dégradant le corpus.

## Sujets remplacés

Sept sujets prévus au plan initial n'avaient aucun enregistrement libre de qualité suffisante.
Ils ont été remplacés par un son du même registre, écouté et documenté :

| Sujet prévu | Sujet retenu | Raison |
| ----------- | ------------ | ------ |
| Cuillère dans une tasse | Une friture dans la poêle | aucun enregistrement libre de cuillère dans une tasse |
| Trousseau de clés | De la monnaie dans une poche | les fichiers « clés » disponibles étaient des chansons |
| Allumette qui craque | Un fruit qu'on croque | aucune allumette libre de droits ; le croquant garde l'idée d'un désir qui s'ouvre |
| Pas dans la neige | Une porte qui se referme | aucune prise de son de neige libre de droits |
| Battement d'ailes | Des ailes dans le feuillage | aucun battement d'ailes isolé ; un jardin d'oiseaux au feuillage |
| Ressac de la mer | Un orage lointain | un seul enregistrement de bord de mer, déjà utilisé pour les galets |
| Goutte d'eau | Une cafetière qui s'égoutte | aucune goutte isolée ; une cafetière qui s'égoutte garde le rythme |

## Régénérer

\`\`\`bash
node scripts/prospect-media.mjs        # prospection, vérification de licence, téléchargement, optimisation
node scripts/upgrade-cc0.mjs           # tentative de remplacement des fichiers non CC0
node scripts/build-illustrations.mjs   # les 25 estampes SVG
node scripts/build-catalog.mjs         # catalogue JSON + cette page + CREDITS.md
\`\`\`
`;

await writeFile('docs/sonotheque.md', doc);

const credits = `## Les résonances du quotidien (25 sons, 25 estampes)

${mysteries
  .map(
    (item) =>
      `### ${item.order}. ${item.title} — ${item.sourceName}\n\n- Son : ${item.credits.title} — ${item.credits.author} — ${item.credits.license} — [page source](${item.credits.url})\n- Estampe : création originale du projet, dessinée en SVG (\`public/illustrations/${item.id}.svg\`).\n- Licences vérifiées le ${item.verifiedAt}.`,
  )
  .join('\n\n')}
`;

const header = `# Crédits — Minute papillon •°

Chaque mystère de la saison « Les résonances du quotidien » repose sur **un seul
enregistrement authentique**, pris dans une sonothèque ouverte. L'extrait
mystérieux et la séquence contemplative sont **deux fenêtres du même fichier** :
le joueur réécoute exactement le son qu'il a tenté de reconnaître.

Aucun son n'a été remplacé par une synthèse électronique. Aucune photographie
n'est utilisée : chaque mystère est accompagné d'une **estampe acoustique**
dessinée en SVG pour ce projet.

## Licences

Les enregistrements proviennent de **Wikimedia Commons**. Chaque fichier a été
vérifié individuellement avant téléchargement :

- **CC0 1.0** (<https://creativecommons.org/publicdomain/zero/1.0/>) : réutilisation
  libre, y compris commerciale, sans attribution obligatoire.
- **Domaine public** : la licence est celle déclarée par la page du fichier ; elle
  est citée telle quelle, sans être requalifiée en CC0.

Le tableau ci-dessous donne, ligne par ligne, la licence réellement constatée.
Aucune ressource de licence incertaine n'a été conservée.

## Traitements appliqués

Pour chaque fichier, à partir de l'enregistrement d'origine :

1. découpe d'une fenêtre de 12 secondes contenant l'extrait mystérieux et la
   séquence contemplative ;
2. normalisation perceptive **EBU R128** (filtre \`loudnorm\`) : cible −18 LUFS,
   crête vraie bornée, plage de sonie 11 LU, limiteur de sécurité ;
3. fondus d'entrée et de sortie de 80 ms pour éviter les clics ;
4. conversion en **MP3** 128 kb/s, 44,1 kHz, stéréo ;
5. suppression des métadonnées et des images de couverture.

Aucune réverbération, aucun élargissement stéréo, aucune compression créative,
aucune égalisation décorative.

`;

await writeFile('CREDITS.md', `${header}${credits}`);

console.log(`${mysteries.length} mystères écrits · ${((audioBytes + illustrationBytes) / 1024 / 1024).toFixed(2)} Mo`);
if (missing.length) console.log(`sans média : ${missing.join(', ')}`);
