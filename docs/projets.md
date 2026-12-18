# Projets – Synthèse pour mon portfolio

Informations récupérées le 28/11/2026 sur les portfolios de mes coéquipiers :

| Coéquipier | Site | Projets récupérés |
|---|---|---|
| Paul GOURNAY | https://paulgournay.fr/ | Cheese-Scanner (Robot Autonome PiCar-B), LogiGame (Architecture Matérielle) |
| Pierre MOURIÈS | https://pierremo.github.io/portfolio/#/projects | ADR, Robot Programming, *(bonus : VHDL)* |
| Antoine MROCZKO | https://ant-one-dev.github.io/ | Vigibot, Pathfinding du rover MARC, *(bonus : Jeu de réflexes sur FPGA)* |

**Projets communs identifiés :**
- **Robot autonome PiCar-B** = *Cheese-Scanner* (Paul) = *Robot Programming* (Pierre) = *Vigibot* (Antoine)
- **Jeu de réflexes FPGA** = *LogiGame* (Paul) = *VHDL* (Pierre) = *Jeu de réflexes sur FPGA* (Antoine)
  → pas dans ta liste, mais c'est clairement le même projet chez les trois, donc je l'ai ajouté.

Les médias sont rangés dans `raw/media/<projet>/`, préfixés par le nom de leur auteur.
Les captures intégrées au portfolio sont copiées dans `public/media/project-shots/` et référencées dans `src/data/projects.js` (`media[].src`) ou `src/data/more-projects.js` (`images`).

---

## 1. Robot autonome PiCar-B — Cheese-Scanner / Robot Programming / Vigibot

### Fiche synthèse (proposition pour ton site)

- **Contexte :** projet Mastercamp EFREI, environ 1 mois, en équipe (Paul, Pierre, Antoine, toi). Gestion de projet hybride Scrum/Agile.
- **Matériel :** kit Adeept PiCar-B2, Raspberry Pi 4, 4 roues (2 motrices + 2 directrices), caméra (Picamera2), capteur à ultrasons, 3 capteurs infrarouges de suivi de ligne, driver PWM I²C PCA9685, buzzer.
- **Objectif :** un robot d'inspection autonome. Il était présenté au départ comme un inspecteur de caves d'affinage de fromages (« Cheese-Scanner »), puis plus largement comme un inspecteur de sites industriels (« Vigibot »).
- **Les 4 épreuves / zones :**
  1. Suivi de ligne noire par infrarouge
  2. Évitement d'obstacles aux ultrasons en restant dans une zone donnée
  3. Labyrinthe : reconnaissance par caméra de flèches directionnelles à chaque intersection
  4. Suivi d'une ligne rouge à la caméra (OpenCV)
  - En plus : un **programme maître** qui reconnaît des panneaux pour savoir dans quelle épreuve se trouve le robot (machine à états).
- **Points techniques :**
  - Code du kit forké puis largement réécrit en comportements modulaires et multithreadés
  - Segmentation HSV de la ligne rouge dans 2 régions d'intérêt. Le braquage combine position latérale et direction (65/35), avec lissage exponentiel, zone morte, anticipation des virages serrés et vitesse adaptative
  - Détection d'objets en temps réel avec YOLO (dernière version)
  - Serveur Flask embarqué sur un hotspot Wi-Fi : flux vidéo en direct, démarrage/arrêt, choix de la zone, télémétrie
  - Traitement 100 % local, sans connexion réseau
- **Technos :** Python, OpenCV, YOLO, Flask, Raspberry Pi 4, Picamera2, multithreading, I²C (PCA9685), IR et ultrasons, Shell
- **Dépôts GitHub :**
  - https://github.com/Sowker/Vigibot (lien d'Antoine)
  - https://github.com/Sowker/MasterCampRaspi (lien de Pierre)
  - https://github.com/PaulGournay/adeept_picar_b2_MasterCamp (lien de Paul)

### Médias — `media/cheese-scanner-vigibot/`
| Fichier | Source | Description |
|---|---|---|
| `paul_demo_lecture_fleches.mp4` | Paul | Vidéo : le robot lit les flèches dans le labyrinthe (≈ 119 Mo, à compresser pour le web) |
| `pierre_robot_main.png` | Pierre | Image principale du projet (8192×4608, à redimensionner) |
| `pierre_robot_add1.png` | Pierre | Image supplémentaire (8192×4608, à redimensionner) |
| `pierre_robot_add2.jpg` | Pierre | Photo du robot (⚠️ contient des **coordonnées GPS dans l'EXIF**, à supprimer avant publication) |

Antoine n'a pas d'image pour ce projet : son site affiche une visualisation 3D générée en JavaScript (« vigibot://sim · 4 zones »).

### Textes originaux

#### Paul — « Cheese-Scanner (Robot Autonome PiCar-B) »
Tags : Python, Raspberry Pi, OpenCV, Robotique Autonome, IoT, Méthode Hybride

> Conception et programmation d'un robot autonome basé sur un kit Adeept PiCar-B piloté par une Raspberry Pi 4. Son but initial : inspecter en continu les caves d'affinage de fromages.
>
> Le projet met en œuvre la navigation autonome par suivi de ligne (infrarouge), l'évitement d'obstacles via un capteur à ultrasons, ainsi qu'une navigation avancée par reconnaissance visuelle. J'ai utilisé OpenCV pour traiter les images de la caméra en temps réel afin de repérer et suivre des lignes rouges ou de décoder des flèches directionnelles dans un labyrinthe, le tout de manière 100% locale sans connexion réseau.
>
> **Ce que j'en retiens :** L'intégration réussie de capteurs variés (caméra, ultrasons, infrarouges) dans un environnement physique complexe. Travailler sur ce projet m'a permis d'approfondir mes compétences en robotique embarquée, en traitement d'images avec OpenCV, ainsi que la gestion de projet en méthode hybride (Scrum/Agile).

#### Pierre — « Robot Programming » (marqué « Projet en cours »)
Technos : Python, Raspberry pi, Shell
Courte description : *Programmation d'un robot pour relever différents défis* / *Programming a robot to overcome different challenges*

> **FR :** Ce projet mêle le montage d'un robot, l'utilisation d'un mini ordinateur relié à des composants et la création d'algorithmes embarqués incluant de la computer vision. En classe nous avions 1 mois pour monter un robot reçu en kit et le programmer pour relever différents défis. Pour ce faire le robot était muni des éléments suivants : 4 roues dont deux motrices et deux directrices, une caméra, un capteur ultrason, trois capteurs infrarouge pour assurer un suivi de ligne. Le premier défi était de suivre une ligne, ce pour quoi il fallait effectuer habilement différentes manœuvres. La deuxième épreuve est d'éviter des obstacles en restant dans une zone donnée. La troisième épreuve est de se repérer dans un labyrinthe en utilisant la caméra pour reconnaître les flèches indiquant le terrain. La dernière épreuve est à nouveau un suivi de ligne mais en utilisant la caméra. Finalement il faut faire un programme maître capable de reconnaître des panneaux pour savoir dans quelle épreuve nous sommes.
>
> **EN:** This project combines robot assembly, the use of a mini-computer connected to various components, and the creation of embedded algorithms including computer vision. In class, we had one month to assemble a robot kit and program it to tackle different challenges. The robot was equipped with the following: four wheels (two drive wheels and two steering wheels), a camera, an ultrasonic sensor, and three infrared sensors for line following. The first challenge was to follow a line, which required skillful maneuvering. The second challenge was to avoid obstacles while staying within a designated area. The third challenge was to navigate a maze using the camera to identify arrows marking the terrain. The final challenge was again line following, but this time using the camera. Finally, we had to create a master program capable of recognizing signs to determine which challenge we were in.

#### Antoine — « Vigibot » (2026)
Sous-titre : *Robot autonome d'inspection industrielle* / *Autonomous industrial inspection robot*
Tags : Python, OpenCV, YOLO, Flask, Raspberry Pi 4, Picamera2, Multithreading, I²C (PCA9685), IR & ultrasonic

> **FR :** Robot sur Raspberry Pi 4 (kit Adeept PiCar-B2) conçu pour inspecter des sites industriels. Il traverse seul quatre zones : ligne infrarouge, obstacles, ligne rouge suivie à la caméra et labyrinthe guidé par des flèches. Nous avons forké le code du kit et l'avons largement réécrit en comportements modulaires et multithreadés.
> - **Suivi de ligne infrarouge :** Réflectométrie IR sur une ligne noire, boucle de contrôle multithreadée et signalisation sonore au buzzer.
> - **Évitement d'obstacles :** Mesure de distance continue aux ultrasons et manœuvres de contournement, en version multithreadée pour plus de réactivité.
> - **Suivi de ligne caméra :** Segmentation HSV d'une ligne rouge dans deux régions d'intérêt. Le braquage combine position latérale et direction (65/35), avec lissage exponentiel, zone morte, anticipation des virages serrés et vitesse adaptative.
> - **Labyrinthe & vision :** Reconnaissance de flèches à la caméra pour choisir la direction à chaque intersection, et détection d'objets en temps réel avec YOLO dans la dernière version.
> - **Machine à états & interface web :** Transitions entre zones avec séquences de calibration matérielle, et serveur Flask embarqué (hotspot Wi-Fi) : flux vidéo en direct, démarrage/arrêt, choix de la zone et télémétrie.
>
> **EN:** A Raspberry Pi 4 robot (Adeept PiCar-B2 kit) built to inspect industrial sites. It crosses four zones on its own: infrared line, obstacles, camera-tracked red line and an arrow-guided labyrinth. We forked the kit's code and largely rewrote it around modular, multithreaded behaviours.
> - **Infrared line-following:** IR reflectance sensing on a black line, a multithreaded control loop and buzzer signalling.
> - **Obstacle avoidance:** Continuous ultrasonic ranging and avoidance manoeuvres, with a multithreaded version for faster reactions.
> - **Camera line-following:** HSV segmentation of a red line in two regions of interest. The steering mixes lateral position and line direction (65/35), with exponential smoothing, a dead zone, early detection of sharp turns and adaptive speed.
> - **Labyrinth & vision:** Camera recognition of arrows to pick a direction at each intersection, plus real-time object detection with YOLO in the latest version.
> - **State machine & web interface:** Zone transitions with hardware calibration sequences, and an on-board Flask server (Wi-Fi hotspot): live video feed, start/stop, zone selection and telemetry.

---

## 2. Jeu de réflexes sur FPGA — LogiGame / VHDL / Reflex Game on FPGA

### Fiche synthèse

- **Contexte :** cours de VHDL à l'EFREI (2026). Des TPs sur FPGA, puis 2 projets : (1) un cœur de microcontrôleur / une ALU avec gestion de la mémoire, (2) **LogiGame**, un jeu de réflexes qui exploite cette architecture.
- **Principe du jeu :** une LED s'allume au hasard et le joueur doit appuyer sur le bouton correspondant avant la fin de la fenêtre de temps. Le jeu mesure le temps de réaction.
- **Points techniques :**
  - Machine à états finis (FSM) : séquencement du jeu, mesure du temps de réaction, gestion des erreurs et des fenêtres de temps
  - ALU dédiée utilisée comme générateur pseudo-aléatoire (PRNG / LFSR) pour choisir la LED
  - Timers, gestion des mémoires
  - Animations LED et synthèse sonore : la sortie PMOD JC commande un transistor (NPN) qui laisse passer le 5 V vers un buzzer à la fréquence voulue
- **Matériel / outils :** Digilent Arty A7 (Xilinx Artix-7), Vivado
- **Technos :** VHDL, FPGA, Vivado, FSM, ALU, LFSR, PMOD, driver à transistor, Shell
- **Dépôt GitHub :** https://github.com/Sowker/VHDL2 (lien de Paul ; Antoine indique que les sources ne sont pas encore liées)

### Médias — `media/logigame-fpga/`
| Fichier | Source | Description |
|---|---|---|
| `paul_logigame_demo.mp4` | Paul | Vidéo de démonstration du jeu (≈ 27 Mo) |
| `pierre_vhdl_main.png` | Pierre | Image du projet VHDL (1918×968) |

### Textes originaux

#### Paul — « LogiGame (Architecture Matérielle) »
Tags : VHDL, FPGA Xilinx Artix-7, Vivado, Architecture Matérielle

> Conception d'un cœur de microcontrôleur sur carte FPGA ARTY et création de "LogiGame", un jeu de réflexe interactif exploitant directement cette architecture matérielle.
>
> Développement complet en VHDL sous Vivado. J'ai intégré une UAL (Unité Arithmétique et Logique) et géré les mémoires, tout en concevant une machine à états (FSM), des timers et un générateur pseudo-aléatoire (LFSR) pour la logique du jeu.
>
> **Ce que j'en retiens :** Une plongée fascinante dans le "hardware" pur. Ce projet m'a permis de comprendre comment exécuter des instructions bas niveau et concevoir un système numérique robuste et interactif.

#### Pierre — « VHDL »
Technos : vhdl, Vivado, Shell
Courte description : *Projets FPGA, apprentissage du VHDL et application de mes connaissances en systèmes digitaux.* / *FPGA projects, learning vhdl and to apply my digital system knowledges.*

> **FR :** En cours de VHDL, nous avons eu l'occasion de réaliser des TPs sur FPGA. Nous avons ensuite mené à bien deux projets : le premier consistait à implémenter une ALU avec gestion de la mémoire, etc. Le second était la création d'un jeu de réflexes utilisant la génération de nombres pseudo-aléatoires.
>
> **EN:** In VHDL class we had the occasion to do some FPGA labs. Then we realized two projects, implementing an ALU with loading memory and so on was the first one. Implementing a reflex game using pseudo-random numbers generation was the second one.

#### Antoine — « Jeu de réflexes sur FPGA » (2026)
Sous-titre : *Architecture matérielle synchrone sur Digilent Arty A7* / *Synchronous hardware design on a Digilent Arty A7*
Tags : VHDL, FPGA, Arty A7 (Artix-7), Vivado, FSM, ALU, PMOD, Transistor driver

> **FR :** Un jeu de temps de réaction entièrement codé en VHDL : une LED s'allume au hasard et le joueur doit appuyer sur le bouton correspondant avant la fin de la fenêtre de temps.
> - **Machine d'états finis :** Séquence la logique du jeu, mesure le temps de réaction et gère les erreurs et les fenêtres de temps.
> - **Unité de calcul :** Une ALU dédiée sert de générateur pseudo-aléatoire (PRNG) pour choisir la LED à allumer.
> - **Périphériques & audio :** Animations lumineuses sur les LED et synthèse sonore : la sortie PMOD JC commande un transistor qui laisse passer le 5 V vers le buzzer à la fréquence voulue, la masse du buzzer étant reliée à la carte.
>
> **EN:** A reaction-time game written entirely in VHDL: a random LED lights up, and the player must hit the matching button before the time window closes.
> - **Finite state machine:** Sequences the game logic, measures reaction time, and handles errors and time windows.
> - **Arithmetic unit:** A dedicated ALU acts as a pseudo-random number generator (PRNG) to choose which LED lights up.
> - **Peripherals & audio:** LED animations and sound synthesis: the PMOD JC output drives a transistor that switches 5 V to the buzzer at the chosen frequency, with the buzzer's ground tied to the board.

---

## 3. ADR — Détection et localisation de drones (source : Pierre)

### Fiche synthèse
- **Objectif :** détecter et localiser précisément des drones en vol, avec la meilleure précision possible pour un coût minimal.
- **Architecture :** plusieurs modules, chacun composé d'un micro-ordinateur (Raspberry Pi), d'une caméra, d'un GPS et d'une centrale inertielle 9 axes. Chaque module filme et détecte le mouvement, puis envoie la direction du mouvement à un ordinateur central (via TCP) qui **triangule** la position de l'objet. La triangulation améliore la précision et évite les faux positifs.
- **Prochaine étape :** un algorithme de machine learning pour classer l'objet (drone ou autre chose, un oiseau par exemple).
- **Statut :** projet en cours
- **Technos :** Python, Raspberry Pi, TCP, Shell
- **GitHub :** aucun lien public

### Médias — `media/adr/`
| Fichier | Description |
|---|---|
| `pierre_adr_main.png` | Image principale (1270×734) |
| `pierre_adr_add1.jpg` | Photo (1634×1226) |
| `pierre_adr_add2.png` | Image (1256×752) |
| `pierre_adr_add3.png` | Image (1146×778) |

### Texte original (Pierre)
Courte description : *Détecter et localiser précisément des drones pour un coût abordable.* / *Detecting and locating precisely flying drones with small costs.*

> **FR :** ADR est un projet de groupe où notre objectif est de créer un moyen de détecter et localiser des drones à moindre coût tout en ayant la meilleure précision possible. Pour cela nous avons choisi de créer des modules composés chacun d'un micro-ordinateur, d'une caméra, d'un GPS, et d'une centrale à inertie 9 axes. Les modules filment et détectent le mouvement, un ordinateur central reçoit les informations (où s'est produit le mouvement pour chacun des modules) et triangule la position de l'objet détecté. Cela permet d'être précis et d'éviter les faux positifs. Nous souhaitons maintenant implémenter un algorithme de machine learning pour déterminer si l'objet est un drone ou autre chose (un oiseau par exemple).
>
> **EN:** ADR is a group project in which our goal is to create a way to detect and locate drones as cheaply as possible while having a very good accuracy. To achieve this, we chose to create modules, each composed of a microcomputer, a camera, a GPS, a 9-axes IMU. The modules film and detect movement; a central computer then receives the location of the movement for each module and triangulates the position of the detected object. This allows for precision and avoids false positives. We now want to apply a Machine learning algorithm to detect if the object is a drone or something else (a bird for example).

---

## 4. Pathfinding du rover MARC (source : Antoine)

### Fiche synthèse
- **Année :** 2024
- **Principe :** programme en C dans lequel un rover martien (MARC) cherche le chemin le moins coûteux pour rejoindre sa base sur une carte de coûts. Il construit puis explore un arbre des déplacements possibles.
- **Points clés :** structures d'arbres, algorithme de pathfinding, travail sur la complexité en temps et en mémoire
- **Technos :** C, arbres, pathfinding, complexité
- **GitHub :** aucun lien public

### Médias — `media/marc-rover/`
| Fichier | Description |
|---|---|
| `antoine_rover_art.svg` | Illustration animée reconstruite depuis le site d'Antoine : grille de coûts et chemin vers la base. Ce n'est pas une capture du vrai programme |

Pierre a un projet « RoverRun » dans le code de son site, probablement le même, mais il n'est pas publié (aucune donnée ni image en ligne).

### Texte original (Antoine)
> **FR :** En C : un rover martien trouve le chemin le moins coûteux pour rejoindre sa base sur une carte de coûts, en construisant et en explorant un arbre de déplacements possibles, avec un travail sur la complexité en temps et en mémoire.
>
> **EN:** Written in C: a Mars rover finds the cheapest route back to its base on a cost map by building and exploring a tree of possible moves, with work on time and memory complexity.

---

## À faire avant publication
- [ ] Compresser `paul_demo_lecture_fleches.mp4` (119 Mo) et `paul_logigame_demo.mp4` (27 Mo), par exemple avec `ffmpeg -i in.mp4 -vcodec libx264 -crf 28 -vf scale=1280:-2 out.mp4`
- [ ] Redimensionner `pierre_robot_main.png` et `pierre_robot_add1.png` (8192×4608)
- [ ] Supprimer les métadonnées EXIF/GPS des photos `.jpg`
- [ ] Demander à Paul, Pierre et Antoine leur accord pour réutiliser leurs textes et médias, et les créditer
- [ ] Réécrire les descriptions avec **ta propre contribution** (les textes ci-dessus décrivent leur point de vue)
