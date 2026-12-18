// Frise « Parcours » : une frise à l'échelle du temps, avec plusieurs fils.
// Chaque expérience est une carte accrochée à un fil qui va de `start` à `end` ; les fils qui se
// chevauchent sont placés automatiquement sur des lignes différentes. Les dates affichées sur la
// carte sont écrites automatiquement (inutile de les répéter dans `place`).
// Sans `end`, c'est un événement ponctuel : un jalon sur la règle des années (ex. le bac).
//
// Dates : 'AAAA-MM' (ex. '2023-03') ou 'AAAA'. Pour `end`, 'AAAA' seul = jusqu'à la fin de l'année.
// Ce qui dépasse la date du jour est tracé en pointillés (à venir).
// type : 'formation' | 'experience' | 'futur'  (couleur du fil et étiquette)
// Les projets techniques sont dans les sections Projets et Autres projets, pas dans la frise.

export const timeline = [
  {
    start: '2013',
    end: '2019',
    type: 'experience',
    title: 'Compétitions de cyclisme',
    place: 'Cyclisme sur route',
    text: 'De 8 à 15 ans : sept saisons de course, de la rigueur, de l’endurance et le goût de l’effort.',
  },
  {
    start: '2020-09',
    end: '2023-07',
    type: 'formation',
    title: 'Lycée Guillaume Apollinaire',
    place: 'Thiais · Spés Maths & Physique-Chimie, Maths Expertes',
    text: 'Baccalauréat général (mention Bien) : spécialités Mathématiques et Physique-Chimie, option Mathématiques Expertes.',
  },
  {
    start: '2023-07',
    type: 'formation',
    title: 'Bac général, mention Bien',
    place: 'Lycée Guillaume Apollinaire, Thiais',
    text: 'Spécialités maths et physique-chimie, option maths expertes.',
  },
  {
    start: '2023-09',
    end: '2028-08',
    type: 'formation',
    title: 'Cycle ingénieur, section internationale',
    place: 'Efrei Paris',
    text: 'Spécialité systèmes embarqués et transports intelligents. Deux ans de cours 100 % en anglais.',
  },
  {
    start: '2023-03',
    end: '2024-12',
    type: 'experience',
    title: 'Tuteur en programmation',
    place: 'Magic Makers',
    text: 'Cours hebdomadaires de Python pour des groupes d’enfants de 8 ans.',
  },
  {
    start: '2023-03',
    end: '2027-06',
    type: 'experience',
    title: 'Vice-président de Pandora Efrei',
    place: 'Association jeux vidéo',
    text: 'Six tournois de 50 étudiants, une équipe de 6, des partenariats et un budget à gérer.',
  },
  {
    start: '2025-08',
    end: '2025-12',
    type: 'formation',
    title: 'Semestre d’échange',
    place: 'Asia Pacific University, Malaisie',
    text: 'Cybersécurité, développement web (Node.js) et machine learning.',
  },
  {
    start: '2026-11',
    end: '2027-03',
    type: 'experience',
    title: 'Stage électronique & systèmes embarqués',
    place: 'The Keepers · Clichy',
    text: 'Cartes électroniques maison pour la borne Collector : moteur brushless, CAN/PoE, Linux embarqué.',
  },
  {
    start: '2027-09',
    end: '2028-08',
    type: 'futur',
    title: 'Alternance systèmes embarqués',
    place: 'Dans votre entreprise ?',
    text: '5ᵉ année d’ingénieur en systèmes embarqués.',
  },
];

const timelineEn = [
  {
    start: '2013',
    end: '2019',
    type: 'experience',
    title: 'Competitive cycling',
    place: 'Road cycling',
    text: 'From age 8 to 15: seven racing seasons building discipline, endurance, and a strong work ethic.',
  },
  {
    start: '2020-09',
    end: '2023-07',
    type: 'formation',
    title: 'Lycée Guillaume Apollinaire',
    place: 'Thiais · Math & Physics-Chemistry majors, Advanced Math',
    text: 'General Baccalaureate (Honors): Mathematics and Physics-Chemistry majors, Advanced Mathematics option.',
  },
  {
    start: '2023-07',
    type: 'formation',
    title: 'General Baccalaureate, Honors',
    place: 'Lycée Guillaume Apollinaire, Thiais',
    text: 'Mathematics and Physics-Chemistry majors, Advanced Mathematics option.',
  },
  {
    start: '2023-09',
    end: '2028-08',
    type: 'formation',
    title: 'Engineering degree, international section',
    place: 'Efrei Paris',
    text: 'Major in embedded systems and intelligent transport. Two years of coursework taught 100% in English.',
  },
  {
    start: '2023-03',
    end: '2024-12',
    type: 'experience',
    title: 'Programming tutor',
    place: 'Magic Makers',
    text: 'Weekly Python classes taught to groups of 8-year-old students.',
  },
  {
    start: '2023-03',
    end: '2027-06',
    type: 'experience',
    title: 'Vice-President of Pandora Efrei',
    place: 'Video games student association',
    text: 'Six tournaments of 50 students, a team of 6, sponsorships, and budget management.',
  },
  {
    start: '2025-08',
    end: '2025-12',
    type: 'formation',
    title: 'Exchange semester',
    place: 'Asia Pacific University, Malaysia',
    text: 'Cybersecurity, web development (Node.js), and machine learning.',
  },
  {
    start: '2026-11',
    end: '2027-03',
    type: 'experience',
    title: 'Electronics & embedded systems internship',
    place: 'The Keepers · Clichy',
    text: 'Custom PCBs for the Collector kiosk: brushless motor, CAN/PoE, embedded Linux.',
  },
  {
    start: '2027-09',
    end: '2028-08',
    type: 'futur',
    title: 'Embedded systems apprenticeship',
    place: 'At your company?',
    text: '5th-year embedded systems engineering.',
  },
];

export const getTimeline = (lang = 'fr') => (lang === 'en' ? timelineEn : timeline);
