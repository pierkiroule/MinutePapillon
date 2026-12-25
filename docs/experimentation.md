# Protocole d’expérimentation — sept jours, une vingtaine de personnes

## Intention

Observer si un petit rituel sonore quotidien donne envie de revenir, d’écouter autrement et de transmettre. Il ne s’agit pas d’une validation scientifique, ni d’une mesure d’effet clinique, ni d’un programme de développement personnel. Le plaisir du jeu reste le critère premier.

## Ce que l’application enregistre, localement

| Mesure | Où | Détail |
|--------|----|--------|
| Jours de visite | `experiment.visitDays` | clé `AAAA-MM-JJ`, une entrée par jour |
| Sessions | `experiment.sessions` | nombre d’ouvertures de l’application |
| Mystères découverts | `experiment.mysteries[*].discoveredDay` | jour de découverte |
| Essais | `experiment.mysteries[*].attempts` | 1 à 3 |
| Réécoutes | `experiment.mysteries[*].replays` | nombre de lectures supplémentaires |
| Écoute contemplative | `experiment.mysteries[*].listeningMs` | durée cumulée pendant l’étape « Contempler » |
| Invitations ouvertes | `experiment.invitationsOpened` | clic sur « Je garde cette invitation » |
| Partages déclenchés | `experiment.sharesTriggered` | action de partage, **pas** un partage reçu |
| Créations personnelles | `experiment.creationsMade` | génération d’un mystère autonome |

Aucune identité, aucune adresse, aucun identifiant d’appareil, aucune donnée de localisation, aucune mesure transmise automatiquement.

Les mots personnels et les enregistrements ne sortent **jamais** de l’appareil et ne figurent pas dans l’export.

## Ce qui ne peut pas être mesuré sans backend

- Un partage effectivement reçu par quelqu’un.
- La rétention réelle au-delà de la visite.
- L’usage après désinstallation.

Ces limites sont affichées dans l’écran « Retour d’expérience » et ne doivent pas être présentées autrement dans un compte rendu.

## Déroulé proposé

1. **Jour 0** — envoi du lien, avec la phrase : « Un son du quotidien à reconnaître, trois mondes à traverser. Une minute suffit, et tu peux en écouter autant que tu veux. »
2. **Jours 1 à 7** — aucune relance automatique n’existe dans le produit. Une relance humaine unique à J+3 est possible si le protocole le prévoit, sans culpabilisation.
3. **Jour 7** — proposition de répondre aux trois questions facultatives et d’exporter le bilan JSON.
4. **Après** — un entretien de 10 minutes par participant, avec trois questions ouvertes : un son remarqué dans la semaine, une envie de transmettre, une attente pour une saison suivante.

## Trois questions de fin de saison

1. As-tu remarqué un son inhabituel dans ton quotidien cette semaine ?
2. As-tu eu envie de faire découvrir un mystère à quelqu’un ?
3. Qu’aimerais-tu retrouver dans une prochaine saison ?

## Export du bilan

`Retour d’expérience` → « Exporter mon bilan (JSON) ». Le fichier `minute-papillon-bilan.json` contient :

```json
{
  "application": "La minute du papillon sonore",
  "nature": "bilan local d’expérimentation, sans identifiant personnel",
  "exportedAt": "…",
  "firstVisit": "…",
  "visitDays": ["…"],
  "visitsCount": 5,
  "sessions": 9,
  "mysteries": { "pluie-miniature": { "attempts": 2, "replays": 3, "listeningSeconds": 41, "discoveredDay": "…" } },
  "discoveriesCount": 5,
  "invitationsOpened": 2,
  "sharesTriggered": 1,
  "creationsMade": 0,
  "answers": { "noticedSound": "…", "wantedToShare": "…", "nextSeason": "…" }
}
```

Il ne contient ni mot choisi, ni enregistrement, ni nom.

## Effacement

`Retour d’expérience` → « Supprimer mes données locales ». La progression, l’herbier et les mesures du mode courant sont effacés immédiatement. Effacer les données du site dans le navigateur produit le même résultat.

## Précautions

- Ne jamais présenter l’expérience comme un soin, une thérapie ou un protocole psychologique.
- Ne pas collecter de données de santé, même par conversation.
- Ne pas publier de verbatim sans accord explicite.
- Rappeler aux participants qu’ils peuvent arrêter à tout moment : aucun rendez-vous quotidien, aucune attente, rien ne se perd.

## Grille de lecture simple

| Question | Indice à regarder |
|----------|-------------------|
| Reviennent-ils spontanément ? | `visitsCount` et la répartition des jours |
| La révélation et la réécoute plaisent-elles ? | `listeningSeconds` par mystère, réponses ouvertes |
| Remarquent-ils de nouveaux sons ? | question 1, entretien |
| Veulent-ils mystifier un proche ? | `sharesTriggered`, question 2 |
| Deviennent-ils créateurs ? | `creationsMade` |

Un partage déclenché n’est pas un partage reçu : le compte rendu doit le préciser.
