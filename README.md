# Minute papillon •°

**En quête du merveilleux du quotidien.**

> Une minute pour jouer. Toute une journée pour s'émerveiller.

Minute papillon est un jeu d'écoute sensible. On tire **un son au hasard parmi
vingt-cinq**, on le reconnaît, puis on découvre **trois mondes** qu'il relie :
une histoire, une société, une science, un poème. Chaque réponse ouvre sa
source.

Le son n'est plus la devinette : il est la porte. Ce qui se joue, c'est ce que
le son réveille — un fait, une mémoire, une image du monde.

Aucun classement, aucun score, aucune série à préserver, aucun échec, aucune
limite quotidienne : autant de sons qu'on veut, quand on veut. Une minute de
jeu, puis le monde réel.

<p align="center">
  <img src="docs/captures/home.webp" width="180" alt="Accueil — le logotype et le bouton Un son au hasard" />
  <img src="docs/captures/guess.webp" width="180" alt="Deviner — extrait sonore, quatre propositions, trois essais" />
  <img src="docs/captures/reveal.webp" width="180" alt="Révéler — la source, son estampe acoustique, le monde sonore" />
  <img src="docs/captures/monde.webp" width="180" alt="Un des trois mondes — une énigme de résonance documentée" />
  <img src="docs/captures/garder.webp" width="180" alt="Garder — le mot emporté rejoint l'herbier" />
  <img src="docs/captures/herbier.webp" width="180" alt="L'herbier sonore — estampe, signature acoustique, mot gardé" />
</p>

## Ce qui a changé dans cette refonte

- **La photographie a disparu du produit.** Aucune photo n'est affichée, aucun
  champ `photo` n'existe plus dans le catalogue. Le jeu est exclusivement sonore.
- **Chaque son porte trois énigmes de résonance** (25 sons × 3 = 75), chacune avec
  sa révélation documentée et ses sources datées.
- **Les images sont des estampes acoustiques originales**, dessinées en SVG pour
  ce projet (`scripts/build-illustrations.mjs`), hébergées dans le dépôt.
- **Un studio documentaire** permet de relire les trois mondes, vérifier les
  licences, importer une estampe nettoyée et chercher un son libre dans Commons.
- **Les écrans orphelins ont été retirés** : plus de proposition de photo, plus
  de second parcours concurrent. Un seul chemin, six temps.

## Le parcours

1. **Le rendez-vous** — l'accueil, le logotype, un bouton : « Un son au hasard ».
2. **Deviner** — un extrait de 3 à 8 secondes, quatre propositions plausibles,
   trois essais, des formulations douces, aucun son d'erreur.
3. **Révéler** — le nom de la source, son titre poétique, l'estampe acoustique,
   puis « le monde sonore » : des observations concrètes du signal qui s'ouvrent
   une à une pendant l'écoute.
4. **Les trois mondes** — trois énigmes de résonance. Chaque réponse, juste ou
   non, ouvre immédiatement sa révélation et ses sources. Aucun cumul de points.
5. **Garder** — un mot emporté, ou aucun ; le mystère rejoint l'herbier et une
   nuance se diffuse dans les ailes du papillon.
6. **Prolonger** — une invitation à écouter le monde réel, la possibilité de
   mystifier un proche, et « Un autre son au hasard » pour continuer sans
   attendre demain.

## La sonothèque

25 enregistrements authentiques, tous dans le dépôt, tous vérifiés fichier par
fichier sur Wikimedia Commons : **8 en CC0**, **17 en domaine public**. Le
domaine public n'est jamais requalifié en CC0 : chaque ligne de `CREDITS.md`
donne la licence réellement constatée.

Traitement : fenêtre de 12 s, normalisation EBU R128 à −18 LUFS, crête bornée,
fondus de 80 ms, MP3 128 kb/s 44,1 kHz stéréo, métadonnées supprimées. Aucune
réverbération, aucune spatialisation, aucun effet décoratif.

Poids : **4,7 Mo** d'audio et **104 Ko** d'estampes, pour l'unique saison du
catalogue.

## Stack

React 18 · Vite 5 · TypeScript · CSS natif · SVG · Web Audio API · MediaRecorder ·
IndexedDB + localStorage · PWA.

Aucun backend, aucun compte, aucune API payante, aucune IA en production, aucun
traqueur, aucune police distante.

## Démarrer

```bash
npm install
npm run dev      # http://localhost:5173/MinutePapillon/
npm test         # 100 tests (vitest)
npm run build    # dist/ + service worker versionné
npm run preview  # sert dist/ sur le chemin de GitHub Pages
```

## Modes d'URL

| URL | Effet |
| --- | --- |
| `/` | le jeu, au hasard |
| `/?demo=1` | démonstration : les 25 mystères, progression isolée |
| `/?mystere=<id>` | un mystère partagé, jouable sans toucher à sa progression |
| `/?studio=1` | le studio documentaire |

## Structure

```
src/
  content/     types, catalogue JSON généré, validation
  lib/         audio, progression, herbier, studio, ateliers, quiz, export
  screens/     Home, PlayFlow (Deviner → Révéler → 3 mondes → Garder → Prolonger), Herbier, Studio…
  components/  Papillon SVG audioréactif, boutons, logotype
scripts/       prospection, estampes, catalogue, contenus de résonance
public/        audio/, illustrations/, icons/, manifest, service worker
docs/          sonothèque, ajouter un mystère, studio, estampes, expérimentation
```

## Ajouter un mystère

Voir `docs/ajouter-un-mystere.md` : le son, l'estampe, les trois énigmes, la
validation. En résumé :

```bash
# 1. déposer le son dans public/audio/resonances/<id>.mp3 et le déclarer dans scripts/media-plan.json
# 2. dessiner l'estampe : public/illustrations/<id>.svg (ou l'importer via le studio)
# 3. écrire les trois énigmes dans scripts/resonance-content.mjs
node scripts/build-catalog.mjs
npm test
```

Le moteur ne change jamais : il lit le catalogue et affiche ce qu'il trouve.

## Données et vie privée

Tout reste sur l'appareil : progression, mots gardés, journal d'expérimentation.
Aucun identifiant, aucun envoi automatique. L'export du bilan est volontaire et
ne contient ni les enregistrements personnels ni les mots saisis
(`docs/experimentation.md`).

## Déploiement

GitHub Pages, via `.github/workflows/deploy.yml` : tests, build, publication de
`dist/` sur `main`. URL : <https://pierkiroule.github.io/MinutePapillon/>.

## Limites connues

- Les enregistrements viennent de Commons : leur qualité acoustique est celle du
  dépôt d'origine, pas d'une prise de son commandée.
- 17 fichiers sont en domaine public, pas en CC0 : réutilisation libre mais
  l'attribution reste due selon la licence d'origine, citée dans `CREDITS.md`.
- Les énigmes marquées `interpretation` dans le studio sont des lectures
  documentées, pas des faits établis.
- Aucun test sur appareil physique (iOS Safari, Android Chrome) n'a été mené
  dans cet environnement : seuls Chromium mobile et desktop ont été vérifiés.
- Le catalogue ne contient qu'une saison, celle des vingt-cinq sons Wikimedia.
  Les sept sons de la première version ont été retirés du dépôt : leurs anciens
  liens partagés (`?mystere=<id>`) retombent proprement sur le jeu.

## Crédits

`CREDITS.md` (sons, licences, traitements) et `docs/sonotheque.md` (tableau
complet, poids, mesure de sonie). Les estampes sont des créations originales du
projet.
