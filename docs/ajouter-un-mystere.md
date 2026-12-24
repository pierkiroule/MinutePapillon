# Ajouter un son, un mystère, une saison

Tout le contenu vit dans `src/content/`. Aucun composant d’interface ne contient de texte éditorial : ajouter un mystère ne demande jamais de toucher à `src/screens/`.

## 1. Trouver un son authentique

Sources acceptables : Freesound, Wikimedia Commons, Openverse, autres sonothèques ouvertes.

Pour chaque candidat, vérifier **individuellement** :

- la licence affichée sur la page d’origine (CC0 ou domaine public en priorité, CC BY accepté avec attribution complète) ;
- l’absence de contenu protégé (musique, voix identifiable, conversation privée) ;
- la qualité : pas de saturation, peu de bruit de fond, pas de réverbération artificielle ;
- la présence d’un passage de 3 à 8 secondes qui reste mystérieux hors contexte.

Écarter sans hésiter tout fichier dont la licence n’est pas explicite. Ne jamais inventer une attribution.

## 2. Enregistrer la source

Ajouter une entrée dans `scripts/audio-sources.json` :

```json
{
  "id": "mon-mystere",
  "file": "mon-mystere.mp3",
  "source": "mon_fichier_source.mp3",
  "sourceUrl": "https://cdn.freesound.org/previews/…-hq.mp3",
  "mystery": [10, 16],
  "contemplation": [17, 40],
  "channels": 2
}
```

- `mystery` et `contemplation` sont des fenêtres du **même** fichier, exprimées en secondes dans la source.
- Elles ne doivent pas se chevaucher : la contemplation commence après la fin de l’extrait mystérieux.
- `channels` : 2 si la source est réellement stéréo, 1 sinon.

Puis :

```bash
FFMPEG=/chemin/vers/ffmpeg node scripts/process-audio.mjs
```

Le script télécharge dans `.audio-cache/`, normalise en deux passes (EBU R128, `-20 LUFS`, `-2 dBTP`), applique des fondus de 20 ms, encode en MP3 et écrit les fichiers dans `public/audio/`. Il affiche les bornes recalculées dans le fichier produit.

## 3. Décrire le mystère

Dans `src/content/season-one.ts` (ou un nouveau fichier de saison), ajouter un objet conforme à `Mystery` :

```ts
{
  id: 'mon-mystere',
  seasonId: 'les-petits-riens',
  order: 8,
  title: 'Le titre poétique',
  sourceName: 'Ce que c’était vraiment',
  audioSrc: 'audio/mon-mystere.mp3',
  mysteryStart: 1.5,      // bornes dans le fichier produit, pas dans la source
  mysteryEnd: 7.5,
  contemplationStart: 8.5,
  contemplationEnd: 28.5,
  options: [
    { id: 'bonne', label: 'La vraie réponse' },
    { id: 'autre-1', label: 'Une piste plausible' },
    { id: 'autre-2', label: 'Une autre piste plausible' },
    { id: 'autre-3', label: 'Une dernière piste plausible' },
  ],
  correctOptionId: 'bonne',
  poeticSentence: 'Une phrase courte, concrète, non explicative.',
  sonicWorld: [
    'Un premier détail, très concret, que l’on entend en tendant l’oreille.',
    'Un deuxième, plus ténu, presque en arrière-plan.',
    'Une comparaison sensorielle, sans expliquer le son.',
    'Un mouvement : ce que fait le son dans l’espace.',
    'Un détail de matière, de grain, de texture.',
    'Une image finale qui laisse la place au silence.',
  ],
  resonanceWords: ['mot', 'mot', 'mot', 'mot'],
  realWorldInvitation: 'Aujourd’hui, prête attention à…',
  butterflyColor: '#8FA78D',
  butterflyZone: 'halo',
  category: 'sons-presque-invisibles',
  listeningHint: 'Indice descriptif facultatif, sans révéler la réponse.',
  credits: {
    title: 'Titre d’origine',
    author: 'Auteur',
    source: 'Freesound',
    url: 'https://freesound.org/people/…/sounds/…',
    license: 'CC0 1.0 (domaine public)',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
}
```

Règles éditoriales vérifiées par `src/content/validate.ts` :

- extrait mystérieux entre 3 et 8 secondes, contemplation entre 15 et 30 secondes ;
- la contemplation commence après la fin de l’extrait ;
- quatre propositions, toutes différentes, avec une bonne réponse présente ;
- identifiants uniques, `order` unique et croissant ;
- une zone de papillon par mystère, sans doublon dans la saison ;
- crédits complets (auteur, licence, URL) ;
- catégorie existante ;
- `sonicWorld` : 4 à 8 fragments (six recommandés), chacun entre 18 et 165 caractères, tous différents, aucun identique à `poeticSentence`.

### Écrire le monde sonore

C'est le cœur contemplatif du mystère : six observations très détaillées de ce que l'on entend quand on prend le temps. Le registre est celui d'un carnet d'écoute, pas d'un poème : aucune image, aucune comparaison, aucune personnification. La contemplation vient de la précision et de la lenteur, jamais d'un ornement.

Règles d'écriture, tenues par la relecture :

- décrire ce qui s'entend et se compte : nombre d'événements par seconde, durée des attaques et des extinctions, registre occupé, écarts de niveau, silences, proximité de la source ;
- une observation par fragment, phrase calme et complète, lisible sur un téléphone ;
- s'appuyer sur l'enregistrement réel : mesurer avant d'écrire, ne jamais inventer un chiffre ;
- ne pas nommer exactement la source, ni répéter la phrase poétique ;
- ne pas expliquer pourquoi le son est ainsi : la compréhension vient de l'écoute, pas du texte ;
- finir sur une observation qui laisse le son s'éteindre.

La couche poétique du mystère vit uniquement dans `poeticSentence`, et les invitations dans `realWorldInvitation`. Le monde sonore, lui, reste factuel.

Exemple, pour un son continu et clair : « Les impacts tombent en continu, cinq à six par seconde, sans qu'aucun ne se détache vraiment. »

Les fragments s'affichent un à un pendant la réécoute contemplative (toutes les 1,6 s), et d'un seul bloc si `prefers-reduced-motion` est actif.

Les sept zones disponibles : `aile-gauche-haute`, `aile-gauche-basse`, `aile-droite-haute`, `aile-droite-basse`, `corps`, `antennes`, `halo`. Une saison de sept mystères peut donc colorer le papillon entier ; une saison suivante peut réutiliser les zones, dans un autre ordre.

## 4. Mettre à jour les vérifications

1. `src/content/audio-manifest.json` : ajouter la durée réelle et les bornes (le test `tests/audio.test.ts` compare le catalogue au manifeste et vérifie que chaque fenêtre tient dans le fichier).
2. `CREDITS.md` : nouvelle ligne dans le tableau, avec licence et page d’origine.
3. `npm run test` : la validation et les tests d’intégrité audio doivent passer.
4. `npm run build`, puis vérifier à l’oreille l’extrait et la contemplation.

## 5. Ajouter une saison

Créer `src/content/season-two.ts` exportant un objet `Season`, puis l’ajouter à `seasons` dans `src/content/catalog.ts` et changer `currentSeason`. Le moteur lit `season.mysteries` : aucun autre changement n’est nécessaire.

Une saison peut contenir moins de sept mystères. L'écran d'accueil affiche alors un message de fin de saison dès le dernier mystère découvert, et l’herbier reste accessible.

## 6. Vérifier une licence CC BY

Si le son est en CC BY, l’attribution doit être **visible dans l’application** et dans `CREDITS.md` : titre, auteur, licence avec lien, indication de modification (« découpé et normalisé »). Le champ `credits` est affiché à l’étape « Contempler ».
