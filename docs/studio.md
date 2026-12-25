# Studio : le contrôle humain avant publication

Le studio est une page locale, accessible depuis l'accueil par le lien discret « Studio ».
Il ne publie rien : il sert à écouter, vérifier et choisir.

## Ce qu'on peut y faire

- **Écouter** chaque son et voir sa photographie.
- **Lire** les crédits exacts : fichier, auteur, licence, page source, date de vérification.
- **Valider** ou remettre « à valider » un mystère. Un mystère « à valider » ne sort jamais
  du tirage.
- **Écarter** un mystère du tirage (ou le réintégrer).
- **Prévisualiser** les deux expériences : le jeu (deviner) et la résonance (contempler).
- **Exporter** le catalogue en JSON, licences comprises, sans aucune donnée personnelle.

## Où sont stockés les réglages

`localStorage`, clé `mp:studio`. Trois champs : `disabled` (identifiants écartés) et `statuses`
(statut choisi à la main). Rien n'est envoyé, rien n'est partagé entre appareils.

## Pourquoi un statut « à valider »

Un fichier peut être sous licence libre et pourtant inutilisable : mauvais sujet, son saturé,
photographie hors propos. Le statut permet de dire « je n'ai pas encore écouté » plutôt que de
publier par défaut. Le catalogue livré porte `validationStatus` pour chaque mystère, et
`docs/sonotheque.md` rappelle la date de vérification des licences.

## Après l'export

L'export sert de base de discussion : on le relit, on corrige le plan éditorial
(`scripts/media-plan.json`), on relance `node scripts/build-catalog.mjs`. Le catalogue publié
reste un fichier du dépôt, relu en revue de code.
