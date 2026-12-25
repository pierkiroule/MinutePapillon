# Minute papillon •° — repères pour travailler dans ce dépôt

Jeu quotidien d'écoute sensible : Vite + React + TypeScript, CSS natif, PWA,
hébergé sur GitHub Pages (`https://pierkiroule.github.io/MinutePapillon/`).

## Commandes

```bash
npm install
npm run dev      # http://localhost:5173/MinutePapillon/
npm test         # vitest, 100 tests
npm run build    # tsc -b + vite build + service worker versionné
npm run preview  # sert dist/ sur /MinutePapillon/
```

`FFMPEG` s'obtient par `python3 -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"`.
Chromium pour les vérifications visuelles : `/usr/bin/chromium` avec `playwright-core`.

## Règles du produit

- Aucun score, aucun chronomètre, aucune série, aucune pénalité, aucun échec.
- Aucun calendrier : `drawMystery` tire au hasard parmi les sons encore inconnus,
  autant de fois qu'on veut (`seasonStatus`, pas de statut « demain »).
- Le son est un seuil, pas une devinette : après la reconnaissance viennent les
  trois mondes documentés (`resonanceQuestions`).
- Aucune photographie, aucune reconnaissance d'image : les images sont des
  estampes SVG originales dans `public/illustrations/`.
- Aucun appel réseau dans le jeu ; la seule requête possible est la recherche
  Commons de l'atelier du studio, déclenchée à la main.

## Chaîne de contenu

`scripts/media-plan.json` (sons) + `scripts/resonance-content.mjs` (énigmes)
→ `node scripts/build-catalog.mjs` → `src/content/resonances.json`,
`CREDITS.md`, `docs/sonotheque.md`. Ne jamais éditer le JSON à la main.

Estampes : `node scripts/build-illustrations.mjs`.

## Pièges connus

- Le catalogue ne contient qu'une saison (`resonances.json`, 25 sons Wikimedia).
  Les anciens identifiants de la saison 1 n'existent plus : `?mystere=<id>`
  inconnu retombe sur le jeu.
- Les chemins d'images et d'audio passent par `src/lib/assets.ts` (base Vite).
- Le service worker est régénéré au build : ne pas éditer `public/sw.js`.
- `prefers-reduced-motion` doit rester respecté dans toute animation nouvelle.
