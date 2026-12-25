# La résonance : le second parcours

Le jeu quotidien demande de deviner. La résonance demande autre chose : écouter sans
chercher, puis recevoir une question ouverte.

## Les quatre temps

1. **Écouter** — le son complet, sans nom, sans image. Aucune bonne réponse n'est attendue.
2. **Voir** — la photographie du sujet, le nom de la source, les crédits. La réécoute est proposée,
   jamais imposée.
3. **Question** — une thématique existentielle et une question ouverte, sans réponse attendue.
   Rien n'est enregistré à cette étape, rien n'est envoyé.
4. **Garder** — un mot du catalogue, un mot libre, une pensée facultative (280 caractères).
   Le bouton « Passer, sans rien garder » est aussi visible que l'autre.

## Ce qui est stocké

Les mots et pensées vont dans `localStorage`, sous la clé `mp:resonance` (ou `mp:demo:resonance`
en démonstration). Aucune analyse, aucune transmission. La suppression passe par
« Retour d'expérience → Effacer mes données locales ».

## Ce qui n'est pas fait, volontairement

- Pas de score, pas de série, pas de comparaison entre joueurs.
- Pas de réponse juste : le mot choisi n'est jamais jugé.
- Pas de texte libre dans l'export du bilan : seuls les mots du catalogue pourraient y figurer,
  et le choix a été de n'exporter aucun contenu personnel.

## Le tirage du jour

Le mystère du jour n'est plus le suivant d'une liste : il est tiré au hasard parmi les
mystères validés et encore inconnus (`src/lib/draw.ts`). Conséquences :

- on ne peut pas rejouer deux fois le même son ;
- l'ordre ne dépend plus de la date, donc une absence ne fait rien perdre ;
- un mystère écarté dans le studio sort du tirage sans laisser de trou visible.
