# Photos de la base et modération

La révélation d’un mystère peut s’accompagner d’une photo de sa source. Elle
n’apparaît qu’après le nom de la source, jamais avant. Elle est **facultative** :
l’expérience sonore tient seule debout.

Aujourd’hui, la base des photos est **vide**. Elle se remplit par contributions
relues une à une. Ce document décrit comment une photo arrive dans le dépôt,
comment elle est relue, et comment on l’intègre au catalogue.

## 1. Ce que voit le joueur

- Pendant « Deviner » : aucune photo, aucun indice visuel.
- Pendant « Contempler » : la photo apparaît en fondu sous la phrase poétique,
  avec sa légende et ses crédits. Si le mystère n’a pas encore de photo, une
  ligne discrète propose d’en envoyer une.
- Depuis l’accueil : « Proposer une photo ».

## 2. Proposer une photo, depuis l’application

Le parcours tient en quatre gestes, entièrement sur l’appareil :

1. choisir le son concerné ;
2. prendre la photo ou choisir une image (jusqu’à 8 Mo) ;
3. laisser l’application la redimensionner (1400 px de côté au plus) et la
   recompresser en WebP qualité 0,82 ;
4. cocher la déclaration (photo prise par soi-même, aucune personne sans
   accord, publication envisagée sous CC0), puis :
   - **Garder sur cet appareil** : la proposition rejoint le stockage local
     (IndexedDB), en attente d’envoi ;
   - **Préparer l’envoi à la modération** : un fichier
     `proposition-photo-<mystère>-<date>.json` est produit, partagé via Web Share
     lorsqu’il est disponible, sinon téléchargé.

Aucun envoi réseau n’a lieu. Le fichier contient la photo (data URL), le mystère
visé, la légende éventuelle et la déclaration. Il ne contient aucune identité,
aucune donnée d’expérimentation, aucun mot personnel.

Le bouton « Déposer la proposition » ouvre une proposition préremplie sur le
dépôt GitHub du projet : le fichier JSON y est joint à la main. C’est le canal
de modération actuel, sans backend ni service payant.

## 3. Relire une proposition

Critères, dans cet ordre :

1. **Sujet** : la photo montre-t-elle bien la source du son ? Une photo juste
   vaut mieux qu’une photo spectaculaire.
2. **Personnes** : aucune personne identifiable, sauf accord explicite joint à
   la proposition.
3. **Droits** : la personne déclare l’avoir prise. En cas de doute, refuser.
4. **Licence** : la publication se fait sous CC0 1.0. La déclaration de la
   personne en tient lieu ; elle est conservée dans la proposition.
5. **Qualité** : nette, lisible sur un écran de téléphone, sans texte ni filigrane.
6. **Cohérence** : lumière naturelle, pas de retouche criarde, pas de cadrage
   publicitaire. L’herbier est un carnet naturaliste, pas un catalogue.

Une proposition refusée n’est pas une sanction : elle est simplement classée
sans suite, et la personne n’est jamais relancée.

## 4. Intégrer une photo validée

1. Extraire la data URL du fichier de proposition, l’enregistrer sous
   `public/photos/<slug-du-mystere>.webp`.
2. Vérifier le poids : viser moins de 120 Ko par photo, 1400 px de côté au plus.
3. Renseigner le champ `photo` du mystère dans `src/content/season-one.ts` :

```ts
photo: {
  src: './photos/pluie-sur-feuilles.webp',
  alt: 'Gouttes de pluie accrochées au bord d’une feuille verte',
  caption: 'Après l’averse, le jardin retient la lumière.',
  credits: {
    author: 'Prénom Nom',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    source: 'Contribution, relue par l’équipe',
    url: 'https://github.com/pierkiroule/MinutePapillon/issues/<numéro>',
  },
},
```

4. Ajouter la ligne correspondante dans `CREDITS.md`.
5. `npm run test` : la validation refuse une photo sans description
   alternative, sans crédits complets, ou dont le chemin n’est pas
   `./photos/<nom>.webp`.

## 5. Ce qui n’existe pas encore

- Aucune base de données, aucun compte modérateur, aucun formulaire serveur.
- Aucun affichage public d’une proposition avant relecture.
- Aucun compteur de « photos en attente » visible du joueur.

Ces briques viendront avec la base. Le format de proposition est déjà versionné
(`minute-papillon/photo-proposal`, version 1) pour que la reprise se fasse sans
casser les fichiers déjà préparés par les joueurs.

## 6. Licences et crédits

Les photos publiées seront créditées une à une dans `CREDITS.md`, avec auteur,
licence, source et lien. Une photo dont la licence est incertaine n’entre pas
dans la base, même si elle est belle.
