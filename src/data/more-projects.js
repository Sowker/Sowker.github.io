// Section « Autres projets » : filtres par thème + grille de cartes (code : src/effects/more-gallery.js).
//
// Ordre : les cartes apparaissent dans l'ordre de cette liste (de gauche à droite, ligne par ligne).
// Classées du plus utile au moins utile pour une alternance en systèmes embarqués : embarqué et
// robotique d'abord, puis algorithmique en C, data, logiciel, et les jeux / le web à la fin.
// Chaque carte montre : l'icône (image) avec les 3 premiers tags en légende, le titre, `kind`,
// la description, tous les tags et le lien `github` (« Dépôt privé » s'il n'y en a pas).
// theme : thème du projet (clé de `themes` ci-dessous) : écrit au-dessus du titre de la carte et
//   crée un bouton de filtre avec sa pastille de couleur (un par thème utilisé). Pour changer une couleur ou ajouter un thème : objet `themes`.
// cover : image du haut de la carte, dans public/media/covers/ : illustration .svg (animée, fond
//   transparent : le fond clair à points passe derrière) ou capture d'écran .webp (remplit tout le cadre).
//   Sans `cover`, c'est l'icône `image` qui s'affiche.
// image : icône du projet, './media/projects/mon-projet.svg' (dans public/media/projects/) :
//   fond transparent, trait encre, un détail orange qui porte le sens.
// kind : petit texte affiché sous le titre de la carte (et dans la modale) : ce que c'est + son architecture
//   technique en une ligne (ex. 'Jeu vidéo · boucle de jeu, interactions et gameplay').
// github : lien du dépôt (facultatif). Sans lien, le bouton n'apparaît pas dans la modale.

// Un thème = un nom (légende) + une couleur de fond douce. L'ordre ici = l'ordre de la légende.
export const themes = {
  embarque: { label: 'Systèmes embarqués', color: '#fbefc4' }, // jaune doux
  robotique: { label: 'Robotique', color: '#dcebd5' }, // sauge
  algo: { label: 'Algorithmique', color: '#d6e9e3' }, // vert d'eau
  ia: { label: 'IA & data', color: '#e8eecb' }, // citron vert pâle
  web: { label: 'Web & logiciel', color: '#f1efdc' }, // paille
  jeux: { label: 'Jeux', color: '#f6e4c6' }, // abricot doux
};

const projectImages = {
  bigWave: [
    './media/project-shots/big-wave-1.png',
    './media/project-shots/big-wave-2.png',
    './media/project-shots/big-wave-3.png',
  ],
  rfid: ['./media/project-shots/rfid.png'],
  robotSource: ['./media/project-shots/robot-source-demo.gif', './media/project-shots/robot-source.png'],
  superPingu: [
    './media/project-shots/super-pingu-1.png',
    './media/project-shots/super-pingu-2.png',
    './media/project-shots/super-pingu-3.png',
    './media/project-shots/super-pingu-4.png',
    './media/project-shots/super-pingu-5.png',
  ],
  trocCarrot: [
    './media/project-shots/troc-carrot-1.png',
    './media/project-shots/troc-carrot-2.png',
    './media/project-shots/troc-carrot-3.png',
  ],
  f1Classifier: [
    './media/project-shots/f1-class-balance.png',
    './media/project-shots/f1-feature-correlations.png',
    './media/project-shots/f1-model-comparison.png',
  ],
  fpgaReflexFr: ['./media/project-shots/logigame-state-machine-fr.svg'],
  fpgaReflexEn: ['./media/project-shots/logigame-state-machine-en.svg'],
};

const projects = [
  {
    title: 'Présence RFID',
    cover: './media/covers/rfid.svg',
    kind: 'Objet connecté · lecteur ESP32 → API Flask + SQL → bot Discord',
    theme: 'embarque',
    image: './media/projects/rfid-presence.svg',
    images: projectImages.rfid,
    tags: ['ESP32', 'C++', 'RFID', 'Python', 'Flask', 'SQL', 'Discord', 'Fusion 360'],
    description:
      'Système complet de contrôle de présence par badge : lecteur RFID embarqué sur ESP32 (C++) dans un boîtier imprimé en 3D modélisé sous Fusion 360, API back-end en Python Flask avec base SQL, et bot Discord pour administrer les utilisateurs et associer les cartes en temps réel.',
    github: null,
  },
  {
    title: 'Jeu de réflexes FPGA',
    cover: './media/covers/fpga.svg',
    kind: 'Circuit numérique · VHDL sur FPGA (cœur de µC, machine à états, LFSR)',
    theme: 'embarque',
    image: './media/projects/fpga-reflex.svg',
    images: projectImages.fpgaReflexFr,
    imageDescriptions: ['Schéma de la logique de LogiGame et de sa machine à états finie.'],
    video: './media/project-shots/logigame-demo.mp4',
    videoDescription: 'Démonstration vidéo de LogiGame sur FPGA.',
    tags: ['VHDL', 'FPGA', 'Vivado', 'Arty A7', 'Machine à états'],
    description:
      'Projet VHDL sur Digilent Arty A7-35T en deux parties : un cœur de microcontrôleur conçu de zéro (ALU, registres, routage, ROM d’instructions 10 bits), puis LogiGame, un jeu de réflexes piloté par une machine à états : couleur pseudo-aléatoire (LFSR), minuteur réglé par la difficulté, anti-rebond des boutons et score affiché sur les LED.',
    github: 'https://github.com/Sowker/VHDL2',
  },
  {
    title: 'Navigation autonome',
    cover: './media/covers/navigation.webp',
    kind: 'Simulation Python · tour du nuage → plus grand arc → pic de la source',
    theme: 'robotique',
    image: './media/projects/navigation-autonome.svg',
    images: projectImages.robotSource,
    tags: ['Python', 'NumPy', 'Matplotlib', 'Robotique', 'Navigation'],
    description:
      'Projet de robotique : un robot simulé, qui ne mesure la pollution qu’à l’endroit où il se trouve, doit trouver la source principale parmi jusqu’à 3 et tracer la forme du nuage. Il fait le tour du nuage, retient la source du plus grand arc, vérifie les coins de la carte puis remonte au pic : source trouvée à environ 5 cm près sur toutes les cartes aléatoires testées.',
    github: 'https://github.com/Sowker/RobotNavigationAutonome',
  },
  {
    title: 'Rover MARC',
    cover: './media/covers/rover-marc.svg',
    kind: 'Programme C · carte de coûts → arbre n-aire → chemin optimal',
    theme: 'robotique',
    image: './media/projects/rover-marc.svg',
    tags: ['C', 'Arbre n-aire', 'Piles & files', 'Pathfinding', 'CMake'],
    description:
      'Projet de structures de données en C, en équipe de 3 : un rover martien calcule le chemin le moins coûteux vers sa base en construisant un arbre n-aire des suites de déplacements possibles, puis en remontant depuis la feuille de coût minimal. Piles, files et arbres codés à la main, menu console (calcul du chemin, changement de carte, déplacement manuel) et build CMake.',
    github: 'https://github.com/msirier/MARC',
  },
  {
    title: 'Floyd–Warshall',
    cover: './media/covers/floyd-warshall.svg',
    kind: 'Programme C · graphe orienté pondéré → plus courts chemins',
    theme: 'algo',
    image: './media/projects/floyd-warshall.svg',
    tags: ['C', 'Graphes', 'Floyd–Warshall', 'Programmation dynamique'],
    description:
      'Projet de théorie des graphes en C : plus courts chemins entre tous les sommets d’un graphe orienté pondéré (valeurs négatives permises) avec Floyd–Warshall, détection des circuits absorbants et affichage du chemin entre deux sommets choisis, sans limite sur la taille du graphe.',
    github: 'https://github.com/Graim-lee/shortestPath',
  },
  {
    title: 'Automates finis',
    cover: './media/covers/automates.svg',
    kind: 'Moteur Python · fichier .txt → analyse → déterminisation → minimisation',
    theme: 'algo',
    image: './media/projects/automates-finis.svg',
    tags: ['Python', 'Automates finis', 'Langages formels'],
    description:
      'Moteur d’automates finis en Python : chargement depuis des fichiers texte, table de transitions alignée, détection des propriétés (déterministe, complet, standard), standardisation, déterminisation et complétion, minimisation par partitions, reconnaissance de mots et construction de l’automate du langage complémentaire.',
    github: 'https://github.com/msirier/Automata-Project',
  },
  {
    title: 'Problème de transport',
    cover: './media/covers/transport.svg',
    kind: 'Solveur C · fichier .txt → solution initiale → marche-pied',
    theme: 'algo',
    image: './media/projects/probleme-transport.svg',
    tags: ['C', 'Recherche opérationnelle', 'Balas-Hammer', 'Marche-pied'],
    description:
      'Solveur en C de problèmes de transport entre n fournisseurs et m clients : lecture des tableaux depuis des fichiers texte, solution initiale par le coin Nord-Ouest ou Balas-Hammer (Vogel), puis optimisation par la méthode du marche-pied avec calcul des potentiels, détection de cycles et test de connexité.',
    github: 'https://github.com/Antsurf/Transportation_problem_Operations_Research',
  },
  {
    title: 'F1 Finish Classifier',
    cover: './media/covers/f1.svg',
    kind: 'Machine learning · Pandas → SMOTE → KNN / régression logistique',
    theme: 'ia',
    image: './media/projects/f1-classifier.svg',
    images: projectImages.f1Classifier,
    imageDescriptions: [
      'Répartition des résultats entre les classes sans points et avec points.',
      'Matrice des corrélations entre les variables analysées.',
      'Comparaison finale des performances de la régression logistique et de KNN.',
    ],
    tags: ['Python', 'Pandas', 'Scikit-learn', 'KNN', 'Régression logistique', 'SMOTE', 'GridSearchCV'],
    description:
      'Projet de machine learning réalisé en échange à l’Asia Pacific University : prédire si un pilote finit dans le top 10 à partir des données Kaggle de 1996 à 2024 (qualifications, grille, écurie). Fusion et nettoyage sous Pandas, équilibrage SMOTE, réglage par GridSearchCV : la régression logistique retenue atteint 72 % d’exactitude, 0,71 de précision et 0,70 de F1.',
    github: 'https://github.com/Lipotani77/f1-finish-classifier',
  },
  {
    title: 'ArtConnect Pro',
    cover: './media/covers/artconnect.svg',
    kind: 'Application de bureau · JavaFX → services → DAO → MySQL',
    theme: 'web',
    image: './media/projects/artconnect-pro.svg',
    tags: ['Java', 'JavaFX', 'MySQL', 'JDBC', 'Maven'],
    description:
      'Application JavaFX réalisée en équipe de 4 pour gérer une communauté artistique locale : artistes, œuvres, expositions, galeries et ateliers. Conception de la base MySQL (clés primaires et étrangères), puis remplacement des services en mémoire par des DAO JDBC qui reconstruisent le graphe d’objets Java à partir des tables.',
    github: 'https://github.com/Antsurf/Database2_artpro_connect_project',
  },
  {
    title: 'Super Pingu',
    cover: './media/covers/super-pingu.webp',
    kind: 'Jeu de plateforme 2D · Pygame, moteur physique maison, 3 mondes',
    theme: 'jeux',
    image: './media/projects/projet-transverse-l1.svg',
    images: projectImages.superPingu,
    tags: ['Python', 'Pygame', 'Physique 2D', 'Pixel art'],
    description:
      'Jeu de plateforme en pixel art réalisé en équipe pour le projet transverse de L1 : un pingouin traverse trois mondes. Code Python / Pygame découpé en modules (physique et collisions, entrées, animations, shaders) avec des niveaux chargés depuis des fichiers de données et un pooler d’objets par scène.',
    github: 'https://github.com/Graim-lee/L1-projet-transverse',
  },
  {
    title: 'BigWave',
    cover: './media/covers/bigwave.webp',
    kind: 'Jeu vidéo 3D · Unity, survie par vagues en vue du dessus',
    theme: 'jeux',
    image: './media/projects/little-game.svg',
    images: projectImages.bigWave,
    tags: ['Unity', 'C#', 'Jeu 3D'],
    description:
      'Jeu de tir en 3D vu du dessus : le joueur affronte des vagues d’ennemis dans une arène, avec barre de vie, menu principal et pause. Mise en place de la boucle de jeu, des contrôles du joueur et des mécaniques de combat.',
    github: 'https://github.com/Graim-lee/little-game',
  },
  {
    title: 'Troc-Carrot',
    cover: './media/covers/troc-carrot.webp',
    kind: 'Site web · front HTML / CSS / JS → back PHP',
    theme: 'web',
    image: './media/projects/troc-carrot.svg',
    tags: ['HTML', 'CSS', 'JavaScript', 'PHP'],
    description:
      'Site collaboratif de troc et de prêt d’objets peu utilisés ou de produits locaux, pour encourager les échanges écoresponsables entre voisins : page d’accueil, inventaire des annonces, inscription et tableau de bord pour suivre ses échanges, en mise en page responsive.',
    github: 'https://github.com/msirier/Troc-Carrot',
    images: projectImages.trocCarrot,
  },
];

// Chaque projet reçoit la couleur de son thème
export const moreProjects = projects.map((p) => ({ ...p, color: themes[p.theme]?.color, themeLabel: themes[p.theme]?.label }));

const themesEn = {
  embarque: { label: 'Embedded systems', color: themes.embarque.color },
  robotique: { label: 'Robotics', color: themes.robotique.color },
  algo: { label: 'Algorithms', color: themes.algo.color },
  ia: { label: 'AI & data', color: themes.ia.color },
  web: { label: 'Web & software', color: themes.web.color },
  jeux: { label: 'Games', color: themes.jeux.color },
};

const projectsEn = [
  {
    title: 'RFID Attendance',
    cover: './media/covers/rfid.svg',
    kind: 'IoT system · ESP32 reader → Flask + SQL API → Discord bot',
    theme: 'embarque',
    image: './media/projects/rfid-presence.svg',
    images: projectImages.rfid,
    tags: ['ESP32', 'C++', 'RFID', 'Python', 'Flask', 'SQL', 'Discord', 'Fusion 360'],
    description:
      'End-to-end badge attendance system: embedded RFID reader on ESP32 (C++) in a custom 3D-printed enclosure modeled in Fusion 360, Python Flask back-end API with an SQL database, and a Discord bot to manage users and link cards in real time.',
    github: null,
  },
  {
    title: 'FPGA Reflex Game',
    cover: './media/covers/fpga.svg',
    kind: 'Digital circuit · VHDL on FPGA (µC core, state machine, LFSR)',
    theme: 'embarque',
    image: './media/projects/fpga-reflex.svg',
    images: projectImages.fpgaReflexEn,
    imageDescriptions: ['Diagram of LogiGame logic and its finite state machine.'],
    video: './media/project-shots/logigame-demo.mp4',
    videoDescription: 'Video demonstration of LogiGame running on FPGA.',
    tags: ['VHDL', 'FPGA', 'Vivado', 'Arty A7', 'State machine'],
    description:
      'Two-part VHDL project on a Digilent Arty A7-35T: a microcontroller core designed from scratch (ALU, registers, routing, 10-bit instruction ROM), then LogiGame, a reflex game driven by a state machine: pseudo-random color (LFSR), difficulty-based timer, button debouncing and score shown on the LEDs.',
    github: 'https://github.com/Sowker/VHDL2',
  },
  {
    title: 'Autonomous Navigation',
    cover: './media/covers/navigation.webp',
    kind: 'Python simulation · plume contour → largest arc → source peak',
    theme: 'robotique',
    image: './media/projects/navigation-autonome.svg',
    images: projectImages.robotSource,
    tags: ['Python', 'NumPy', 'Matplotlib', 'Robotics', 'Navigation'],
    description:
      'Robotics project: a simulated robot that can only measure pollution where it stands must find the main source among up to 3 and map the plume shape. It follows the plume contour, keeps the source with the largest arc, checks the map corners, then climbs to the peak: source found within about 5 cm on every random map tested.',
    github: 'https://github.com/Sowker/RobotNavigationAutonome',
  },
  {
    title: 'MARC Rover',
    cover: './media/covers/rover-marc.svg',
    kind: 'C program · cost map → n-ary tree → optimal path',
    theme: 'robotique',
    image: './media/projects/rover-marc.svg',
    tags: ['C', 'N-ary tree', 'Stacks & queues', 'Pathfinding', 'CMake'],
    description:
      'Data structures project in C, in a team of 3: a Mars rover computes the lowest-cost path back to its base by building an n-ary tree of possible move sequences, then tracing back from the minimum-cost leaf. Hand-written stacks, queues and trees, console menu (path computation, map switching, manual override) and CMake build.',
    github: 'https://github.com/msirier/MARC',
  },
  {
    title: 'Floyd–Warshall',
    cover: './media/covers/floyd-warshall.svg',
    kind: 'C program · weighted directed graph → all-pairs shortest paths',
    theme: 'algo',
    image: './media/projects/floyd-warshall.svg',
    tags: ['C', 'Graphs', 'Floyd–Warshall', 'Dynamic programming'],
    description:
      'Graph theory project in C: all-pairs shortest paths in a weighted directed graph (negative values allowed) with Floyd–Warshall, absorbing-circuit detection and path display between two chosen vertices, with no limit on graph size.',
    github: 'https://github.com/Graim-lee/shortestPath',
  },
  {
    title: 'Finite Automata',
    cover: './media/covers/automates.svg',
    kind: 'Python engine · .txt file → analysis → determinization → minimization',
    theme: 'algo',
    image: './media/projects/automates-finis.svg',
    tags: ['Python', 'Finite automata', 'Formal languages'],
    description:
      'Finite automata engine in Python: loading from text files, aligned transition tables, property detection (deterministic, complete, standard), standardization, determinization and completion, partition-based minimization, word recognition and construction of the complement-language automaton.',
    github: 'https://github.com/msirier/Automata-Project',
  },
  {
    title: 'Transportation Problem',
    cover: './media/covers/transport.svg',
    kind: 'C solver · .txt file → initial solution → stepping-stone',
    theme: 'algo',
    image: './media/projects/probleme-transport.svg',
    tags: ['C', 'Operations research', 'Vogel (Balas-Hammer)', 'Stepping-stone'],
    description:
      'C solver for transportation problems between n suppliers and m customers: reads tables from text files, builds an initial solution with the North-West corner or Balas-Hammer (Vogel) method, then optimizes it with the stepping-stone method using potentials, cycle detection and connectivity checks.',
    github: 'https://github.com/Antsurf/Transportation_problem_Operations_Research',
  },
  {
    title: 'F1 Finish Classifier',
    cover: './media/covers/f1.svg',
    kind: 'Machine learning · Pandas → SMOTE → KNN / logistic regression',
    theme: 'ia',
    image: './media/projects/f1-classifier.svg',
    images: projectImages.f1Classifier,
    imageDescriptions: [
      'Class balance between results without points and results with points.',
      'Correlation matrix for the analyzed features.',
      'Final performance comparison between logistic regression and KNN.',
    ],
    tags: ['Python', 'Pandas', 'Scikit-learn', 'KNN', 'Logistic Regression', 'SMOTE', 'GridSearchCV'],
    description:
      'Machine learning project built during my exchange at Asia Pacific University: predicting whether a driver finishes in the top 10 from 1996–2024 Kaggle data (qualifying, grid, team). Merging and cleaning with Pandas, SMOTE balancing, GridSearchCV tuning: the selected logistic regression reaches 72% accuracy, 0.71 precision and 0.70 F1.',
    github: 'https://github.com/Lipotani77/f1-finish-classifier',
  },
  {
    title: 'ArtConnect Pro',
    cover: './media/covers/artconnect.svg',
    kind: 'Desktop app · JavaFX → services → DAO → MySQL',
    theme: 'web',
    image: './media/projects/artconnect-pro.svg',
    tags: ['Java', 'JavaFX', 'MySQL', 'JDBC', 'Maven'],
    description:
      'JavaFX application built in a team of 4 to manage a local art community: artists, artworks, exhibitions, galleries and workshops. Designed the MySQL database (primary and foreign keys), then replaced the in-memory services with JDBC DAOs that rebuild the Java object graph from the tables.',
    github: 'https://github.com/Antsurf/Database2_artpro_connect_project',
  },
  {
    title: 'Super Pingu',
    cover: './media/covers/super-pingu.webp',
    kind: '2D platformer · Pygame, custom physics engine, 3 worlds',
    theme: 'jeux',
    image: './media/projects/projet-transverse-l1.svg',
    images: projectImages.superPingu,
    tags: ['Python', 'Pygame', '2D physics', 'Pixel art'],
    description:
      'Pixel-art platformer built as a team for the first-year transverse project: a penguin travels through three worlds. Python / Pygame code split into modules (physics and collisions, inputs, animations, shaders) with levels loaded from data files and a per-scene object pooler.',
    github: 'https://github.com/Graim-lee/L1-projet-transverse',
  },
  {
    title: 'BigWave',
    cover: './media/covers/bigwave.webp',
    kind: '3D video game · Unity, top-down wave survival',
    theme: 'jeux',
    image: './media/projects/little-game.svg',
    images: projectImages.bigWave,
    tags: ['Unity', 'C#', '3D game'],
    description:
      'Top-down 3D shooter: the player fights waves of enemies in an arena, with a health bar, main menu and pause. Implemented the game loop, player controls and combat mechanics.',
    github: 'https://github.com/Graim-lee/little-game',
  },
  {
    title: 'Troc-Carrot',
    cover: './media/covers/troc-carrot.webp',
    kind: 'Website · HTML / CSS / JS front end → PHP back end',
    theme: 'web',
    image: './media/projects/troc-carrot.svg',
    tags: ['HTML', 'CSS', 'JavaScript', 'PHP'],
    description:
      'Collaborative website for bartering and lending rarely used items or local produce, encouraging eco-friendly exchanges between neighbors: home page, listings inventory, sign-up and a dashboard to track exchanges, with a responsive layout.',
    github: 'https://github.com/msirier/Troc-Carrot',
    images: projectImages.trocCarrot,
  },
];

const moreProjectsEn = projectsEn.map((p) => ({ ...p, color: themesEn[p.theme]?.color, themeLabel: themesEn[p.theme]?.label }));

export const getMoreProjects = (lang = 'fr') => (lang === 'en' ? moreProjectsEn : moreProjects);
