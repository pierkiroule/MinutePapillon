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

## Les résonances du quotidien (25 couples son + photographie)

### 1. Le temps suspendu — Tic-tac d'une horloge

- Son : Tick2.ogg — Marble Toast — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Tick2.ogg)
- Photographie : Creator:Schöner — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Pendulum_clock_MET_36167.jpg)
- Vérifié le 2026-12-24. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 2. Le seuil — Une porte qui s'ouvre

- Son : Rusty metal door clasp 02.ogg — stephan — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Rusty_metal_door_clasp_02.ogg)
- Photographie : Jebulon — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Wooden_door_lion_heads_Vienna_variant.jpg)
- Vérifié le 2026-12-24. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 3. Le refuge — Pluie sur une vitre

- Son : Rain against the window.ogg — cori — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Rain_against_the_window.ogg)
- Photographie : Charos Pix — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Summer_rain_on_window_pane._-_Flickr_-_Charos_Pix.jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 4. L'élan — Un feu qui crépite

- Son : Fire Crackle.wav — Dma62 — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Fire_Crackle.wav)
- Photographie : James Stuart — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Design_for_a_Fireplace_with_Frontal_and_Profile_Views_MET_62.635.202.jpg)
- Vérifié le 2026-12-24. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 5. La douceur — Le ronronnement d'un chat

- Son : Schnurren einer Hauskatze (schnell).ogg — User:Mattes — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Schnurren_einer_Hauskatze_(schnell).ogg)
- Photographie : TheOmniCommie — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Orange_tabby_persian_cat_sleeping_on_a_couch.png)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 6. L'invisible — Un carillon éolien

- Son : Windglockenspiel.Koshi.ogg — Membeth . — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Windglockenspiel.Koshi.ogg)
- Photographie : Suresh Kumar sureshsnaps — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Wind_chimes_spell_%22I_love_you%E2%80%9D_(Unsplash).jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 7. Le chemin — Des pas dans le gravier

- Son : Assorted gravel rock and stones.ogg — stephan — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Assorted_gravel_rock_and_stones.ogg)
- Photographie : Amal Kumar ( https://polyhaven.com/all?a=Amal%20Kumar / https://web.archive.org/web/20230902205408/https://polyhaven.com/all?a=Amal%20Kumar ) via Poly Haven — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Gravel_road_-_Preview_(Amal_Kumar_via_Poly_Haven).webp)
- Vérifié le 2026-12-24. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 8. L'apaisement — Les vagues sur des galets

- Son : On a pebble beach.ogg — earthcalling — Public domain — [page source](https://commons.wikimedia.org/wiki/File:On_a_pebble_beach.ogg)
- Photographie : Creator:Henry Ravell — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Cypress,_Pebble_Beach,_California_MET_DP114608.jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 9. Le devenir — Une page tournée

- Son : Old book.ogg — cori — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Old_book.ogg)
- Photographie : Gilles Rousselet / After Grégoire Huret / Pierre Mariette I — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Grammar-_a_young_woman_standing_in_a_decorated_interior_holding_an_open_book_in_her_left_hand_and_pointing_to_the_alphabet_inscribed_on_its_pages_with_her_right_hand,_from_the_series_%27The_liberal_arts%27_(Les_arts_liberaux)_MET_DP829050.jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 10. Le croquant — Un fruit qu'on croque

- Son : Crunching munching grinding.ogg — stephan — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Crunching_munching_grinding.ogg)
- Photographie : Creator:Ludwig Pfleger — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Studies_of_the_trunk,_blossoms_and_fruit_of_a_wild_apple_tree_(Malus_sylvestris)_MET_DP222156.jpg)
- Vérifié le 2026-12-24. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 11. La transformation — Une bouilloire qui chauffe

- Son : Electric kettle and a gastherme.ogg — thore — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Electric_kettle_and_a_gastherme.ogg)
- Photographie : Daderot — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Steaming_Kettle_-_Boston,_MA.jpg)
- Vérifié le 2026-12-24. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 12. L'équilibre — Une balançoire

- Son : 209901 foongaz city-playground-boxhagenerplatz-berlin.wav — foongaz — CC0 — [page source](https://commons.wikimedia.org/wiki/File:209901_foongaz_city-playground-boxhagenerplatz-berlin.wav)
- Photographie : Eddau — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Swing,_The_Australian_Solder_Park_Beersheba_IMG_0742.JPG)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 13. La trace — Une cloche

- Son : Cloche de l'Eglise de Sainte-Marie-des-Batignolles.ogg — milo — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Cloche_de_l%27Eglise_de_Sainte-Marie-des-Batignolles.ogg)
- Photographie : TGC1611 — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Historic_church_bell_at_Gethsemane_Church_in_Pekin,_Illinois.jpg)
- Vérifié le 2026-12-24. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 14. La souplesse — Des feuilles dans le vent

- Son : Hollister Police Dispatcher Leaves Mic On While Talking About An Officer (May 2017).ogg — Hollister P.D. — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Hollister_Police_Dispatcher_Leaves_Mic_On_While_Talking_About_An_Officer_(May_2017).ogg)
- Photographie : N1k0mmons — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Bike_and_leaves_colors.jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 15. L'expression — Le chant d'un oiseau

- Son : XC707075 - European Herring Gull - Larus argentatus.mp3 — Sonothèque ADVL — CC0 — [page source](https://commons.wikimedia.org/wiki/File:XC707075_-_European_Herring_Gull_-_Larus_argentatus.mp3)
- Photographie : lumoplank — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Zealandia_Te_M%C4%81ra_a_T%C4%81ne_-_Zealandia9196.jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 16. La continuité — Un ruisseau

- Son : 433589 jackthemurray stream-river-water-up-close.wav — jackthemurray — CC0 — [page source](https://commons.wikimedia.org/wiki/File:433589_jackthemurray_stream-river-water-up-close.wav)
- Photographie : Tomwsulcer — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Forest_sunset_at_Loantaka_Reservation.jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 17. L'imperfection — Du papier froissé

- Son : Food wrapper crumpling.ogg — stilgar — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Food_wrapper_crumpling.ogg)
- Photographie : Uraniumneptuniumplutonium929394 — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Crumpled_tissue_paper.jpg)
- Vérifié le 2026-12-24. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 18. La création — Un crayon sur du papier

- Son : Pencil scratchings.ogg — gypsygirl — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Pencil_scratchings.ogg)
- Photographie : Nurulshakierah — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Pencil_at_Freedom250_event.jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 19. La friture du soir — Une friture dans la poêle

- Son : Frying fries going in and out of oil.ogg — ezwa — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Frying_fries_going_in_and_out_of_oil.ogg)
- Photographie : Jeni Kirby — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Worlds_Largest_Frying_Pan.jpg)
- Vérifié le 2026-12-24. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 20. La monnaie — De la monnaie dans une poche

- Son : Bag of coins.ogg — cori — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Bag_of_coins.ogg)
- Photographie : Auteur non renseigné sur Commons — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Coins_MET_sf25-10-20-365as2.jpg)
- Vérifié le 2026-12-24. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 21. La liberté — Des ailes dans le feuillage

- Son : Birds singing in garden.ogg — ezwa — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Birds_singing_in_garden.ogg)
- Photographie : Cristian Butacu — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Flock_of_birds_flying_in_the_sky.jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 22. La patience — Une cafetière qui s'égoutte

- Son : Drip coffee maker dripping.ogg — hugh — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Drip_coffee_maker_dripping.ogg)
- Photographie : M.IQFANI — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Water_drop_image.jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 23. La fragilité — Du bois qui craque

- Son : Assorted creaking noises of office chair.ogg — stephan — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Assorted_creaking_noises_of_office_chair.ogg)
- Photographie : Rico Cilliers (Processing) Charlotte Baglioni (Scanning) Dimitrios Savva Jenelle van Heerden (Scanning) Amal Kumar Rob Tuytel Dario Barresi (Processing) — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Old_wooden_floor_01_ao_8k_(PNG).png)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 24. La présence — Une porte qui se referme

- Son : Springlocked cellar door.ogg — stephan — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Springlocked_cellar_door.ogg)
- Photographie : Wielandb-paid — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Closed_set_of_double_doors_at_Chemnitz_Main_Station.jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.

### 25. Le renouvellement — Un orage lointain

- Son : Thunder and rain on a v.ogg — ezwa — Public domain — [page source](https://commons.wikimedia.org/wiki/File:Thunder_and_rain_on_a_v.ogg)
- Photographie : Mohammad Anees Qamar — CC0 — [page source](https://commons.wikimedia.org/wiki/File:Sunbeam_Breaking_Through_Storm_Clouds_Over_Cityscape.jpg)
- Vérifié le 2026-12-25. La photographie illustre le sujet, elle ne prouve pas la provenance du son.
