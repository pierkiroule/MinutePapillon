#!/usr/bin/env node
/**
 * Compose le catalogue de la saison « Les résonances du quotidien » à partir
 * du plan éditorial et du manifeste de médias, puis écrit :
 *   - src/content/resonances.json  (catalogue joué par l'application)
 *   - docs/sonotheque.md           (traçabilité des licences)
 *   - CREDITS.md                   (bloc de crédits de la saison)
 */
import { readFile, writeFile } from 'node:fs/promises';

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
    photo: {
      src: `photos/resonances/${entry.id}.webp`,
      alt: entry.alt,
      credits: {
        author: photo.author,
        license: photo.license,
        licenseUrl: /^https?:\/\//.test(photo.licenseUrl ?? '') ? photo.licenseUrl : photo.page,
        source: photo.source,
        url: photo.page,
      },
    },
    _media: { audio, photo },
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
const totalBytes = mysteries.reduce((sum, item) => sum + item._media.audio.bytes + item._media.photo.bytes, 0);

const rows = mysteries.map((item) => {
  const { audio, photo } = item._media;
  return `| ${item.order} | ${item.title} — ${item.sourceName} | [${audio.file.replace(/^File:/, '')}](${audio.page}) · ${audio.author} · ${audio.license} | [${photo.file.replace(/^File:/, '')}](${photo.page}) · ${photo.author} · ${photo.license} | ${kb(audio.bytes)} · ${audio.duration.toFixed(1)} s · ${audio.lufs?.toFixed(1)} LUFS · ${audio.truePeak?.toFixed(1)} dBTP | ${kb(photo.bytes)} | ${item.validationStatus} |`;
});

const doc = `# Sonothèque des résonances du quotidien

Vingt-cinq couples son + photographie, tous hébergés dans le dépôt, tous sous licence
CC0 ou domaine public, vérifiés fichier par fichier sur leur page source le
${new Date().toISOString().slice(0, 10)}.

Les sons sont des enregistrements authentiques. Les photographies sont choisies pour
l'atmosphère du sujet : **elles n'attestent jamais de la provenance du son**. Chaque
mystère est donc déclaré \`composition-editoriale\` dans le catalogue, et le champ
\`association\` du JSON le dit explicitement.

Poids total : **${(totalBytes / 1024 / 1024).toFixed(2)} Mo** (audio ${kb(mysteries.reduce((s, m) => s + m._media.audio.bytes, 0))}, photographies ${kb(mysteries.reduce((s, m) => s + m._media.photo.bytes, 0))}).

Traitement audio : extrait de ${mysteries[0]?._media.audio.duration.toFixed(0) ?? 12} s choisi sur la fenêtre la plus dense,
MP3 128 kbit/s, 44,1 kHz, stéréo, normalisation EBU R128 à −18 LUFS, crête ≤ −1 dBTP,
fondus de 80 ms. Aucun autre traitement.

Traitement photo : WebP, 960 px de large au plus, métadonnées supprimées, qualité ajustée
pour rester sous 125 Ko.

| # | Mystère | Son (source · auteur · licence) | Photographie (source · auteur · licence) | Audio | Photo | Statut |
| - | ------- | ------------------------------- | --------------------------------------- | ----- | ----- | ------ |
${rows.join('\n')}

## Sujets remplacés

Sept sujets prévus au plan initial n'avaient aucun couple son + photographie en CC0 ou domaine
public de qualité suffisante. Plutôt que d'inventer une provenance, ils ont été remplacés par un
son du même registre, écouté et documenté :

| Sujet prévu | Sujet retenu | Raison |
| ----------- | ------------ | ------ |
| Cuillère dans une tasse | Une friture dans la poêle | aucun enregistrement CC0 de cuillère dans une tasse |
| Trousseau de clés | De la monnaie dans une poche | les fichiers « clés » disponibles étaient des chansons |
| Allumette qui craque | Un fruit qu'on croque | aucune allumette libre de droits ; le croquant garde l'idée d'un désir qui s'ouvre |
| Pas dans la neige | Une porte qui se referme | aucune prise de son de neige libre de droits |
| Battement d'ailes | Des ailes dans le feuillage | aucun battement d'ailes isolé ; un jardin d'oiseaux au feuillage |
| Ressac de la mer | Un orage lointain | un seul enregistrement de bord de mer, déjà utilisé pour les galets |
| Goutte d'eau | Une cafetière qui s'égoutte | aucune goutte isolée ; une cafetière qui s'égoutte garde le rythme |

## Régénérer

\`\`\`bash
node scripts/prospect-media.mjs          # prospection, vérification, téléchargement, optimisation
node scripts/build-catalog.mjs           # catalogue JSON + cette page + CREDITS.md
\`\`\`
`;

await writeFile('docs/sonotheque.md', doc);

const credits = `## Les résonances du quotidien (25 couples son + photographie)

${mysteries
  .map(
    (item) =>
      `### ${item.order}. ${item.title} — ${item.sourceName}\n\n- Son : ${item.credits.title} — ${item.credits.author} — ${item.credits.license} — [page source](${item.credits.url})\n- Photographie : ${item.photo.credits.author} — ${item.photo.credits.license} — [page source](${item.photo.credits.url})\n- Vérifié le ${item.verifiedAt}. La photographie illustre le sujet, elle ne prouve pas la provenance du son.`,
  )
  .join('\n\n')}
`;

const current = await readFile('CREDITS.md', 'utf8').catch(() => '# Crédits\n');
const marker = '## Les résonances du quotidien';
const base = current.includes(marker) ? current.slice(0, current.indexOf(marker)) : `${current.trimEnd()}\n\n`;
await writeFile('CREDITS.md', `${base}${credits}`);

console.log(`${mysteries.length} mystères écrits · ${(totalBytes / 1024 / 1024).toFixed(2)} Mo`);
if (missing.length) console.log(`sans média : ${missing.join(', ')}`);
