// Section « Stage » : la borne Collector en 3D au centre de l'écran,
// à gauche un texte fixe (les grandes lignes du stage), à droite des points qui défilent au scroll.

export const internship = {
  eyebrow: 'Stage · Expérience',
  company: 'The Keepers',
  role: 'Stagiaire ingénieur électronique & systèmes embarqués',

  // Texte fixe de gauche : les grandes lignes
  summary:
    'Startup greentech de 20 personnes qui fabrique le Collector, une borne de collecte d’emballages réemployables déployée dans plus de 100 points en France. J’y conçois l’électronique de la borne, encadré directement par le CTO.',

  // Petites infos sous le texte (libellé / valeur)
  facts: [
    { label: 'Période', value: 'Nov. 2026 – mars 2027 · 5 mois' },
    { label: 'Lieu', value: 'Clichy (92)' },
    { label: 'Encadrement', value: 'CTO' },
  ],

  // Modèle 3D au centre (clé de VIEWERS dans effects/experience.js) et sa légende
  model: 'collector',
  figure: 'Collector · borne de collecte d’emballages réemployables',

  // Points de droite : un seul est ouvert à la fois, le suivant s'ouvre en scrollant.
  // part : pièce de la borne reliée au point par un trait (clés de PARTS dans effects/collector-3d.js) :
  //   'motor-board' (carte moteur), 'can-node' (nœud CAN/PoE), 'power-board' (carte 230 V),
  //   'linux-board' (carte Linux), 'screen' (écran). Les pièces cachées dans la borne sont
  //   montrées en vue « rayons X » (caisson transparent).
  points: [
    {
      part: 'motor-board',
      title: 'Cartes électroniques maison',
      text: 'Contrôle de moteur brushless, pilotage 230 V et nœud CAN/PoE : du schéma sous KiCad au firmware RP2040.',
      tags: ['KiCad', 'RP2040', 'Brushless'],
    },
    {
      part: 'can-node',
      title: 'Mises à jour à distance',
      text: 'Mise à jour OTA du firmware par le bus CAN, sur un parc de plus de 100 bornes déployées en France.',
      tags: ['CAN', 'PoE', 'OTA'],
    },
    {
      part: 'power-board',
      title: 'Vers l’industrialisation',
      text: 'Fiabilisation du hardware : sourcing, tests de composants, diagnostic et dépannage terrain avec les équipes de production.',
      tags: ['Tests', 'Sourcing', 'Terrain'],
    },
    {
      part: 'screen',
      title: 'Linux embarqué',
      text: 'Contributions à la distribution Yocto / OpenEmbedded : adaptation de drivers et validation des déploiements.',
      tags: ['Yocto', 'Linux', 'Python'],
    },
  ],
};

const internshipEn = {
  eyebrow: 'Internship · Experience',
  company: 'The Keepers',
  role: 'Electronics & Embedded Systems Engineering Intern',
  summary:
    '20-person greentech startup building the Collector, a reusable-packaging return kiosk deployed across more than 100 locations in France. I design the kiosk’s electronics, supervised directly by the CTO.',
  facts: [
    { label: 'Period', value: 'Nov 2026 – Mar 2027 · 5 months' },
    { label: 'Location', value: 'Clichy, France' },
    { label: 'Supervisor', value: 'CTO' },
  ],
  model: 'collector',
  figure: 'Collector · reusable-packaging return kiosk',
  points: [
    {
      part: 'motor-board',
      title: 'Custom PCBs',
      text: 'Brushless motor control, 230 V switching, and CAN/PoE node: from KiCad schematics to RP2040 firmware.',
      tags: ['KiCad', 'RP2040', 'Brushless'],
    },
    {
      part: 'can-node',
      title: 'Remote updates',
      text: 'Over-the-air (OTA) firmware updates over the CAN bus across a fleet of 100+ kiosks deployed in France.',
      tags: ['CAN', 'PoE', 'OTA'],
    },
    {
      part: 'power-board',
      title: 'Toward industrialization',
      text: 'Hardware reliability: component sourcing, testing, diagnostics, and field troubleshooting with production teams.',
      tags: ['Testing', 'Sourcing', 'Field'],
    },
    {
      part: 'screen',
      title: 'Embedded Linux',
      text: 'Contributions to the Yocto / OpenEmbedded distribution: driver adaptation and deployment validation.',
      tags: ['Yocto', 'Linux', 'Python'],
    },
  ],
};

export const getInternship = (lang = 'fr') => (lang === 'en' ? internshipEn : internship);
