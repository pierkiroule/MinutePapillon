# Crédits — La minute du papillon sonore

Chaque mystère de la saison « Les petits riens » repose sur **un seul enregistrement authentique** du quotidien. L’extrait mystérieux et la séquence contemplative sont **deux fenêtres du même fichier** : le joueur réécoute exactement le son qu’il a tenté de deviner.

Aucun son n’a été remplacé par une synthèse électronique.

## Licences

Tous les enregistrements proviennent de **Freesound** et sont publiés sous **CC0 1.0 Universal (domaine public)**.

- Licence : <https://creativecommons.org/publicdomain/zero/1.0/>
- CC0 n’exige aucune attribution. Elle est documentée ici, et affichée dans l’application, par transparence et par respect du travail des preneurs de son.
- Les conditions de chaque fichier ont été vérifiées individuellement sur sa page Freesound avant téléchargement. Aucune ressource de licence incertaine n’a été utilisée.

## Traitements appliqués

Pour chaque fichier, à partir de l’enregistrement d’origine :

1. découpe d’une fenêtre contenant l’extrait mystérieux et la séquence contemplative ;
2. normalisation perceptive **EBU R128** en deux passes (mesure puis application), cible `-20 LUFS`, crête vraie `-2 dBTP`, plage de sonie `11 LU` ;
3. fondus d’entrée et de sortie de **20 ms** pour éviter les clics ;
4. conversion en **MP3** à 96 kb/s (80 kb/s pour les sources mono), 44,1 kHz ;
5. suppression des métadonnées et des images de couverture.

Aucune réverbération, aucun élargissement stéréo, aucune compression créative, aucune égalisation décorative.

## Fichiers intégrés

| # | Mystère | Fichier | Source | Auteur | Licence | Page d’origine |
|---|---------|---------|--------|--------|---------|----------------|
| 1 | La pluie miniature | `pluie-miniature.mp3` | Rain on leaves | SamsterBirdies | CC0 1.0 | <https://freesound.org/people/SamsterBirdies/sounds/584272> |
| 2 | La musique du froid | `musique-du-froid.mp3` | Footsteps on snow (clean) | xkeril | CC0 1.0 | <https://freesound.org/people/xkeril/sounds/611277> |
| 3 | Le souffle des ailes | `souffle-des-ailes.mp3` | Bird flapping wings | Elfman-Rox | CC0 1.0 | <https://freesound.org/people/Elfman-Rox/sounds/238555> |
| 4 | Le moteur de la tendresse | `moteur-de-la-tendresse.mp3` | Cat purring .wav | pickleparade | CC0 1.0 | <https://freesound.org/people/pickleparade/sounds/262955> |
| 5 | La musique du matin | `musique-du-matin.mp3` | Spoon Stirring Cup | bolkmar | CC0 1.0 | <https://freesound.org/people/bolkmar/sounds/424488> |
| 6 | Les murmures du feu | `murmures-du-feu.mp3` | Fire in the stove | mcmikai | CC0 1.0 | <https://freesound.org/people/mcmikai/sounds/532191> |
| 7 | La danse invisible | `danse-invisible.mp3` | RAH_Flapping_Fabric_2.flac | narfnarfsillywilly | CC0 1.0 | <https://freesound.org/people/narfnarfsillywilly/sounds/57279> |

Poids total de la sonothèque : **environ 2,5 Mo** (2 510 156 octets au moment de la rédaction).

## Correspondance avec le catalogue

Le découpage exact (durée du fichier, bornes des deux fenêtres) est vérifié automatiquement par `tests/audio.test.ts` à partir de `src/content/audio-manifest.json`.

| Mystère | Durée | Extrait mystérieux | Écoute contemplative |
|---------|-------|--------------------|----------------------|
| La pluie miniature | 35,0 s | 1,5 → 8,5 s | 9,5 → 33,5 s |
| La musique du froid | 31,5 s | 1,5 → 7,5 s | 9,0 → 30,0 s |
| Le souffle des ailes | 24,5 s | 1,5 → 7,5 s | 8,0 → 23,0 s |
| Le moteur de la tendresse | 37,0 s | 1,5 → 8,5 s | 9,5 → 35,5 s |
| La musique du matin | 26,0 s | 1,5 → 8,0 s | 9,0 → 24,5 s |
| Les murmures du feu | 30,0 s | 1,5 → 7,5 s | 8,5 → 28,5 s |
| La danse invisible | 30,0 s | 1,5 → 7,5 s | 8,5 → 28,5 s |

## Sons écartés

Certains candidats ont été écartés avant intégration : bruit de fond trop présent, licence non vérifiable, ou sonorité trop éloignée du mystère annoncé. Aucun fichier n’a été conservé sans licence explicite.

## Ajouter un son

Voir `docs/ajouter-un-mystere.md`. Toute nouvelle ressource doit être vérifiée individuellement et documentée dans ce fichier.


## Photos de la base

La base photographique est en cours de constitution par contributions modérées.
Aucune photo n'est publiée pour l'instant. Chaque photo intégrée sera créditée
ici (auteur, licence, source, lien), et la procédure est décrite dans
[`docs/photos-et-moderation.md`](docs/photos-et-moderation.md).
