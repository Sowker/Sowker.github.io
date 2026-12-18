// Contenu des projets : 1 = fusée Félicette, 2 = ADR, 3 = robot autonome.
// Champs facultatifs : description, tags, year. `model` ajoute un modèle 3D (disposition « 3D en vedette »).
// `media` : visuels qui défilent dans la salle 3D. Chaque entrée accepte une image ou vidéo `src`
// (type `video` pour une vidéo), ou un bloc de couleur.
// `ratio` = largeur / hauteur du visuel.


export const projects = [
  {
    title: 'Fusée Félicette',
    subtitle: 'Fusée expérimentale · concours C’Space',
    description:
      'Fusée expérimentale pour le concours C’Space : conception mécanique et modélisation sous Fusion 360 d’un système d’aérofreins qui régule la vitesse de descente, et conception sous KiCad de la carte d’avionique qui pilote les actionneurs en temps réel.',
    tags: ['KiCad', 'Fusion 360', 'Avionique', 'Temps réel', 'C’Space'],
    // Fusée en 3D à droite, texte + photos à gauche (src/effects/rocket-3d.js)
    model: 'rocket',
    media: [{ src: './media/project-shots/felicette-logo.webp', label: 'Logo du projet Félicette' }],
  },
  {
    title: 'ADR',
    subtitle: 'Radar actif de détection et de localisation de drones',
    description:
      'Prototype de radar actif sur Raspberry Pi : analyse d’image avec OpenCV et Ultralytics (IA) pour repérer et identifier les drones, envoi des détections à un serveur Python Flask, puis calcul et modélisation en temps réel de leur position 3D dans le ciel.',
    tags: ['Python', 'Raspberry Pi', 'OpenCV', 'Ultralytics', 'Flask'],
    // Diorama 3D du fonctionnement (src/effects/adr-3d.js)
    model: 'adr',
    media: [
      { src: './media/project-shots/adr-main.png', ratio: 1270 / 734, label: 'Photo 1' },
      { src: './media/project-shots/adr-add-1.jpg', ratio: 4 / 3, label: 'Photo 2' },
      { src: './media/project-shots/adr-add-2.png', ratio: 1256 / 752, label: 'Photo 3' },
      { src: './media/project-shots/adr-add-3.png', ratio: 1146 / 778, label: 'Photo 4' },
    ],
  },
  {
    title: 'Robot autonome',
    subtitle: 'VigiBot · robot d’inspection guidé par vision et capteurs',
    description:
      'Robot sur Raspberry Pi 4 qui traverse seul quatre zones : ligne infrarouge, obstacles aux ultrasons, labyrinthe fléché lu à la caméra et ligne rouge suivie en vision (OpenCV), piloté depuis une interface web Flask. Chef d’équipe de 5 ; ma partie : le labyrinthe (reconnaissance des flèches) et le suivi de ligne infrarouge.',
    tags: ['Python', 'Raspberry Pi', 'OpenCV', 'Capteurs IR & ultrasons', 'Flask', 'Multithreading'],
    year: '2026',
    // Diorama 3D : suivi de ligne, obstacle, lecture de flèche (src/effects/robot-3d.js)
    model: 'robot',
    media: [
      { src: './media/project-shots/vigibot.png', ratio: 1.53, label: 'Photo 1' },
      { src: './media/project-shots/vigibot-ligne-noire.mp4', type: 'video', label: 'Suivi de ligne (infrarouge)' },
      { src: './media/project-shots/vigibot-obstacle.mp4', type: 'video', label: 'Évitement d’obstacle (ultrasons)' },
      { src: './media/project-shots/vigibot-labyrinthe.mp4', type: 'video', label: 'Labyrinthe guidé par les flèches' },
      { src: './media/project-shots/vigibot-ocr.mp4', type: 'video', label: 'Lecture des flèches (caméra)' },
      { src: './media/project-shots/vigibot-ligne-rouge.mp4', type: 'video', label: 'Ligne rouge suivie en vision (OpenCV)' },
    ],
  },
];

const projectsEn = [
  {
    title: 'Félicette Rocket',
    subtitle: 'Experimental rocket · C’Space competition',
    description:
      'Experimental rocket for the C’Space competition: mechanical design and Fusion 360 modeling of an airbrake system that regulates descent speed, and KiCad design of the avionics board that drives the actuators in real time.',
    tags: ['KiCad', 'Fusion 360', 'Avionics', 'Real-time', 'C’Space'],
    model: 'rocket',
    media: [{ src: './media/project-shots/felicette-logo.webp', label: 'Félicette project logo' }],
  },
  {
    title: 'ADR',
    subtitle: 'Active radar for drone detection and localization',
    description:
      'Active radar prototype on Raspberry Pi: image analysis with OpenCV and Ultralytics (AI) to spot and identify drones, detections sent to a Python Flask server, then real-time computation and modeling of their 3D position in the sky.',
    tags: ['Python', 'Raspberry Pi', 'OpenCV', 'Ultralytics', 'Flask'],
    model: 'adr',
    media: [
      { src: './media/project-shots/adr-main.png', ratio: 1270 / 734, label: 'Photo 1' },
      { src: './media/project-shots/adr-add-1.jpg', ratio: 4 / 3, label: 'Photo 2' },
      { src: './media/project-shots/adr-add-2.png', ratio: 1256 / 752, label: 'Photo 3' },
      { src: './media/project-shots/adr-add-3.png', ratio: 1146 / 778, label: 'Photo 4' },
    ],
  },
  {
    title: 'Autonomous Robot',
    subtitle: 'VigiBot · inspection robot guided by vision and sensors',
    description:
      'Raspberry Pi 4 robot that autonomously crosses four zones: infrared line, ultrasonic obstacles, an arrow-guided maze read by camera, and red-line tracking by vision (OpenCV), controlled from a Flask web interface. Team lead of 5; my part: the maze (arrow recognition) and infrared line following.',
    tags: ['Python', 'Raspberry Pi', 'OpenCV', 'IR & ultrasonic sensors', 'Flask', 'Multithreading'],
    year: '2026',
    model: 'robot',
    media: [
      { src: './media/project-shots/vigibot.png', ratio: 1.53, label: 'Photo 1' },
      { src: './media/project-shots/vigibot-ligne-noire.mp4', type: 'video', label: 'Line following (infrared)' },
      { src: './media/project-shots/vigibot-obstacle.mp4', type: 'video', label: 'Obstacle avoidance (ultrasound)' },
      { src: './media/project-shots/vigibot-labyrinthe.mp4', type: 'video', label: 'Maze guided by arrows' },
      { src: './media/project-shots/vigibot-ocr.mp4', type: 'video', label: 'Arrow reading (camera)' },
      { src: './media/project-shots/vigibot-ligne-rouge.mp4', type: 'video', label: 'Red line followed by vision (OpenCV)' },
    ],
  },
];

export const getProjects = (lang = 'fr') => (lang === 'en' ? projectsEn : projects);
