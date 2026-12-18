// Contenu de la page « À propos » (2e écran, sous le nom).
// Remplace les textes entre guillemets par tes informations : la mise en page s'adapte toute seule.
// Pour enlever un bloc, vide sa liste (ex. `stats: []`).
// La formation est dans la frise : src/data/timeline.js
// Les liens de contact sont dans la section finale : src/data/contact.js

export const about = {
  // Photo : fichier dans public/media/, chemin sans « public » (recadrée en 4:5, sans métadonnées)
  photo: './media/portrait.jpg',
  photoAlt: 'Portrait de Rémi Pyt',

  // Grande phrase d'accroche (affichée en serif)
  lead: 'Étudiant ingénieur en systèmes embarqués, je conçois des systèmes qui perçoivent et qui agissent.',

  // Court paragraphe de présentation
  intro:
    'En 4ᵉ année à l’Efrei (section internationale, spécialité systèmes embarqués et transports intelligents), j’aime toucher à toute la chaîne : la carte électronique, le firmware sur microcontrôleur, la vision embarquée. Actuellement en stage chez The Keepers, je recherche une alternance en systèmes embarqués pour 2027 – 2028, idéalement en robotique ou dans les drones.',

  // Compétences regroupées par thème (d'après le CV et le stage)
  skills: [
    { group: 'Systèmes embarqués', items: ['C', 'C++', 'VHDL', 'ESP32', 'RP2040', 'Raspberry Pi', 'Arduino', 'FPGA'] },
    { group: 'Électronique & conception', items: ['KiCad', 'CAN', 'RFID', 'Fusion360'] },
    { group: 'Logiciel & vision', items: ['Python', 'OpenCV', 'Flask', 'Java', 'SQL', 'Node.js'] },
    { group: 'Outils', items: ['Git', 'Linux', 'MATLAB', 'Simulink', 'LaTeX'] },
  ],

  // Pastilles posées sur la photo
  badges: ['21 ans', 'Paris', 'Permis B'],
  // Pastille « statut » sous la photo (point vert qui pulse)
  status: 'Alternance dès septembre 2027',

  // Chiffres clés : `value` en grand, `label` dessous
  stats: [
    { value: '7 ans', label: 'de cyclisme en compétition' },
    { value: '6', label: 'tournois de jeux vidéo organisés avec Pandora' },
    { value: '2', label: 'pays où j’ai vécu un mois ou plus (Malaisie, Slovénie)' },
    { value: '930', label: 'au TOEIC' },
  ],

  // En dehors des cours : icône (bike, pen, globe, team), titre, texte, lien facultatif (`href`)
  passions: [
    {
      icon: 'bike',
      title: 'Cyclisme',
      text: 'Sept ans de compétition sur route, et toujours du VTT et du cyclo-cross. L’endurance et la régularité me servent aussi en projet.',
    },
    {
      icon: 'team',
      title: 'Vice-président de Pandora',
      text: 'L’association jeux vidéo de l’Efrei : 6 tournois et des soirées chaque semaine, une équipe de 6, des partenaires comme Crédit Agricole, Inetum et KLEE Group.',
    },
    {
      icon: 'pen',
      title: 'Design',
      text: 'Identités visuelles, logos et affiches, surtout pour Pandora. Un aperçu dans « Mes créations ».',
      href: '#posters',
      linkLabel: 'Voir mes créations',
    },
    {
      icon: 'globe',
      title: 'Voyages & bénévolat',
      text: 'Un semestre d’échange à l’Asia Pacific University en Malaisie, et un mois en Slovénie avec Kosabrin, une ONG pour la biodiversité.',
    },
  ],

  // Langues : `level` = remplissage de la barre (0 à 1)
  languages: [
    { name: 'Français', note: 'Langue maternelle', level: 1 },
    { name: 'Anglais', note: 'B2 · TOEIC blanc 910', level: 0.78 },
    { name: 'Allemand', note: 'Niveau lycée', level: 0.3 },
  ],
};

const aboutEn = {
  photo: './media/portrait.jpg',
  photoAlt: 'Portrait of Rémi Pyt',
  lead: 'Embedded systems engineering student, designing systems that perceive and act.',
  intro:
    'In my 4th year at Efrei (international section, majoring in embedded systems and intelligent transport), I enjoy working across the entire stack: PCB design, microcontroller firmware, and embedded computer vision. Currently interning at The Keepers, I am seeking a 2027 – 2028 embedded systems apprenticeship, ideally in robotics or drones.',
  skills: [
    { group: 'Embedded systems', items: ['C', 'C++', 'VHDL', 'ESP32', 'RP2040', 'Raspberry Pi', 'Arduino', 'FPGA'] },
    { group: 'Electronics & design', items: ['KiCad', 'CAN', 'RFID', 'Fusion360'] },
    { group: 'Software & vision', items: ['Python', 'OpenCV', 'Flask', 'Java', 'SQL', 'Node.js'] },
    { group: 'Tools', items: ['Git', 'Linux', 'MATLAB', 'Simulink', 'LaTeX'] },
  ],
  badges: ['21 years old', 'Paris', 'Driver’s license'],
  status: 'Apprenticeship from September 2027',
  stats: [
    { value: '7 yrs', label: 'of competitive cycling' },
    { value: '6', label: 'video game tournaments organized with Pandora' },
    { value: '2', label: 'countries I lived in for a month or more (Malaysia, Slovenia)' },
    { value: '910', label: 'on a mock TOEIC' },
  ],
  passions: [
    {
      icon: 'bike',
      title: 'Cycling',
      text: 'Seven years of road racing, and still mountain biking and cyclocross. The endurance and consistency help in projects too.',
    },
    {
      icon: 'team',
      title: 'Vice-President of Pandora',
      text: 'Efrei’s video game club: 6 tournaments and weekly sessions, a team of 6, partners such as Crédit Agricole, Inetum and KLEE Group.',
    },
    {
      icon: 'pen',
      title: 'Design',
      text: 'Visual identities, logos and posters, mostly for Pandora. A selection is in “My creations”.',
      href: '#posters',
      linkLabel: 'See my creations',
    },
    {
      icon: 'globe',
      title: 'Travel & volunteering',
      text: 'An exchange semester at Asia Pacific University in Malaysia, and a month in Slovenia with Kosabrin, a biodiversity NGO.',
    },
  ],
  languages: [
    { name: 'French', note: 'Native', level: 1 },
    { name: 'English', note: 'B2 · mock TOEIC 910', level: 0.78 },
    { name: 'German', note: 'High school level', level: 0.3 },
  ],
};

export const getAbout = (lang = 'fr') => (lang === 'en' ? aboutEn : about);
