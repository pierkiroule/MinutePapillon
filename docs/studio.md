# Studio : le contrôle humain avant publication

Le studio est une page locale, accessible depuis l'accueil par le lien discret
« Studio » (ou par `?studio=1`). Il ne publie rien : il sert à écouter, relire,
vérifier et préparer.

## Ce qu'on peut y faire

- **Écouter** chaque son, voir son estampe et ses métadonnées réelles (durée,
  sonie mesurée, crête vraie, classe de licence).
- **Lire les trois mondes** de chaque mystère : la question, la bonne réponse, la
  révélation, les sources datées, le statut de vérification et l'invitation finale.
- **Lire** les crédits exacts : fichier, auteur, licence, page source, date de
  vérification.
- **Valider** ou remettre « à valider » un mystère. Un mystère « à valider » ne
  sort jamais du tirage.
- **Écarter** un mystère du tirage, ou le réintégrer.
- **Prévisualiser** les deux entrées d'un mystère : le jeu (deviner) et la
  révélation (les trois mondes).
- **Exporter** le catalogue en JSON, licences et énigmes comprises, sans aucune
  donnée personnelle.

## Les deux ateliers

### Atelier estampe

On importe un SVG, l'application le **nettoie** (scripts, `foreignObject`, `use`,
images externes, gestionnaires `on*`, liens `href` distants, `url(...)` distants),
le mesure (racine `<svg>`, `viewBox`, poids < 60 Ko) et l'affiche en petit format.
Le fichier nettoyé peut être enregistré, puis déposé dans
`public/illustrations/<id>.svg`. Rien n'est téléversé.

### Explorateur Commons

Une recherche de sons libres dans Wikimedia Commons. C'est **la seule requête
réseau de l'application**, et elle n'a lieu que si on la déclenche ici : le jeu
lui-même ne parle jamais à un serveur. Le résultat affiche l'auteur, la licence,
le poids et le type MIME ; la licence doit ensuite être vérifiée sur la page du
fichier avant tout usage.

## Où sont stockés les réglages

`localStorage`, clé `mp:studio` : `disabled` (identifiants écartés) et `statuses`
(statut choisi à la main). Rien n'est envoyé, rien n'est partagé entre appareils.

## Pourquoi un statut « à valider »

Un fichier peut être sous licence libre et pourtant inutilisable : mauvais sujet,
son saturé, estampe illisible en petit. Le statut permet de dire « je n'ai pas
encore écouté » plutôt que de publier par défaut. Le catalogue livré porte
`publicationStatus` pour chaque mystère, et `docs/sonotheque.md` rappelle la date
de vérification des licences.

## Après l'export

L'export sert de base de discussion : on le relit, on corrige le plan éditorial
(`scripts/media-plan.json`) ou les énigmes (`scripts/resonance-content.mjs`), on
relance `node scripts/build-catalog.mjs`. Le catalogue publié reste un fichier du
dépôt, relu en revue de code.
