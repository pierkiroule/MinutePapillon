# La minute du papillon sonore

**Posons-nous sur ces ptits riens du quotidien !**

> Une minute pour jouer. Toute une journée pour s’émerveiller.

La minute du papillon sonore est un petit jeu quotidien de curiosité sonore et poétique. Chaque jour, un son mystérieux venu du quotidien : on l’écoute, on tente de le reconnaître, on découvre ce qu’il était vraiment — puis on le réécoute autrement.

Un même son, deux écoutes. La première pour deviner, la seconde pour s’émerveiller.

Le logotype est **une double lemniscate** : deux infinis croisés, une lemniscate par paire d’ailes, dont le point de croisement tient lieu de corps. Les lobes hauts sont étirés, les lobes bas resserrés — deux ailes antérieures, deux ailes postérieures. Le titre est posé au-dessus, comme sur une planche naturaliste. Les quatre lobes, le corps, l’ocelle et le halo se colorent à l’aquarelle au fil des sons cueillis — jamais selon la réussite aux devinettes.

<p align="center">
  <img src="docs/captures/home.webp" width="200" alt="Accueil — le logotype en double lemniscate et le bouton Mon mystère du jour" />
  <img src="docs/captures/guess.webp" width="200" alt="Deviner — extrait sonore, quatre propositions, trois essais" />
  <img src="docs/captures/contemplate.webp" width="200" alt="Contempler — la source révélée et la réécoute" />
  <img src="docs/captures/photo.webp" width="200" alt="Proposer une photo — préparation locale et envoi à la modération" />
  <img src="docs/captures/herbarium.webp" width="200" alt="L’herbier sonore — spécimen avec sa signature acoustique" />
</p>


## Les résonances du quotidien (seconde saison)

Vingt-cinq couples **son + photographie**, tous hébergés dans le dépôt, tous sous licence
CC0 ou domaine public, vérifiés fichier par fichier. Aucun appel réseau n'est nécessaire
pour jouer : ni API, ni CDN, ni police distante.

Deux parcours partagent la même sonothèque :

- **Le jeu** — deviner la source en trois essais, découvrir, garder un mot dans l'herbier.
- **La résonance** — écouter sans chercher, voir la photographie, recevoir une question
  ouverte, garder un mot si on le souhaite (`docs/resonance.md`).

Le mystère du jour est tiré au hasard parmi les sons validés encore inconnus : aucune série
à préserver, aucune pénalité, aucun échec.

### Le studio

Un lien discret « Studio » ouvre une page locale de contrôle : écouter, lire les licences,
valider ou écarter un mystère, prévisualiser les deux expériences, exporter le catalogue
(`docs/studio.md`).

### Chaîne de production des médias

```bash
node scripts/prospect-media.mjs   # prospection Commons, vérification CC0, téléchargement, optimisation
node scripts/build-catalog.mjs    # catalogue JSON, CREDITS.md, docs/sonotheque.md
npm test                          # dont les tests de licences et de poids des médias
```

Le plan éditorial vit dans `scripts/media-plan.json`, la traçabilité dans
`scripts/media-manifest.json`, et le résultat publié dans `src/content/resonances.json`.
Voir `docs/sonotheque.md` pour la liste des fichiers, leurs auteurs et leurs licences.

### Limites assumées

Les photographies illustrent le sujet : elles ne prouvent pas la provenance du son. Chaque
mystère est donc déclaré `composition-editoriale`, et l'interface ne prétend jamais montrer
« l'image du son ». Sept sujets prévus n'avaient pas de couple acceptable en CC0 ; ils ont été
remplacés par des sons équivalents, documentés dans le plan éditorial.

## Ce que le jeu ne fait pas

Aucun classement, aucun score, aucun chronomètre, aucune série à préserver, aucune pénalité, aucun échec, aucune publicité, aucune mécanique de rappel culpabilisant. Le jeu ne demande ni compte, ni e-mail, ni téléphone.

Ce n’est ni un outil thérapeutique, ni un programme de développement personnel, ni une validation scientifique. C’est un jeu, et il doit le rester.

## Le parcours

1. **Le rendez-vous** — l’accueil, le logotype papillon, un bouton : « Mon mystère du jour ».
2. **Deviner** — un extrait de 3 à 8 secondes, quatre propositions plausibles, trois essais, des formulations douces.
3. **Contempler** — la source est révélée, avec son titre poétique et une phrase ; une réécoute de 15 à 30 secondes du même enregistrement est proposée, jamais imposée. Sous le son, « le monde sonore » : six observations très détaillées du signal — densité des événements, attaques, registre, silences — qui s’ouvrent un à un pendant l’écoute.
4. **Garder** — un mot emporté, ou aucun ; le mystère rejoint l’herbier et une nuance se diffuse dans les ailes du papillon.
5. **Prolonger** — une invitation à écouter le monde réel, et la possibilité de mystifier un proche.

## Stack

React 18 · Vite 5 · TypeScript · CSS natif · SVG · Web Audio API · MediaRecorder · IndexedDB + localStorage · PWA.

Aucun backend, aucun compte, aucune API payante, aucune IA en production, aucun traqueur, aucune police distante.

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173/MinutePapillon/
```

```bash
npm run test       # 85 tests unitaires et d’intégrité
npm run build      # tsc -b && vite build  → dist/
npm run preview    # sert le build sur http://localhost:4173/MinutePapillon/
```

Parcours navigateur automatisés (mobile et bureau), sur le build de production :

```bash
npm run build
npm run preview -- --port 4173 &
node scripts/e2e.mjs http://localhost:4173/MinutePapillon/
```

Le script utilise le Chromium du système via `playwright-core` (`CHROMIUM_PATH` pour changer de binaire). Les captures sont écrites dans `.e2e-shots/`.

Il couvre : lecture réelle et arrêt, quatre propositions, trois essais sans
pénalité, révélation, dérive douce, herbier, mode démonstration, mystère
partagé, navigation clavier, import et découpage, enregistrement au
microphone (périphérique simulé), export HTML autonome rouvert en `file://`,
export du bilan et rechargement hors connexion.

## Modes d’URL

| URL | Effet |
|-----|-------|
| `/MinutePapillon/` | jeu quotidien normal |
| `/MinutePapillon/?demo=1` | démonstration : les sept mystères sont accessibles immédiatement, stockage totalement séparé |
| `/MinutePapillon/?mystere=<id>` | mystère officiel partagé, jouable tout de suite, sans toucher à la progression du destinataire |

## Structure

```
src/
  content/        catalogue éditorial (aucune logique d’interface)
    types.ts        types + catégories + zones du papillon
    season-one.ts   les sept mystères de la saison 1
    validate.ts     validation des contenus
    catalog.ts      accès, saisons disponibles, erreurs au démarrage
    audio-manifest.json  durées réelles des fichiers (vérifiées par les tests)
  lib/            moteurs indépendants de React
    audioEngine.ts  lecture, analyse, arrêt, libération des ressources
    useMysteryPlayer.ts  branchement React du moteur audio
    progress.ts     calendrier, découvertes, coloration
    experiment.ts   mesures locales et export
    quiz.ts         trois essais, ordre stable des propositions
    signature.ts    enveloppe acoustique → tracé SVG
    standalone.ts   génération sécurisée d’un mystère HTML autonome
    share.ts        partage natif, copie, téléchargement
    photo.ts        redimensionnement, paquet de proposition, canal de modération
    storage.ts, idb.ts, dates.ts, mode.ts, assets.ts
  components/     Logotype (double lemniscate + titre), papillon audioréactif, boutons
  screens/        accueil, deviner, contempler, garder, prolonger, herbier, création, photo, bilan
  styles/app.css  direction artistique
public/
  audio/          les sept enregistrements (MP3)
  photos/         photos de la base (WebP) — voir docs/photos-et-moderation.md
  icons/          icônes PWA originales
  manifest.webmanifest
scripts/
  process-audio.mjs  découpe + normalisation EBU R128
  audio-sources.json sources et fenêtres
  sw-plugin.ts       service worker versionné par contenu
  e2e.mjs            parcours navigateur
tests/            contenus, essais, calendrier, papillon, signatures, export, HTML autonome, audio
```

## Ajouter un mystère

Procédure complète : [`docs/ajouter-un-mystere.md`](docs/ajouter-un-mystere.md). En résumé :

1. choisir un enregistrement du quotidien et **vérifier sa licence** ;
2. l’ajouter à `scripts/audio-sources.json`, lancer `node scripts/process-audio.mjs` ;
3. décrire le mystère dans `src/content/season-one.ts` (ou une nouvelle saison) ;
4. mettre à jour `src/content/audio-manifest.json` et `CREDITS.md` ;
5. `npm run test` : la validation refuse les contenus incomplets.

## Les photos de la base

La révélation peut s’accompagner d’une photo de la source. Elle est facultative,
n’apparaît qu’au moment de la révélation, et n’est affichée que si ses crédits
sont complets (`photo.credits`).

La base n’est pas encore remplie : les photos arrivent par **contributions
modérées**. Depuis la révélation ou l’accueil, « Proposer une photo » permet de
photographier ou choisir une image, de la recadrer et de la compresser sur
l’appareil (WebP, 1400 px au plus), puis de préparer un fichier `proposition-photo-*.json`.
Rien n’est envoyé automatiquement : le joueur dépose lui-même ce fichier sur le
dépôt du projet, ou l’envoie par le canal de l’expérimentation.

Procédure de modération, critères de relecture et format d’intégration :
[`docs/photos-et-moderation.md`](docs/photos-et-moderation.md).

Aucun composant d’interface n’a besoin d’être modifié pour accueillir un nouveau mystère ou une nouvelle saison.

## Données et vie privée

Tout reste sur l’appareil : progression, mots choisis, mesures d’usage, enregistrements personnels. Rien n’est transmis automatiquement. Le bilan JSON est exporté uniquement sur demande, sans identifiant, sans mots personnels, sans enregistrements. Un bouton permet de tout effacer (`Retour d’expérience`).

## Déploiement

Le build est prévu pour GitHub Pages avec `base: '/MinutePapillon/'` et un service worker généré à chaque build (version dérivée du contenu, donc jamais bloqué sur une ancienne version).

- Application : <https://pierkiroule.github.io/MinutePapillon/>
- Démonstration : <https://pierkiroule.github.io/MinutePapillon/?demo=1>

Le workflow `.github/workflows/deploy.yml` installe, teste, compile et publie `dist/` à chaque intégration dans `main`. Il nécessite que GitHub Pages soit réglé sur **GitHub Actions** (Settings → Pages → Build and deployment → Source : GitHub Actions). Ce réglage ne peut pas être fait par le dépôt lui-même.

## Limites connues

- Safari iOS impose une interaction avant toute lecture : rien ne démarre automatiquement, et le premier son peut demander un second appui si le contexte audio a été suspendu par le système.
- Les fichiers HTML de mystères personnels s’ouvrent mal depuis certaines messageries et depuis iOS ; il faut alors passer par Fichiers ou un navigateur.
- Aucun lien public n’est généré pour les créations personnelles : il n’y a pas de backend, donc pas d’hébergement.
- Les signatures graphiques de l’herbier sont calculées localement au premier affichage puis mises en cache ; la toute première ouverture d’un specimen peut demander un court décodage.

## Crédits

Voir [`CREDITS.md`](CREDITS.md). Sept enregistrements, tous sous CC0 1.0, provenant de Freesound, découpés et normalisés sans traitement décoratif.
