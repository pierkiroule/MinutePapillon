# Ajouter un son, un mystère, une saison

Tout le contenu éditorial vit dans `scripts/` (source) et `src/content/`
(résultat compilé). Aucun composant d'interface ne contient de texte : ajouter un
mystère ne demande jamais de toucher à `src/screens/`.

Le flux complet :

```
scripts/media-plan.json ──────┐
scripts/resonance-content.mjs ─┤──> scripts/build-catalog.mjs ──> src/content/resonances.json
public/audio/resonances/*.mp3 ─┤                                  CREDITS.md
public/illustrations/*.svg ────┘                                  docs/sonotheque.md
```

## 1. Trouver un son authentique

Sources acceptables : Wikimedia Commons, Freesound, Openverse, autres sonothèques
ouvertes. Vérifier **individuellement** sur la page du fichier :

- la licence réelle (CC0 ou domaine public en priorité ; CC BY accepté avec
  attribution complète) — ne jamais requalifier un domaine public en CC0 ;
- l'absence de contenu protégé : musique, voix identifiable, conversation privée ;
- la qualité : pas de saturation, peu de bruit de fond, pas de réverbération
  artificielle ;
- la présence d'un passage de 3 à 8 secondes qui reste mystérieux hors contexte.

Écarter tout fichier dont la licence n'est pas explicite. Ne jamais inventer une
attribution.

## 2. Déclarer le son

Ajouter une entrée dans `scripts/media-plan.json` :

```json
{
  "id": "mon-mystere",
  "query": "rain leaves",
  "license": "CC0",
  "mystery": [2, 9],
  "contemplation": [0, 12],
  "note": "pourquoi ce son, ce qu'il remplace"
}
```

Puis :

```bash
FFMPEG=$(python3 -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())") \
  node scripts/prospect-media.mjs   # cherche, vérifie la licence, télécharge, optimise
```

Le script écrit `public/audio/resonances/<id>.mp3` (12 s, −18 LUFS, crête bornée,
fondus de 80 ms, 128 kb/s 44,1 kHz) et complète `scripts/media-manifest.json`
(auteur, page source, licence, mesure de sonie, empreinte).

Les deux fenêtres sont **deux points de vue du même enregistrement** : c'est ce
qui permet au joueur d'entendre le même son deux fois, avec une oreille
différente.

## 3. Dessiner l'estampe

Chaque mystère a une estampe SVG originale, jamais une photographie :

```
public/illustrations/<id>.svg    viewBox carré, encre fine, lavis, < 12 Ko
```

Deux façons de la produire :

- l'écrire dans `scripts/build-illustrations.mjs` (une fonction de dessin par
  identifiant), puis `node scripts/build-illustrations.mjs` ;
- l'importer dans le studio (Atelier estampe) : le fichier est nettoyé (scripts,
  gestionnaires d'événements et liens externes retirés), vérifié, puis
  enregistré. Déposez-le ensuite dans `public/illustrations/`.

Le crédit affiché est toujours « Estampe acoustique originale — Minute papillon ».

## 4. Écrire les trois mondes

Dans `scripts/resonance-content.mjs`, ajouter une entrée par identifiant de son :

```js
export const resonances = {
  'mon-mystere': {
    finalInvitation: 'Ce que le joueur emporte dehors.',
    questions: [
      {
        id: 'mn-histoire',
        domains: ['histoire'],
        question: 'Une question qui se termine par un point d’interrogation ?',
        options: [
          { id: 'a', text: 'Une réponse plausible' },
          { id: 'b', text: 'Une autre réponse plausible' },
          { id: 'c', text: 'La bonne réponse' },
          { id: 'd', text: 'Une quatrième réponse plausible' },
        ],
        correctAnswerId: 'c',
        revelation: 'Deux à quatre phrases : ce que l’on sait, et pourquoi c’est beau.',
        sources: [
          {
            title: 'Titre de l’ouvrage',
            author: 'Auteur',
            date: '1977',
            reference: 'Éditeur, chapitre ou page',
          },
        ],
        verificationStatus: 'verifie', // ou 'interpretation'
        historicalPeriod: 'Moyen Âge',
        geographicalContext: 'Europe',
      },
      // … trois questions au total
    ],
  },
};
```

Règles éditoriales vérifiées automatiquement par les tests :

- exactement **trois** énigmes, **quatre** réponses distinctes, une seule juste ;
- la question se termine par `?` et ne demande **jamais** de regarder une image ;
- chaque énigme porte une révélation et au moins une source datée ;
- `verificationStatus` distingue le fait établi de l'interprétation ;
- l'identifiant d'énigme est unique dans toute la saison.

## 5. Compiler et vérifier

```bash
node scripts/build-catalog.mjs   # JSON + CREDITS.md + docs/sonotheque.md
npm test                         # contenu, licences, poids, énigmes
npm run build
```

`build-catalog.mjs` vérifie la présence du son, de l'estampe et des trois
énigmes ; il échoue bruyamment plutôt que de publier un mystère incomplet.

## 6. Ajouter une saison

Une saison est un objet `Season` dans `src/content/catalog.ts` :

```ts
export const seasons: Season[] = [seasonOne, resonanceSeason, maNouvelleSaison];
```

Chaque mystère porte `seasonId`, `order` (1..n, sans trou) et une
`butterflyZone` parmi `BUTTERFLY_ZONES`. Une saison de sept mystères ou moins
utilise une zone par mystère ; au-delà, les zones se recyclent et les couleurs
se composent. La validation refuse les doublons d'identifiant entre saisons.
