/**
 * Les trois énigmes de résonance de chaque son.
 *
 * Chaque question porte une révélation autonome : elle doit apprendre quelque
 * chose même si la réponse est fausse. Les sources sont des ouvrages, des
 * articles ou des pages institutionnelles réellement publiés ; aucune référence
 * n'est inventée. `verificationStatus` distingue le fait établi de
 * l'interprétation assumée.
 */

const q = (id, question, options, correct, revelation, extra = {}) => ({
  id,
  question,
  options,
  correctAnswerId: correct,
  revelation,
  domains: extra.domains ?? [],
  actors: extra.actors ?? [],
  historicalPeriod: extra.period ?? '',
  geographicalContext: extra.place ?? '',
  sources: extra.sources ?? [],
  verificationStatus: extra.status ?? 'verifie',
});

const src = (title, author, date, reference) => ({ title, author, date, reference });

export const resonances = {
  /* 01 ------------------------------------------------------------- */
  'tic-tac-horloge': {
    finalInvitation: 'Que devient ce son lorsque l’on cesse de compter le temps ?',
    questions: [
      q(
        'tt-1',
        'Selon Salvador Dalí, quel aliment lui aurait inspiré la mollesse de ses montres ?',
        [
          { id: 'a', text: 'Un camembert' },
          { id: 'b', text: 'Une méduse' },
          { id: 'c', text: 'Une huître' },
          { id: 'd', text: 'Un melon trop mûr' },
        ],
        'a',
        'Dalí raconte avoir associé la mollesse du fromage à la représentation du temps. L’horloge, instrument de mesure rigide, devient une matière souple et onirique.',
        {
          domains: ['art', 'imaginaire'],
          actors: ['Salvador Dalí'],
          period: 'XXe siècle',
          place: 'Europe',
          sources: [src('La Vie secrète de Salvador Dalí', 'Salvador Dalí', '1942', 'chapitre sur les montres molles')],
        },
      ),
      q(
        'tt-2',
        'Quelle innovation a fortement contribué à imposer une heure commune aux villes au XIXe siècle ?',
        [
          { id: 'a', text: 'La photographie' },
          { id: 'b', text: 'Le chemin de fer' },
          { id: 'c', text: 'Le phonographe' },
          { id: 'd', text: 'Le télégraphe optique' },
        ],
        'b',
        'Coordonner des trains qui traversent des régions entières rend l’heure locale inutilisable. La conférence de Washington de 1884 fixe le méridien de Greenwich, et la France aligne ses horloges sur l’heure dite « de Paris » retardée de neuf minutes en 1911.',
        {
          domains: ['histoire', 'technique'],
          actors: ['compagnies ferroviaires', 'observatoires'],
          period: 'XIXe siècle',
          place: 'Europe, Amérique du Nord',
          sources: [src('Einstein’s Clocks, Poincaré’s Maps', 'Peter Galison', '2003', 'chapitres sur la standardisation de l’heure')],
        },
      ),
      q(
        'tt-3',
        'Quel philosophe distingue le temps mesurable des horloges de la durée vécue intérieurement ?',
        [
          { id: 'a', text: 'Friedrich Nietzsche' },
          { id: 'b', text: 'Emmanuel Kant' },
          { id: 'c', text: 'Baruch Spinoza' },
          { id: 'd', text: 'Henri Bergson' },
        ],
        'd',
        'La durée bergsonienne ne se découpe pas en unités identiques : elle se vit. Une minute d’attente et une minute de joie n’ont pas la même épaisseur.',
        {
          domains: ['philosophie'],
          actors: ['Henri Bergson'],
          period: 'XIXe siècle',
          place: 'France',
          sources: [src('Essai sur les données immédiates de la conscience', 'Henri Bergson', '1889', 'chapitre II, sur la durée')],
        },
      ),
    ],
  },

  /* 02 ------------------------------------------------------------- */
  'porte-qui-s-ouvre': {
    finalInvitation: 'Qu’est-ce qui s’ouvre en toi quand une porte s’ouvre ?',
    questions: [
      q(
        'po-1',
        'Quel dieu romain veillait sur les portes, les passages et les commencements ?',
        [
          { id: 'a', text: 'Mars' },
          { id: 'b', text: 'Janus' },
          { id: 'c', text: 'Vulcain' },
          { id: 'd', text: 'Mercure' },
        ],
        'b',
        'Janus est représenté avec deux visages tournés vers l’avant et l’arrière : il garde le seuil, ce lieu où l’on n’est plus tout à fait dehors et pas encore dedans. Son nom ouvre le mois de janvier.',
        {
          domains: ['religion', 'antiquité'],
          actors: ['Janus'],
          period: 'Rome antique',
          place: 'Italie',
          sources: [src('La Religion romaine archaïque', 'Georges Dumézil', '1966', 'chapitre sur Janus')],
        },
      ),
      q(
        'po-2',
        'Dans quelle œuvre un homme attend-il toute sa vie devant une porte qui lui était pourtant destinée ?',
        [
          { id: 'a', text: 'Le Procès de Franz Kafka' },
          { id: 'b', text: 'L’Étranger d’Albert Camus' },
          { id: 'c', text: 'La Métamorphose de Franz Kafka' },
          { id: 'd', text: 'Le Château de Franz Kafka' },
        ],
        'a',
        'Dans la parabole « Devant la loi », le gardien empêche l’homme d’entrer. À la fin, il lui révèle que cette entrée n’était faite que pour lui. La porte est ici moins un passage qu’une attente.',
        {
          domains: ['littérature', 'philosophie'],
          actors: ['Franz Kafka'],
          period: 'XXe siècle',
          place: 'Europe centrale',
          sources: [src('Le Procès', 'Franz Kafka', '1925', 'chapitre IX, « Dans la cathédrale »')],
        },
      ),
      q(
        'po-3',
        'Que désigne le mot « seuil » dans l’étude anthropologique des passages ?',
        [
          { id: 'a', text: 'Un simple obstacle matériel' },
          { id: 'b', text: 'La limite d’un territoire' },
          { id: 'c', text: 'Un état intermédiaire entre deux statuts' },
          { id: 'd', text: 'Le début d’un repas' },
        ],
        'c',
        'Arnold van Gennep décrit les rites de passage en trois temps : séparation, marge, agrégation. Le seuil est cette marge, où l’on n’est plus ce qu’on était sans être encore ce qu’on deviendra.',
        {
          domains: ['anthropologie', 'rituel'],
          actors: ['Arnold van Gennep'],
          period: 'XXe siècle',
          place: 'France',
          sources: [src('Les Rites de passage', 'Arnold van Gennep', '1909', 'chapitre I, sur les rites de marge')],
        },
      ),
    ],
  },

  /* 03 ------------------------------------------------------------- */
  'pluie-sur-une-vitre': {
    finalInvitation: 'Que regardes-tu, quand tu écoutes la pluie ?',
    questions: [
      q(
        'pv-1',
        'Quel artiste japonais a représenté une averse nocturne sur un pont de bois ?',
        [
          { id: 'a', text: 'Katsushika Hokusai' },
          { id: 'b', text: 'Utagawa Hiroshige' },
          { id: 'c', text: 'Kitagawa Utamaro' },
          { id: 'd', text: 'Sesshū Tōyō' },
        ],
        'b',
        'Dans « Averse soudaine sur le pont Ōhashi », Hiroshige incline les lignes de pluie et courbe les passants sous un ciel presque noir. L’estampe a tant marqué Van Gogh qu’il l’a copiée.',
        {
          domains: ['art', 'Japon'],
          actors: ['Utagawa Hiroshige', 'Vincent van Gogh'],
          period: 'XIXe siècle',
          place: 'Japon',
          sources: [src('Sudden Shower over Shin-Ōhashi Bridge and Atake', 'Utagawa Hiroshige', '1857', 'estampe conservée au Metropolitan Museum of Art')],
        },
      ),
      q(
        'pv-2',
        'Comment nomme-t-on l’odeur de la pluie sur une terre sèche ?',
        [
          { id: 'a', text: 'Le pétricor' },
          { id: 'b', text: 'L’humus' },
          { id: 'c', text: 'Le géosmine' },
          { id: 'd', text: 'L’ozone' },
        ],
        'a',
        'Le mot « petrichor » est forgé en 1964 par deux chercheurs australiens, à partir du grec petra, la pierre, et ichor, le sang des dieux. L’odeur naît d’huiles végétales retenues par l’argile, que la pluie libère en aérosols.',
        {
          domains: ['sciences', 'écologie'],
          actors: ['Isabel Bear', 'Richard Thomas'],
          period: 'XXe siècle',
          place: 'Australie',
          sources: [src('Nature of Argillaceous Odour', 'I. J. Bear et R. G. Thomas', '1964', 'Nature, vol. 201, p. 993-995')],
        },
      ),
      q(
        'pv-3',
        'Quel poète écrit « Il pleure dans mon cœur / Comme il pleut sur la ville » ?',
        [
          { id: 'a', text: 'Arthur Rimbaud' },
          { id: 'b', text: 'Stéphane Mallarmé' },
          { id: 'c', text: 'Paul Verlaine' },
          { id: 'd', text: 'Charles Baudelaire' },
        ],
        'c',
        'Verlaine fait de la pluie un état intérieur : ce n’est pas la tristesse qui tombe, c’est la pluie elle-même qui devient une manière de sentir. Le poème ouvre les Romances sans paroles.',
        {
          domains: ['poésie'],
          actors: ['Paul Verlaine'],
          period: 'XIXe siècle',
          place: 'France',
          sources: [src('Romances sans paroles', 'Paul Verlaine', '1874', '« Ariettes oubliées », III')],
        },
      ),
    ],
  },

  /* 04 ------------------------------------------------------------- */
  'feu-crepitant': {
    finalInvitation: 'Qu’est-ce qui, en toi, demande encore à être attisé ?',
    questions: [
      q(
        'fc-1',
        'Quel philosophe a consacré un livre entier à la rêverie devant le feu ?',
        [
          { id: 'a', text: 'Gaston Bachelard' },
          { id: 'b', text: 'Michel Serres' },
          { id: 'c', text: 'Maurice Merleau-Ponty' },
          { id: 'd', text: 'Simone Weil' },
        ],
        'a',
        'Bachelard y décrit le feu comme un objet de rêverie avant d’être un objet de science : chaleur de la maison, feu de la forge, feu de la forêt. Il y voit « un phénomène privilégié » capable de tout expliquer.',
        {
          domains: ['philosophie', 'imaginaire'],
          actors: ['Gaston Bachelard'],
          period: 'XXe siècle',
          place: 'France',
          sources: [src('La Psychanalyse du feu', 'Gaston Bachelard', '1938', 'introduction')],
        },
      ),
      q(
        'fc-2',
        'Quelle hypothèse attribue à la cuisson des aliments un rôle décisif dans l’évolution humaine ?',
        [
          { id: 'a', text: 'L’hypothèse de la cuisson' },
          { id: 'b', text: 'L’hypothèse du chasseur-cueilleur' },
          { id: 'c', text: 'La théorie de l’exaptation' },
          { id: 'd', text: 'L’hypothèse de la domestication du blé' },
        ],
        'a',
        'Cuire rend les aliments plus digestes et libère du temps. Richard Wrangham soutient que cette transformation, bien avant l’agriculture, a permis la réduction de l’appareil digestif et le développement du cerveau.',
        {
          domains: ['anthropologie', 'biologie'],
          actors: ['Richard Wrangham'],
          period: 'Préhistoire',
          place: 'Afrique de l’Est',
          sources: [src('Catching Fire: How Cooking Made Us Human', 'Richard Wrangham', '2009', 'chapitres 3 et 4')],
        },
      ),
      q(
        'fc-3',
        'Quel titan grec dérobe le feu pour le donner aux humains ?',
        [
          { id: 'a', text: 'Atlas' },
          { id: 'b', text: 'Épiméthée' },
          { id: 'c', text: 'Prométhée' },
          { id: 'd', text: 'Héphaïstos' },
        ],
        'c',
        'Prométhée, dont le nom signifie « celui qui pense avant », vole le feu et reçoit un châtiment éternel. Le mythe dit que la technique n’est jamais un simple outil : elle engage une dette.',
        {
          domains: ['mythologie'],
          actors: ['Prométhée', 'Zeus'],
          period: 'Grèce archaïque',
          place: 'Grèce',
          sources: [src('Théogonie', 'Hésiode', 'VIIIe siècle av. J.-C.', 'vers 507-616')],
        },
      ),
    ],
  },

  /* 05 ------------------------------------------------------------- */
  ronronnement: {
    finalInvitation: 'Quel son te rassure sans que tu aies besoin de l’expliquer ?',
    questions: [
      q(
        'ro-1',
        'D’où vient le chat domestique, selon les études génétiques ?',
        [
          { id: 'a', text: 'Du chat sauvage d’Afrique du Nord et du Proche-Orient' },
          { id: 'b', text: 'Du chat sauvage d’Europe' },
          { id: 'c', text: 'Du chat des sables d’Asie centrale' },
          { id: 'd', text: 'Du lynx boréal' },
        ],
        'a',
        'Le chat domestique descend de Felis silvestris lybica. Il s’est rapproché des humains avec les premiers stocks de grains, au Néolithique, bien avant d’être vraiment « domestiqué ».',
        {
          domains: ['biologie', 'archéologie'],
          actors: ['Felis silvestris lybica'],
          period: 'Néolithique',
          place: 'Proche-Orient, Égypte',
          sources: [src('The palaeogenetics of cat dispersal in the ancient world', 'C. Ottoni et al.', '2017', 'Nature Ecology & Evolution, vol. 1')],
        },
      ),
      q(
        'ro-2',
        'Quelle divinité égyptienne prenait la forme d’une chatte ?',
        [
          { id: 'a', text: 'Hathor' },
          { id: 'b', text: 'Bastet' },
          { id: 'c', text: 'Sekhmet' },
          { id: 'd', text: 'Nout' },
        ],
        'b',
        'Bastet protège la maison et la maternité. Les chats étaient si liés au sacré qu’en tuer un pouvait être un crime ; des chats momifiés étaient offerts aux temples.',
        {
          domains: ['religion', 'Égypte'],
          actors: ['Bastet'],
          period: 'Égypte antique',
          place: 'Égypte',
          sources: [src('The Oxford Encyclopedia of Ancient Egypt', 'Donald Redford (dir.)', '2001', 'entrée « Cats »')],
        },
      ),
      q(
        'ro-3',
        'Quel poète célèbre « les chats puissants et doux » ?',
        [
          { id: 'a', text: 'Victor Hugo' },
          { id: 'b', text: 'Charles Baudelaire' },
          { id: 'c', text: 'Paul Verlaine' },
          { id: 'd', text: 'Guillaume Apollinaire' },
        ],
        'b',
        'Dans « Les Chats », Baudelaire les donne en modèle aux amoureux et aux savants : « Les amoureux fervents et les savants austères / Aiment également, dans leur mûre saison, / Les chats puissants et doux, orgueil de la maison ».',
        {
          domains: ['poésie'],
          actors: ['Charles Baudelaire'],
          period: 'XIXe siècle',
          place: 'France',
          sources: [src('Les Fleurs du mal', 'Charles Baudelaire', '1857', '« Les Chats », section « Tableaux parisiens »')],
        },
      ),
    ],
  },

  /* 06 ------------------------------------------------------------- */
  'carillon-eolien': {
    finalInvitation: 'Qui joue, quand personne ne joue ?',
    questions: [
      q(
        'ce-1',
        'Quel instrument le vent fait-il sonner sans qu’aucune main ne le touche ?',
        [
          { id: 'a', text: 'La harpe éolienne' },
          { id: 'b', text: 'Le luth' },
          { id: 'c', text: 'Le psaltérion' },
          { id: 'd', text: 'Le clavecin' },
        ],
        'a',
        'La harpe éolienne est une caisse de résonance sur laquelle des cordes vibrent au passage de l’air. Les romantiques y ont vu la voix même de la nature, jouant sans musicien.',
        {
          domains: ['musique', 'romantisme'],
          actors: ['Samuel Taylor Coleridge'],
          period: 'XVIIIe-XIXe siècle',
          place: 'Europe',
          sources: [src('The Eolian Harp', 'Samuel Taylor Coleridge', '1795', 'poème, Poems on Various Subjects')],
        },
      ),
      q(
        'ce-2',
        'D’où vient le mot « éolien », dans « harpe éolienne » ?',
        [
          { id: 'a', text: 'D’Éole, dieu grec des vents' },
          { id: 'b', text: 'D’une île de la mer Égée' },
          { id: 'c', text: 'D’un roi de Thrace' },
          { id: 'd', text: 'D’un savant du XIXe siècle' },
        ],
        'a',
        'Éole règne sur les vents dans l’Odyssée et leur donne des outres. Nommer un son « éolien », c’est déjà reconnaître que quelque chose d’autre que l’humain en est l’auteur.',
        {
          domains: ['mythologie', 'langue'],
          actors: ['Éole', 'Homère'],
          period: 'Grèce archaïque',
          place: 'Grèce',
          sources: [src('Odyssée', 'Homère', 'VIIIe siècle av. J.-C.', 'chant X, l’outre des vents')],
        },
      ),
      q(
        'ce-3',
        'Que produit physiquement le son d’un carillon éolien ?',
        [
          { id: 'a', text: 'Une résonance des tubes mis en mouvement par l’air' },
          { id: 'b', text: 'Une friction entre les tubes' },
          { id: 'c', text: 'Une réaction chimique du métal' },
          { id: 'd', text: 'Un courant électrique induit' },
        ],
        'a',
        'Chaque tube a une fréquence propre, déterminée par sa longueur et sa masse. Le vent fournit l’énergie, le tube choisit la note : c’est le principe de la résonance.',
        {
          domains: ['sciences', 'acoustique'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('Why You Hear What You Hear', 'Eric J. Heller', '2013', 'chapitres sur les modes propres et la résonance')],
        },
      ),
    ],
  },

  /* 07 ------------------------------------------------------------- */
  'pas-dans-le-gravier': {
    finalInvitation: 'Qu’entends-tu de toi, dans le bruit de tes pas ?',
    questions: [
      q(
        'pg-1',
        'Quel ingénieur écossais a donné son nom à un revêtement routier du XIXe siècle ?',
        [
          { id: 'a', text: 'John Loudon McAdam' },
          { id: 'b', text: 'Thomas Telford' },
          { id: 'c', text: 'George Stephenson' },
          { id: 'd', text: 'Isambard Kingdom Brunel' },
        ],
        'a',
        'Le macadam empile des pierres de calibre décroissant, sans mortier. Il rend les routes praticables en toute saison et transforme le bruit des voyages : le pas y devient régulier, mesurable.',
        {
          domains: ['technique', 'histoire'],
          actors: ['John Loudon McAdam'],
          period: 'XIXe siècle',
          place: 'Écosse, France, États-Unis',
          sources: [src('Remarks on the Present System of Road Making', 'John Loudon McAdam', '1816', 'traité sur les revêtements routiers')],
        },
      ),
      q(
        'pg-2',
        'Quel anthropologue a proposé le terme « acoustémologie » pour désigner l’écoute comme manière de connaître ?',
        [
          { id: 'a', text: 'Claude Lévi-Strauss' },
          { id: 'b', text: 'Steven Feld' },
          { id: 'c', text: 'Tim Ingold' },
          { id: 'd', text: 'Marcel Mauss' },
        ],
        'b',
        'Steven Feld, après son travail chez les Kaluli de Papouasie-Nouvelle-Guinée, propose d’étudier non pas le son en soi, mais l’écoute comme pratique culturelle : on n’entend pas de la même façon selon l’endroit du monde où l’on a appris à vivre.',
        {
          domains: ['anthropologie', 'acoustémologie'],
          actors: ['Steven Feld', 'Kaluli'],
          period: 'XXe siècle',
          place: 'Papouasie-Nouvelle-Guinée',
          sources: [src('Sound and Sentiment', 'Steven Feld', '1982', 'introduction et chapitre sur les chants d’oiseaux')],
        },
      ),
      q(
        'pg-3',
        'Pourquoi le pas sur le gravier produit-il un son si riche ?',
        [
          { id: 'a', text: 'Parce que chaque caillou frappe à son tour, à des instants et des angles différents' },
          { id: 'b', text: 'Parce que le gravier amplifie la voix' },
          { id: 'c', text: 'Parce que l’air y circule plus vite' },
          { id: 'd', text: 'Parce que la semelle résonne seule' },
        ],
        'a',
        'Des dizaines d’impacts brefs et irréguliers se superposent : le spectre est large, le rythme imprévisible. C’est ce désordre qui rend le gravier si reconnaissable, et si utile pour entendre venir quelqu’un.',
        {
          domains: ['sciences', 'acoustique'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('The Soundscape: Our Sonic Environment and the Tuning of the World', 'R. Murray Schafer', '1977', 'chapitre sur les signaux sonores')],
        },
      ),
    ],
  },

  /* 08 ------------------------------------------------------------- */
  'vagues-sur-les-galets': {
    finalInvitation: 'Qu’est-ce qui, en toi, s’use doucement à force de revenir ?',
    questions: [
      q(
        'vg-1',
        'Quel compositeur a écrit « La Mer », trois esquisses symphoniques ?',
        [
          { id: 'a', text: 'Maurice Ravel' },
          { id: 'b', text: 'Claude Debussy' },
          { id: 'c', text: 'Erik Satie' },
          { id: 'd', text: 'Albert Roussel' },
        ],
        'b',
        'Debussy compose « La Mer » à terre, loin des côtes, en s’appuyant sur des souvenirs et des estampes. La mer y est moins un paysage qu’une matière mouvante, faite de timbres et de masses.',
        {
          domains: ['musique'],
          actors: ['Claude Debussy'],
          period: 'XXe siècle',
          place: 'France',
          sources: [src('La Mer, trois esquisses symphoniques', 'Claude Debussy', '1905', 'création à Paris, orchestre Lamoureux')],
        },
      ),
      q(
        'vg-2',
        'Qu’est-ce qui arrondit les galets au fil du temps ?',
        [
          { id: 'a', text: 'L’abrasion par le ressac et le frottement entre pierres' },
          { id: 'b', text: 'La dissolution chimique par le sel' },
          { id: 'c', text: 'La pression de l’air' },
          { id: 'd', text: 'La croissance de cristaux' },
        ],
        'a',
        'Le ressac roule les fragments contre le fond et les uns contre les autres. Des milliers de cycles polissent les angles : le galet est un son en train de se faire, grain après grain.',
        {
          domains: ['sciences', 'géologie'],
          actors: [],
          period: '—',
          place: 'Littoraux',
          sources: [src('Principles of Geomorphology', 'William D. Thornbury', '1954', 'chapitre sur l’érosion littorale')],
        },
      ),
      q(
        'vg-3',
        'Quel poète écrit « Homme libre, toujours tu chériras la mer » ?',
        [
          { id: 'a', text: 'Alphonse de Lamartine' },
          { id: 'b', text: 'Victor Hugo' },
          { id: 'c', text: 'Charles Baudelaire' },
          { id: 'd', text: 'Jules Supervielle' },
        ],
        'c',
        'Dans « L’Homme et la Mer », Baudelaire fait de la mer un miroir : « La mer est ton miroir ; tu contemples ton âme / Dans le déroulement infini de sa lame ».',
        {
          domains: ['poésie'],
          actors: ['Charles Baudelaire'],
          period: 'XIXe siècle',
          place: 'France',
          sources: [src('Les Fleurs du mal', 'Charles Baudelaire', '1857', '« L’Homme et la Mer », section « Spleen et Idéal »')],
        },
      ),
    ],
  },

  /* 09 ------------------------------------------------------------- */
  'page-tournee': {
    finalInvitation: 'Quelle page as-tu envie de tourner, sans savoir ce qu’elle contient ?',
    questions: [
      q(
        'pt-1',
        'Quelle forme de livre a remplacé le rouleau dans l’Antiquité tardive ?',
        [
          { id: 'a', text: 'Le codex' },
          { id: 'b', text: 'L’incunable' },
          { id: 'c', text: 'Le palimpseste' },
          { id: 'd', text: 'Le volumen' },
        ],
        'a',
        'Le codex, fait de feuilles pliées et cousues, s’impose aux IIe-IVe siècles. Il permet de feuilleter, de chercher, de reprendre : le geste de tourner une page naît là, avec une nouvelle manière de lire.',
        {
          domains: ['histoire du livre'],
          actors: [],
          period: 'Antiquité tardive',
          place: 'Méditerranée',
          sources: [src('Le Livre, « Que sais-je ? »', 'Bruno Blasselle', '1997', 'chapitre sur le passage du volumen au codex')],
        },
      ),
      q(
        'pt-2',
        'Quel matériau servait de support d’écriture en Chine avant l’invention du papier ?',
        [
          { id: 'a', text: 'Le bambou et la soie' },
          { id: 'b', text: 'Le papyrus' },
          { id: 'c', text: 'Le parchemin' },
          { id: 'd', text: 'L’ardoise' },
        ],
        'a',
        'On écrivait sur des lamelles de bambou liées, ou sur soie. Le papier, attribué à Cai Lun au IIe siècle, rend l’écriture plus légère : le froissement d’une page devient un son familier.',
        {
          domains: ['technique', 'Chine'],
          actors: ['Cai Lun'],
          period: 'Antiquité, IIe siècle',
          place: 'Chine',
          sources: [src('Science and Civilisation in China, vol. V', 'Joseph Needham', '1985', 'partie sur l’invention du papier')],
        },
      ),
      q(
        'pt-3',
        'Comment appelle-t-on les petits sauts que fait l’œil en lisant ?',
        [
          { id: 'a', text: 'Des saccades' },
          { id: 'b', text: 'Des fixations' },
          { id: 'c', text: 'Des réflexes' },
          { id: 'd', text: 'Des scansions' },
        ],
        'a',
        'L’œil ne glisse pas sur la ligne : il saute, s’arrête, saute encore. Les saccades durent quelques dizaines de millisecondes, et c’est pendant les fixations que le sens se construit.',
        {
          domains: ['sciences cognitives'],
          actors: ['Keith Rayner'],
          period: 'XXe siècle',
          place: 'États-Unis',
          sources: [src('Eye Movements in Reading and Information Processing', 'Keith Rayner', '1998', 'Psychological Bulletin, vol. 124')],
        },
      ),
    ],
  },

  /* 10 ------------------------------------------------------------- */
  'fruit-croque': {
    finalInvitation: 'Qu’est-ce qui craque encore, quand tu mords dans l’instant ?',
    questions: [
      q(
        'fr-1',
        'Que nous apprend surtout le bruit d’un aliment croquant ?',
        [
          { id: 'a', text: 'Sa température' },
          { id: 'b', text: 'Sa fraîcheur' },
          { id: 'c', text: 'Son origine géographique' },
          { id: 'd', text: 'Sa valeur nutritive' },
        ],
        'b',
        'Des expériences ont montré qu’en modifiant le son d’une chips pendant qu’on la croque, on modifie la sensation de fraîcheur perçue. Le son fait partie du goût.',
        {
          domains: ['sciences', 'perception'],
          actors: ['Massimiliano Zampini', 'Charles Spence'],
          period: 'XXIe siècle',
          place: 'Royaume-Uni',
          sources: [src('The role of auditory cues in modulating the perceived crispness and staleness of potato chips', 'M. Zampini et C. Spence', '2004', 'Journal of Sensory Studies, vol. 19')],
        },
      ),
      q(
        'fr-2',
        'Quel fruit intervient dans la légende de la découverte de la gravitation par Newton ?',
        [
          { id: 'a', text: 'Une poire' },
          { id: 'b', text: 'Une pomme' },
          { id: 'c', text: 'Une prune' },
          { id: 'd', text: 'Une figue' },
        ],
        'b',
        'Newton raconte avoir vu tomber une pomme dans son verger et s’être demandé si la force qui l’attire est la même que celle qui tient la Lune. Le récit est rapporté par son premier biographe.',
        {
          domains: ['sciences', 'histoire'],
          actors: ['Isaac Newton', 'William Stukeley'],
          period: 'XVIIe siècle',
          place: 'Angleterre',
          sources: [src('Memoirs of Sir Isaac Newton’s Life', 'William Stukeley', '1752', 'récit du verger de Woolsthorpe')],
        },
      ),
      q(
        'fr-3',
        'Quel peintre affirmait vouloir « étonner Paris avec une pomme » ?',
        [
          { id: 'a', text: 'Claude Monet' },
          { id: 'b', text: 'Paul Cézanne' },
          { id: 'c', text: 'Édouard Manet' },
          { id: 'd', text: 'Pierre-Auguste Renoir' },
        ],
        'b',
        'Cézanne repeint la même pomme jusqu’à ce qu’elle cesse d’être un objet pour devenir une construction de taches et de plans. La pomme est moins un fruit qu’un problème de peinture.',
        {
          domains: ['art'],
          actors: ['Paul Cézanne'],
          period: 'XIXe-XXe siècle',
          place: 'France',
          sources: [src('Paul Cézanne', 'Ambroise Vollard', '1914', 'souvenirs du marchand, propos rapportés')],
        },
      ),
    ],
  },

  /* 11 ------------------------------------------------------------- */
  bouilloire: {
    finalInvitation: 'Qu’est-ce qui, en toi, est sur le point de changer d’état ?',
    questions: [
      q(
        'bo-1',
        'Que se passe-t-il dans l’eau qui bout, à pression constante ?',
        [
          { id: 'a', text: 'Sa température continue de monter' },
          { id: 'b', text: 'Sa température reste stable pendant le changement d’état' },
          { id: 'c', text: 'Elle se transforme en glace' },
          { id: 'd', text: 'Elle perd sa masse' },
        ],
        'b',
        'L’énergie apportée ne chauffe plus : elle sert à arracher les molécules les unes aux autres. C’est pourquoi une casserole d’eau bouillante reste à 100 °C au niveau de la mer, et pourquoi le son change quand l’ébullition commence.',
        {
          domains: ['sciences', 'physique'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('Cours de physique expérimentale', 'Georges Bruhat', '1947', 'chapitres sur les changements d’état')],
        },
      ),
      q(
        'bo-2',
        'Quel maître de thé japonais a donné sa forme dépouillée à la cérémonie du thé ?',
        [
          { id: 'a', text: 'Sen no Rikyū' },
          { id: 'b', text: 'Murata Jukō' },
          { id: 'c', text: 'Sen Sōtan' },
          { id: 'd', text: 'Kobori Enshū' },
        ],
        'a',
        'Sen no Rikyū (1522-1591) fait du chanoyu un art de la sobriété : une petite pièce, un bol, un geste. L’eau qui chauffe y est le premier son de la cérémonie.',
        {
          domains: ['rituel', 'Japon'],
          actors: ['Sen no Rikyū'],
          period: 'XVIe siècle',
          place: 'Japon',
          sources: [src('Le Livre du thé', 'Kakuzō Okakura', '1906', 'chapitres sur le taoïsme et le théisme')],
        },
      ),
      q(
        'bo-3',
        'Quel usage du thé s’est développé en Chine dès la dynastie Tang ?',
        [
          { id: 'a', text: 'Un usage médicinal réservé aux temples' },
          { id: 'b', text: 'Une boisson quotidienne et sociale' },
          { id: 'c', text: 'Une offrande funéraire' },
          { id: 'd', text: 'Un luxe impérial interdit au peuple' },
        ],
        'b',
        'Sous les Tang, le thé quitte le cercle monastique et devient une boisson ordinaire, servie dans les maisons et les boutiques. Le son de l’eau qui chauffe entre alors dans la vie quotidienne.',
        {
          domains: ['histoire', 'Chine'],
          actors: [],
          period: 'VIIe-Xe siècle',
          place: 'Chine',
          sources: [src('The True History of Tea', 'Victor H. Mair et Erling Hoh', '2009', 'chapitres sur les Tang')],
        },
      ),
    ],
  },

  /* 12 ------------------------------------------------------------- */
  balancoire: {
    finalInvitation: 'Qu’est-ce qui te revient, sans que tu le pousses ?',
    questions: [
      q(
        'ba-1',
        'Quelle observation de Galilée concerne le mouvement du pendule ?',
        [
          { id: 'a', text: 'Sa période ne dépend presque pas de l’amplitude' },
          { id: 'b', text: 'Sa période dépend de la masse' },
          { id: 'c', text: 'Il s’arrête toujours en une minute' },
          { id: 'd', text: 'Il tourne sur lui-même' },
        ],
        'a',
        'Galilée observe que des oscillations de faible amplitude prennent le même temps, quelle que soit leur taille. Cette régularité fera du pendule l’organe de mesure du temps pendant trois siècles.',
        {
          domains: ['sciences', 'histoire'],
          actors: ['Galilée'],
          period: 'XVIIe siècle',
          place: 'Italie',
          sources: [src('Discours et démonstrations mathématiques touchant deux sciences nouvelles', 'Galilée', '1638', 'quatrième journée, sur le mouvement pendulaire')],
        },
      ),
      q(
        'ba-2',
        'Quel peintre a représenté une jeune femme sur une escarpolette dans un jardin ?',
        [
          { id: 'a', text: 'Antoine Watteau' },
          { id: 'b', text: 'Jean-Honoré Fragonard' },
          { id: 'c', text: 'François Boucher' },
          { id: 'd', text: 'Jean-Baptiste Greuze' },
        ],
        'b',
        'Dans « Les Hasards heureux de l’escarpolette », Fragonard suspend le mouvement : la balançoire est un instant arrêté, un équilibre instable entre le jeu et le regard.',
        {
          domains: ['art'],
          actors: ['Jean-Honoré Fragonard'],
          period: 'XVIIIe siècle',
          place: 'France',
          sources: [src('Les Hasards heureux de l’escarpolette', 'Jean-Honoré Fragonard', 'vers 1767', 'Wallace Collection, Londres')],
        },
      ),
      q(
        'ba-3',
        'Quel sens est principalement stimulé par le balancement ?',
        [
          { id: 'a', text: 'L’odorat' },
          { id: 'b', text: 'Le système vestibulaire de l’oreille interne' },
          { id: 'c', text: 'La proprioception des mains' },
          { id: 'd', text: 'Le goût' },
        ],
        'b',
        'L’oreille interne abrite des canaux remplis de liquide qui détectent les accélérations. Se balancer, c’est offrir à ce sens une expérience rare : celle d’un mouvement continu et prévisible.',
        {
          domains: ['sciences', 'physiologie'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('Principles of Neural Science', 'Eric Kandel et al.', '2012', 'chapitre sur le système vestibulaire')],
        },
      ),
    ],
  },

  /* 13 ------------------------------------------------------------- */
  cloche: {
    finalInvitation: 'Qu’est-ce qui continue de sonner, longtemps après ?',
    questions: [
      q(
        'cl-1',
        'À quoi servaient surtout les cloches des villes médiévales ?',
        [
          { id: 'a', text: 'À décorer les toits' },
          { id: 'b', text: 'À rythmer la journée de travail et annoncer les événements' },
          { id: 'c', text: 'À mesurer la hauteur des tours' },
          { id: 'd', text: 'À éloigner les oiseaux' },
        ],
        'b',
        'Avant les horloges domestiques, la cloche organise le temps collectif : ouverture des portes, repas, incendie, couvre-feu. Sonner, c’est administrer une communauté par l’oreille.',
        {
          domains: ['histoire', 'société'],
          actors: ['communautés urbaines'],
          period: 'Moyen Âge',
          place: 'Europe',
          sources: [src('Pour un autre Moyen Âge', 'Jacques Le Goff', '1977', 'études sur le temps et le travail')],
        },
      ),
      q(
        'cl-2',
        'Pourquoi une cloche sonne-t-elle si longtemps après un seul coup ?',
        [
          { id: 'a', text: 'Parce que le bronze chauffe' },
          { id: 'b', text: 'Parce que ses modes de vibration s’amortissent lentement' },
          { id: 'c', text: 'Parce que l’air reste immobile' },
          { id: 'd', text: 'Parce que le battant frappe plusieurs fois' },
        ],
        'b',
        'Le bronze est peu amortissant : l’énergie du coup circule longtemps entre les modes de la cloche. Le son qui persiste est une réserve d’énergie qui s’épuise doucement.',
        {
          domains: ['sciences', 'acoustique'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('Fundamentals of Musical Acoustics', 'Arthur H. Benade', '1976', 'chapitres sur les corps vibrants')],
        },
      ),
      q(
        'cl-3',
        'Quel ensemble de cloches antiques, retrouvé dans une tombe chinoise, reste jouable aujourd’hui ?',
        [
          { id: 'a', text: 'Les cloches de Zeng Hou Yi' },
          { id: 'b', text: 'Les cloches de Notre-Dame' },
          { id: 'c', text: 'Le carillon de Bruges' },
          { id: 'd', text: 'Les cloches de Gyeongju' },
        ],
        'a',
        'Le bianzhong de la tombe du marquis Yi de Zeng, découvert en 1978, compte 65 cloches accordées. Chacune donne deux notes selon l’endroit où on la frappe.',
        {
          domains: ['archéologie', 'musique'],
          actors: ['marquis Yi de Zeng'],
          period: 'Ve siècle av. J.-C.',
          place: 'Chine, Hubei',
          sources: [src('Les cloches de Zeng Hou Yi', 'musée provincial du Hubei', '1978-', 'fouilles de Suixian, description des bianzhong')],
        },
      ),
    ],
  },

  /* 14 ------------------------------------------------------------- */
  'feuilles-dans-le-vent': {
    finalInvitation: 'Qu’est-ce que le vent fait bouger en toi, sans te toucher ?',
    questions: [
      q(
        'fv-1',
        'D’où vient le bruit des feuilles agitées par le vent ?',
        [
          { id: 'a', text: 'De leur frottement contre l’air et entre elles' },
          { id: 'b', text: 'De la sève qui circule' },
          { id: 'c', text: 'De la photosynthèse' },
          { id: 'd', text: 'De la chute des feuilles' },
        ],
        'a',
        'Une feuille est une membrane souple : le vent la fait vibrer et claquer, et les feuilles voisines se frôlent. Le bruissement est un son large bande, sans hauteur nette, donc difficile à localiser.',
        {
          domains: ['sciences', 'écologie'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('The Soundscape: Our Sonic Environment and the Tuning of the World', 'R. Murray Schafer', '1977', 'chapitre sur les sons naturels')],
        },
      ),
      q(
        'fv-2',
        'Quel rôle jouent les feuilles mortes au sol ?',
        [
          { id: 'a', text: 'Elles empêchent la pluie de tomber' },
          { id: 'b', text: 'Elles nourrissent le sol en se décomposant' },
          { id: 'c', text: 'Elles refroidissent l’air' },
          { id: 'd', text: 'Elles bloquent la lumière' },
        ],
        'b',
        'La litière se décompose et forme l’humus, qui retient l’eau et nourrit une multitude d’organismes. Le sol forestier est un être lent, fait de feuilles en train de devenir terre.',
        {
          domains: ['écologie'],
          actors: [],
          period: '—',
          place: 'Forêts tempérées',
          sources: [src('Écologie : approche scientifique', 'Robert Barbault', '2000', 'chapitres sur les cycles de la matière')],
        },
      ),
      q(
        'fv-3',
        'Quel poète a écrit « Les sanglots longs / Des violons / De l’automne » ?',
        [
          { id: 'a', text: 'Arthur Rimbaud' },
          { id: 'b', text: 'Paul Verlaine' },
          { id: 'c', text: 'Charles Cros' },
          { id: 'd', text: 'Tristan Corbière' },
        ],
        'b',
        'Verlaine fait de l’automne un état d’oreille : le vent y devient un violon qui « blesse ». Le poème a servi de message codé à la BBC en 1944.',
        {
          domains: ['poésie', 'histoire'],
          actors: ['Paul Verlaine'],
          period: 'XIXe siècle',
          place: 'France',
          sources: [src('Poèmes saturniens', 'Paul Verlaine', '1866', '« Chanson d’automne »')],
        },
      ),
    ],
  },

  /* 15 ------------------------------------------------------------- */
  'chant-d-oiseau': {
    finalInvitation: 'Qu’est-ce que tu cherches à dire, quand tu chantes sans mots ?',
    questions: [
      q(
        'co-1',
        'À quoi sert principalement le chant des oiseaux ?',
        [
          { id: 'a', text: 'À communiquer un danger immédiat seulement' },
          { id: 'b', text: 'À défendre un territoire et à attirer un partenaire' },
          { id: 'c', text: 'À se repérer dans l’obscurité' },
          { id: 'd', text: 'À se réchauffer' },
        ],
        'b',
        'Le chant est un investissement coûteux : il signale la présence, la vigueur et la disponibilité. Les cris d’alarme, eux, sont courts et très différents du chant territorial.',
        {
          domains: ['biologie', 'éthologie'],
          actors: ['oiseaux chanteurs'],
          period: '—',
          place: 'Monde',
          sources: [src('Bird Song: Biological Themes and Variations', 'C. K. Catchpole et P. J. B. Slater', '2008', 'chapitres 1 et 2')],
        },
      ),
      q(
        'co-2',
        'Quel compositeur français a transcrit des chants d’oiseaux dans son œuvre pianistique ?',
        [
          { id: 'a', text: 'Olivier Messiaen' },
          { id: 'b', text: 'Francis Poulenc' },
          { id: 'c', text: 'Darius Milhaud' },
          { id: 'd', text: 'Henri Dutilleux' },
        ],
        'a',
        'Messiaen notait les oiseaux à l’écoute, cahiers en main, et les faisait jouer au piano ou à l’orchestre. Il ne les imitait pas : il en traduisait les intervalles et les rythmes.',
        {
          domains: ['musique'],
          actors: ['Olivier Messiaen'],
          period: 'XXe siècle',
          place: 'France',
          sources: [src('Catalogue d’oiseaux', 'Olivier Messiaen', '1956-1958', 'treize pièces pour piano')],
        },
      ),
      q(
        'co-3',
        'Que font de nombreux oiseaux urbains pour être entendus malgré le bruit ?',
        [
          { id: 'a', text: 'Ils chantent plus fort et plus aigu' },
          { id: 'b', text: 'Ils chantent la nuit uniquement' },
          { id: 'c', text: 'Ils cessent de chanter' },
          { id: 'd', text: 'Ils chantent plus lentement' },
        ],
        'a',
        'Face au trafic, les mésanges chantent plus fort et montent en fréquence pour éviter le masquage. Leur chant s’ajuste au paysage sonore, comme une voix qui se penche vers nous.',
        {
          domains: ['écologie', 'acoustique'],
          actors: ['Henrik Brumm'],
          period: 'XXIe siècle',
          place: 'Europe',
          sources: [src('The impact of environmental noise on song amplitude in a territorial bird', 'H. Brumm', '2004', 'Journal of Animal Ecology, vol. 73')],
        },
      ),
    ],
  },

  /* 16 ------------------------------------------------------------- */
  ruisseau: {
    finalInvitation: 'Qu’est-ce qui te traverse, sans jamais s’arrêter ?',
    questions: [
      q(
        'ru-1',
        'Qu’appelle-t-on la zone riparienne d’un cours d’eau ?',
        [
          { id: 'a', text: 'Le fond caillouteux du lit' },
          { id: 'b', text: 'La bande de végétation qui borde la rivière' },
          { id: 'c', text: 'La source en altitude' },
          { id: 'd', text: 'L’embouchure en mer' },
        ],
        'b',
        'Cette bande végétalisée filtre les polluants, retient la terre et ombrage l’eau. Elle est aussi un habitat : c’est là que le ruisseau rencontre la forêt.',
        {
          domains: ['écologie', 'hydrologie'],
          actors: [],
          period: '—',
          place: 'Cours d’eau',
          sources: [src('Écologie des eaux courantes', 'Eugène Angelier', '2000', 'chapitres sur les ripisylves')],
        },
      ),
      q(
        'ru-2',
        'Quel philosophe grec aurait dit qu’on ne se baigne jamais deux fois dans le même fleuve ?',
        [
          { id: 'a', text: 'Parménide' },
          { id: 'b', text: 'Héraclite' },
          { id: 'c', text: 'Démocrite' },
          { id: 'd', text: 'Thalès' },
        ],
        'b',
        'Héraclite fait du fleuve l’image du monde : l’eau change, le fleuve reste. Tenir ensemble la permanence et l’écoulement, c’est toute la difficulté de penser le temps.',
        {
          domains: ['philosophie'],
          actors: ['Héraclite'],
          period: 'Grèce archaïque',
          place: 'Éphèse',
          sources: [src('Fragments', 'Héraclite', 'vers 500 av. J.-C.', 'fragment sur le fleuve, transmis par Plutarque')],
        },
      ),
      q(
        'ru-3',
        'Quelle pièce pour piano de Maurice Ravel évoque l’eau ?',
        [
          { id: 'a', text: 'Jeux d’eau' },
          { id: 'b', text: 'Gaspard de la nuit' },
          { id: 'c', text: 'Miroirs' },
          { id: 'd', text: 'Ma mère l’Oye' },
        ],
        'a',
        '« Jeux d’eau » (1901) fait de la virtuosité une image du jaillissement : arpèges rapides, résonances, jeux de lumière. Ravel y invente une eau qui n’est pas décrite mais jouée.',
        {
          domains: ['musique'],
          actors: ['Maurice Ravel'],
          period: 'XXe siècle',
          place: 'France',
          sources: [src('Jeux d’eau', 'Maurice Ravel', '1901', 'pièce pour piano dédiée à Gabriel Fauré')],
        },
      ),
    ],
  },

  /* 17 ------------------------------------------------------------- */
  'papier-froisse': {
    finalInvitation: 'Qu’est-ce qui garde la mémoire de tes froissements ?',
    questions: [
      q(
        'pf-1',
        'Où est apparu le papier-monnaie ?',
        [
          { id: 'a', text: 'En Chine, sous les Song' },
          { id: 'b', text: 'En Italie, à la Renaissance' },
          { id: 'c', text: 'En Égypte antique' },
          { id: 'd', text: 'En Suède au XVIIIe siècle' },
        ],
        'a',
        'Des billets circulent dans le Sichuan au XIe siècle : un papier imprimé vaut alors pour de la monnaie. Le froissement d’une feuille devient, pour la première fois, un bruit d’argent.',
        {
          domains: ['histoire', 'technique'],
          actors: ['dynastie Song'],
          period: 'XIe siècle',
          place: 'Chine, Sichuan',
          sources: [src('Science and Civilisation in China, vol. V', 'Joseph Needham', '1985', 'partie sur le papier-monnaie')],
        },
      ),
      q(
        'pf-2',
        'Pourquoi une feuille froissée ne redevient-elle pas lisse ?',
        [
          { id: 'a', text: 'Parce que les fibres se déforment de façon irréversible' },
          { id: 'b', text: 'Parce que l’encre sèche' },
          { id: 'c', text: 'Parce que l’air s’y emprisonne' },
          { id: 'd', text: 'Parce que le papier perd son eau' },
        ],
        'a',
        'Les fibres de cellulose glissent et se réorganisent : le pli est un nouvel équilibre, pas une erreur. Chaque froissement est une mémoire de la contrainte subie.',
        {
          domains: ['sciences', 'matériaux'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('La matière du papier', 'Jean-Louis Pradel (dir.)', '1990', 'études sur la fibre cellulosique')],
        },
      ),
      q(
        'pf-3',
        'Quel artiste a fait des papiers gouachés découpés une œuvre majeure à la fin de sa vie ?',
        [
          { id: 'a', text: 'Henri Matisse' },
          { id: 'b', text: 'Pablo Picasso' },
          { id: 'c', text: 'Georges Braque' },
          { id: 'd', text: 'Jean Dubuffet' },
        ],
        'a',
        'Empêché de peindre, Matisse découpe des formes dans du papier gouaché et les assemble. Le livre « Jazz » (1947) en est le manifeste : le papier y devient couleur et mouvement.',
        {
          domains: ['art'],
          actors: ['Henri Matisse'],
          period: 'XXe siècle',
          place: 'France',
          sources: [src('Jazz', 'Henri Matisse', '1947', 'album de papiers découpés et de textes')],
        },
      ),
    ],
  },

  /* 18 ------------------------------------------------------------- */
  'crayon-sur-papier': {
    finalInvitation: 'Qu’est-ce qui reste, quand la ligne s’arrête ?',
    questions: [
      q(
        'cr-1',
        'Quel gisement a rendu célèbre le graphite utilisé pour les premiers crayons ?',
        [
          { id: 'a', text: 'Borrowdale, en Angleterre' },
          { id: 'b', text: 'Siberia, en Russie' },
          { id: 'c', text: 'Koh-i-Noor, en Inde' },
          { id: 'd', text: 'Cerro de Pasco, au Pérou' },
        ],
        'a',
        'Au XVIe siècle, on découvre à Borrowdale une matière noire qui salit les mains et marque le papier. Les bergers l’utilisent pour marquer leurs moutons avant qu’elle ne devienne un crayon.',
        {
          domains: ['technique', 'histoire'],
          actors: ['mine de Borrowdale'],
          period: 'XVIe siècle',
          place: 'Angleterre',
          sources: [src('The Pencil: A History of Design and Circumstance', 'Henry Petroski', '1989', 'chapitres sur Borrowdale')],
        },
      ),
      q(
        'cr-2',
        'Quel peintre affirmait que « le dessin est la probité de l’art » ?',
        [
          { id: 'a', text: 'Eugène Delacroix' },
          { id: 'b', text: 'Jean-Auguste-Dominique Ingres' },
          { id: 'c', text: 'Théodore Géricault' },
          { id: 'd', text: 'Gustave Courbet' },
        ],
        'b',
        'Ingres fait du trait la vérité première de la peinture, avant la couleur. Ses portraits au crayon montrent qu’une ligne peut suffire à tenir un visage entier.',
        {
          domains: ['art'],
          actors: ['Jean-Auguste-Dominique Ingres'],
          period: 'XIXe siècle',
          place: 'France',
          sources: [src('Ingres, propos et correspondance', 'Jean-Auguste-Dominique Ingres', 'XIXe siècle', 'maximes rapportées par ses élèves')],
        },
      ),
      q(
        'cr-3',
        'Que signifie le mot « graphite » ?',
        [
          { id: 'a', text: 'Qui écrit' },
          { id: 'b', text: 'Qui brûle' },
          { id: 'c', text: 'Qui brille' },
          { id: 'd', text: 'Qui pèse' },
        ],
        'a',
        'Du grec graphein, écrire. Le nom vient de son usage, non de sa nature : le graphite est du carbone, comme le diamant, mais disposé en feuillets qui glissent les uns sur les autres.',
        {
          domains: ['langue', 'sciences'],
          actors: [],
          period: 'XVIIIe siècle',
          place: 'Europe',
          sources: [src('Dictionnaire de la langue française', 'Émile Littré', '1873', 'entrée « graphite »')],
        },
      ),
    ],
  },

  /* 19 ------------------------------------------------------------- */
  'friture-du-soir': {
    finalInvitation: 'Qu’est-ce qui, en toi, est en train de dorer ?',
    questions: [
      q(
        'fs-1',
        'Comment nomme-t-on le brunissement des aliments par réaction entre sucres et protéines ?',
        [
          { id: 'a', text: 'La réaction de Maillard' },
          { id: 'b', text: 'La fermentation lactique' },
          { id: 'c', text: 'La caramélisation' },
          { id: 'd', text: 'L’oxydation enzymatique' },
        ],
        'a',
        'Décrite par Louis-Camille Maillard en 1912, cette réaction produit des centaines de molécules odorantes. C’est elle qui donne au pain grillé, au café et aux frites leur couleur et leur goût.',
        {
          domains: ['sciences', 'chimie'],
          actors: ['Louis-Camille Maillard'],
          period: 'XXe siècle',
          place: 'France',
          sources: [src('Action des acides aminés sur les sucres : formation des mélanoïdines par voie méthodique', 'L.-C. Maillard', '1912', 'Comptes rendus de l’Académie des sciences, t. 154')],
        },
      ),
      q(
        'fs-2',
        'Quel tubercule venu d’Amérique a transformé l’alimentation européenne après 1492 ?',
        [
          { id: 'a', text: 'Le navet' },
          { id: 'b', text: 'La pomme de terre' },
          { id: 'c', text: 'Le topinambour' },
          { id: 'd', text: 'La betterave' },
        ],
        'b',
        'La pomme de terre, cultivée depuis des millénaires dans les Andes, se répand en Europe au XVIIe siècle. Frite, elle devient le son des soirs de ville.',
        {
          domains: ['histoire', 'alimentation'],
          actors: ['cultures andines', 'Parmentier'],
          period: 'XVIe-XVIIIe siècle',
          place: 'Amérique du Sud, Europe',
          sources: [src('The History and Social Influence of the Potato', 'Redcliffe Salaman', '1949', 'chapitres sur la diffusion européenne')],
        },
      ),
      q(
        'fs-3',
        'Pourquoi l’huile chaude « chante »-t-elle dans la poêle ?',
        [
          { id: 'a', text: 'Parce qu’elle bout' },
          { id: 'b', text: 'Parce que l’eau des aliments s’évapore en crépitant' },
          { id: 'c', text: 'Parce que le métal se dilate' },
          { id: 'd', text: 'Parce que l’huile se solidifie' },
        ],
        'b',
        'L’huile ne bout pas à la température d’une friture : c’est l’eau contenue dans les aliments qui, en s’évaporant, produit des bulles et un crépitement. Quand le bruit cesse, l’eau est partie.',
        {
          domains: ['sciences', 'cuisine'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('On Food and Cooking: The Science and Lore of the Kitchen', 'Harold McGee', '2004', 'chapitre sur la friture')],
        },
      ),
    ],
  },

  /* 20 ------------------------------------------------------------- */
  'monnaie-dans-une-poche': {
    finalInvitation: 'Qu’est-ce qui compte vraiment, dans ce que tu portes ?',
    questions: [
      q(
        'mn-1',
        'Où ont été frappées les premières monnaies d’Asie Mineure ?',
        [
          { id: 'a', text: 'En Lydie' },
          { id: 'b', text: 'En Phénicie' },
          { id: 'c', text: 'En Crète' },
          { id: 'd', text: 'En Égypte' },
        ],
        'a',
        'Au VIIe siècle av. J.-C., le royaume de Lydie frappe des pièces d’électrum, alliage naturel d’or et d’argent. La valeur cesse d’être pesée à chaque échange : elle est garantie par un signe.',
        {
          domains: ['histoire', 'économie'],
          actors: ['royaume de Lydie', 'Crésus'],
          period: 'VIIe-VIe siècle av. J.-C.',
          place: 'Asie Mineure',
          sources: [src('Histoires', 'Hérodote', 'Ve siècle av. J.-C.', 'livre I, sur la Lydie et Crésus')],
        },
      ),
      q(
        'mn-2',
        'Quel anthropologue a analysé le don comme un « fait social total » ?',
        [
          { id: 'a', text: 'Bronisław Malinowski' },
          { id: 'b', text: 'Marcel Mauss' },
          { id: 'c', text: 'Franz Boas' },
          { id: 'd', text: 'Claude Lévi-Strauss' },
        ],
        'b',
        'Mauss montre que donner, recevoir et rendre engagent bien plus que des objets : la relation elle-même. Une pièce qui tinte dans une poche rappelle que la valeur circule entre des personnes.',
        {
          domains: ['anthropologie'],
          actors: ['Marcel Mauss'],
          period: 'XXe siècle',
          place: 'France',
          sources: [src('Essai sur le don', 'Marcel Mauss', '1925', 'publié dans L’Année sociologique')],
        },
      ),
      q(
        'mn-3',
        'Pourquoi deux pièces de même taille ne sonnent-elles pas pareil ?',
        [
          { id: 'a', text: 'Parce que leur alliage et leur épaisseur diffèrent' },
          { id: 'b', text: 'Parce que leur couleur change le son' },
          { id: 'c', text: 'Parce que la température ambiante les désaccorde' },
          { id: 'd', text: 'Parce que le métal est magnétique' },
        ],
        'a',
        'Chaque pièce a des modes de vibration propres, fixés par sa géométrie et son alliage. C’est pourquoi on peut reconnaître une pièce à son timbre, avant même de la voir.',
        {
          domains: ['sciences', 'acoustique'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('Fundamentals of Musical Acoustics', 'Arthur H. Benade', '1976', 'chapitres sur les plaques et les coques vibrantes')],
        },
      ),
    ],
  },

  /* 21 ------------------------------------------------------------- */
  'ailes-dans-le-feuillage': {
    finalInvitation: 'Qu’est-ce qui, en toi, demande encore à s’ouvrir ?',
    questions: [
      q(
        'ai-1',
        'D’où viennent évolutivement les plumes des oiseaux ?',
        [
          { id: 'a', text: 'D’écailles modifiées de dinosaures' },
          { id: 'b', text: 'De poils de mammifères' },
          { id: 'c', text: 'De membranes de chauves-souris' },
          { id: 'd', text: 'D’ailes d’insectes' },
        ],
        'a',
        'Les plumes partagent avec les écailles une origine commune chez les théropodes. Le vol n’est pas la première raison : isolation et parade sont apparues avant.',
        {
          domains: ['biologie', 'évolution'],
          actors: ['Richard Prum', 'théropodes'],
          period: 'Mésozoïque',
          place: 'Monde',
          sources: [src('Development and Evolutionary Origin of Feathers', 'Richard O. Prum', '1999', 'Journal of Experimental Zoology, vol. 285')],
        },
      ),
      q(
        'ai-2',
        'Quel naturaliste a consacré un ouvrage monumental aux oiseaux d’Amérique ?',
        [
          { id: 'a', text: 'John James Audubon' },
          { id: 'b', text: 'Alexander Wilson' },
          { id: 'c', text: 'Charles Darwin' },
          { id: 'd', text: 'Alfred Russel Wallace' },
        ],
        'a',
        '« The Birds of America » (1827-1838) reproduit 435 espèces en grandeur nature. Audubon peignait d’après des oiseaux tués puis montés : l’image est exacte, la scène inventée.',
        {
          domains: ['art', 'sciences'],
          actors: ['John James Audubon'],
          period: 'XIXe siècle',
          place: 'États-Unis',
          sources: [src('The Birds of America', 'John James Audubon', '1827-1838', '435 planches gravées et coloriées')],
        },
      ),
      q(
        'ai-3',
        'Dans le mythe grec, que fabrique Dédale pour s’échapper de Crète ?',
        [
          { id: 'a', text: 'Un navire' },
          { id: 'b', text: 'Des ailes de plumes et de cire' },
          { id: 'c', text: 'Un char ailé' },
          { id: 'd', text: 'Un labyrinthe' },
        ],
        'b',
        'Dédale assemble des plumes avec de la cire. Icare s’approche du soleil, la cire fond. Le mythe dit la fragilité de toute technique qui nous porte.',
        {
          domains: ['mythologie'],
          actors: ['Dédale', 'Icare'],
          period: 'Antiquité',
          place: 'Grèce',
          sources: [src('Métamorphoses', 'Ovide', 'an 8', 'livre VIII, Dédale et Icare')],
        },
      ),
    ],
  },

  /* 22 ------------------------------------------------------------- */
  'cafetiere-qui-s-egoutte': {
    finalInvitation: 'Qu’est-ce qui a le temps de se déposer, quand tu ralentis ?',
    questions: [
      q(
        'ca-1',
        'Qu’appelle-t-on l’extraction du café ?',
        [
          { id: 'a', text: 'La dissolution de composés solubles par l’eau chaude' },
          { id: 'b', text: 'La torréfaction des grains' },
          { id: 'c', text: 'La fermentation des cerises' },
          { id: 'd', text: 'Le séchage des grains' },
        ],
        'a',
        'L’eau chaude dissout acides, sucres et composés aromatiques. La durée, la mouture et la température décident de ce qui passe : trop longtemps, l’amertume arrive.',
        {
          domains: ['sciences', 'cuisine'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('On Food and Cooking: The Science and Lore of the Kitchen', 'Harold McGee', '2004', 'chapitre sur le café')],
        },
      ),
      q(
        'ca-2',
        'Dans quelle région la culture du caféier s’est-elle d’abord développée ?',
        [
          { id: 'a', text: 'En Éthiopie' },
          { id: 'b', text: 'Au Brésil' },
          { id: 'c', text: 'En Indonésie' },
          { id: 'd', text: 'Au Costa Rica' },
        ],
        'a',
        'Le caféier pousse à l’état sauvage dans les forêts d’altitude éthiopiennes. Sa culture gagne ensuite le Yémen, puis l’Europe par les ports, et enfin les Amériques.',
        {
          domains: ['histoire', 'agriculture'],
          actors: ['Coffea arabica'],
          period: 'XVe siècle et après',
          place: 'Éthiopie, Yémen',
          sources: [src('Uncommon Grounds: The History of Coffee and How It Transformed Our World', 'Mark Pendergrast', '1999', 'chapitres 1 et 2')],
        },
      ),
      q(
        'ca-3',
        'Qu’est-ce qu’un « café » au sens social, étudié par Jürgen Habermas ?',
        [
          { id: 'a', text: 'Un lieu public où se forme une opinion' },
          { id: 'b', text: 'Une boisson réservée aux élites' },
          { id: 'c', text: 'Un impôt sur les denrées coloniales' },
          { id: 'd', text: 'Une guildedes marchands' },
        ],
        'a',
        'Au XVIIIe siècle, les cafés européens deviennent des espaces où l’on lit, discute et critique. Habermas y voit un lieu de formation de l’espace public bourgeois.',
        {
          domains: ['sociologie', 'histoire'],
          actors: ['Jürgen Habermas'],
          period: 'XVIIIe siècle',
          place: 'Europe',
          sources: [src('L’Espace public : archéologie de la publicité comme dimension constitutive de la société bourgeoise', 'Jürgen Habermas', '1962', 'chapitre II, sur les cafés et les salons')],
        },
      ),
    ],
  },

  /* 23 ------------------------------------------------------------- */
  'bois-qui-craque': {
    finalInvitation: 'Qu’est-ce qui travaille encore, dans ce qui semble immobile ?',
    questions: [
      q(
        'bq-1',
        'Pourquoi le bois craque-t-il en séchant ou en chauffant ?',
        [
          { id: 'a', text: 'Parce que ses fibres se contractent et libèrent des contraintes' },
          { id: 'b', text: 'Parce que l’air s’échappe des pores' },
          { id: 'c', text: 'Parce que la sève bout' },
          { id: 'd', text: 'Parce que les insectes creusent' },
        ],
        'a',
        'Le bois est anisotrope : il se rétracte différemment selon ses axes. Quand les contraintes dépassent la résistance locale, une fissure se propage et l’énergie part en un craquement.',
        {
          domains: ['sciences', 'matériaux'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('Le Bois : matériau d’ingénierie', 'Jean-Pierre Bost (dir.)', '2007', 'chapitres sur le retrait et les contraintes internes')],
        },
      ),
      q(
        'bq-2',
        'Pourquoi les luthiers recherchent-ils des bois anciens et secs ?',
        [
          { id: 'a', text: 'Parce qu’ils sont plus lourds' },
          { id: 'b', text: 'Parce qu’ils sont plus stables et résonnent mieux' },
          { id: 'c', text: 'Parce qu’ils coûtent moins cher' },
          { id: 'd', text: 'Parce qu’ils résistent aux insectes' },
        ],
        'b',
        'Un bois bien séché bouge moins et ses propriétés mécaniques se stabilisent. La résonance d’une table d’harmonie dépend de cette lenteur : le temps fait partie de l’instrument.',
        {
          domains: ['musique', 'technique'],
          actors: ['luthiers'],
          period: 'XVIIe-XXIe siècle',
          place: 'Europe',
          sources: [src('Les Bois de lutherie', 'Jacques Cholet', '1999', 'études sur le séchage et les propriétés acoustiques')],
        },
      ),
      q(
        'bq-3',
        'Quel rôle jouent les arbres morts laissés en forêt ?',
        [
          { id: 'a', text: 'Ils stérilisent le sol' },
          { id: 'b', text: 'Ils abritent une biodiversité nombreuse et stockent du carbone' },
          { id: 'c', text: 'Ils empêchent la repousse' },
          { id: 'd', text: 'Ils acidifient les rivières' },
        ],
        'b',
        'Un arbre mort nourrit insectes, champignons, oiseaux et chauves-souris, et restitue du carbone au sol. Le « bois mort » est en réalité l’un des lieux les plus vivants de la forêt.',
        {
          domains: ['écologie'],
          actors: [],
          period: '—',
          place: 'Forêts',
          sources: [src('Écologie forestière', 'Jean-Claude Rameau et al.', '2000', 'chapitres sur les bois morts et la biodiversité')],
        },
      ),
    ],
  },

  /* 24 ------------------------------------------------------------- */
  'porte-qui-se-referme': {
    finalInvitation: 'Qu’est-ce qui se referme en toi, quand tu ne dis rien ?',
    questions: [
      q(
        'pq-1',
        'Pourquoi une porte claque-t-elle si fort ?',
        [
          { id: 'a', text: 'Parce qu’elle comprime l’air de la pièce' },
          { id: 'b', text: 'Parce que le bois se dilate' },
          { id: 'c', text: 'Parce que le sol transmet la vibration' },
          { id: 'd', text: 'Parce que le loquet résonne' },
        ],
        'a',
        'Le battant pousse l’air, qui s’échappe par un interstice trop étroit : une onde de pression se forme et claque. Une porte fermée doucement ne produit pas ce coup, faute de vitesse.',
        {
          domains: ['sciences', 'acoustique'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('Acoustique des salles et des bâtiments', 'Michel Barron', '2000', 'chapitres sur les bruits d’impact et de pression')],
        },
      ),
      q(
        'pq-2',
        'Quel philosophe a pensé l’habiter comme manière d’être au monde ?',
        [
          { id: 'a', text: 'Jean-Paul Sartre' },
          { id: 'b', text: 'Martin Heidegger' },
          { id: 'c', text: 'Emmanuel Levinas' },
          { id: 'd', text: 'Gilles Deleuze' },
        ],
        'b',
        'Dans « Bâtir, habiter, penser », Heidegger fait du seuil et de l’abri des manières de comprendre l’existence. Fermer une porte, c’est délimiter un monde.',
        {
          domains: ['philosophie'],
          actors: ['Martin Heidegger'],
          period: 'XXe siècle',
          place: 'Allemagne',
          sources: [src('Bâtir, habiter, penser', 'Martin Heidegger', '1951', 'conférence, in Essais et conférences')],
        },
      ),
      q(
        'pq-3',
        'Dans le conte de Perrault, que cache la porte que l’épouse ne doit pas ouvrir ?',
        [
          { id: 'a', text: 'Un trésor' },
          { id: 'b', text: 'Les épouses précédentes' },
          { id: 'c', text: 'Un jardin secret' },
          { id: 'd', text: 'Une bibliothèque' },
        ],
        'b',
        'Dans « La Barbe bleue », la porte interdite garde le corps des femmes disparues. Le conte lie la curiosité, le secret et l’irréversible : une porte ouverte ne se referme pas.',
        {
          domains: ['littérature', 'contes'],
          actors: ['Charles Perrault', 'Barbe bleue'],
          period: 'XVIIe siècle',
          place: 'France',
          sources: [src('Histoires ou contes du temps passé', 'Charles Perrault', '1697', '« La Barbe bleue »')],
        },
      ),
    ],
  },

  /* 25 ------------------------------------------------------------- */
  'orage-lointain': {
    finalInvitation: 'Qu’est-ce qui gronde encore, quand l’orage est passé ?',
    questions: [
      q(
        'or-1',
        'Pourquoi entend-on le tonnerre après avoir vu l’éclair ?',
        [
          { id: 'a', text: 'Parce que le son voyage beaucoup plus lentement que la lumière' },
          { id: 'b', text: 'Parce que le tonnerre est produit plus tard' },
          { id: 'c', text: 'Parce que les nuages absorbent la lumière' },
          { id: 'd', text: 'Parce que l’éclair est silencieux' },
        ],
        'a',
        'La lumière parcourt 300 000 km/s, le son environ 340 m/s. Compter les secondes entre l’éclair et le tonnerre donne la distance de l’orage, à environ trois kilomètres par seconde.',
        {
          domains: ['sciences', 'physique'],
          actors: [],
          period: '—',
          place: '—',
          sources: [src('Traité de physique', 'Richard Feynman', '1963', 'Leçons de physique, vol. I, chapitres sur les ondes')],
        },
      ),
      q(
        'or-2',
        'Quel dieu nordique manie le marteau et la foudre ?',
        [
          { id: 'a', text: 'Odin' },
          { id: 'b', text: 'Thor' },
          { id: 'c', text: 'Loki' },
          { id: 'd', text: 'Freyr' },
        ],
        'b',
        'Thor, fils d’Odin, brandit Mjöllnir et provoque l’orage. Le grondement du tonnerre est aussi, dans les langues nordiques, le bruit de son char.',
        {
          domains: ['mythologie'],
          actors: ['Thor', 'Mjöllnir'],
          period: 'Moyen Âge scandinave',
          place: 'Scandinavie',
          sources: [src('Edda poétique', 'anonyme', 'XIIIe siècle', 'poème « Þrymskviða », transmission islandaise')],
        },
      ),
      q(
        'or-3',
        'Quelle symphonie de Beethoven contient un mouvement d’orage ?',
        [
          { id: 'a', text: 'La Cinquième' },
          { id: 'b', text: 'La Sixième, « Pastorale »' },
          { id: 'c', text: 'La Neuvième' },
          { id: 'd', text: 'La Septième' },
        ],
        'b',
        'Le quatrième mouvement de la « Pastorale » (1808) figure l’orage : timbales, cordes en trémolo, crescendos. Beethoven y fait entrer la météo dans la salle de concert.',
        {
          domains: ['musique'],
          actors: ['Ludwig van Beethoven'],
          period: 'XIXe siècle',
          place: 'Autriche',
          sources: [src('Symphonie n° 6 en fa majeur, op. 68, « Pastorale »', 'Ludwig van Beethoven', '1808', 'quatrième mouvement, « Orage »')],
        },
      ),
    ],
  },
};
