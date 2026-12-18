// Dictionnaire d'interface FR / EN et gestion de la langue courante.

const STORAGE_KEY = 'portfolio-lang';

export const UI = {
  fr: {
    htmlLang: 'fr',
    title: 'Rémi PYT · Portfolio',
    metaDescription: 'Portfolio de Rémi PYT, étudiant ingénieur en systèmes embarqués et robotique.',
    nav: {
      ariaLabel: 'Sections',
      about: 'À propos',
      experience: 'Stage',
      projects: 'Projets',
      parcours: 'Parcours',
      contact: 'Contact',
      langBtn: 'FR',
      langAria: 'Passer le site en anglais',
    },
    hero: {
      accent: 'Recherche alternance',
      degree: '5<sup>e</sup> année d’ingénieur en systèmes embarqués',
      years: '2027 / 2028',
    },
    about: {
      ariaLabel: 'À propos',
      title: 'À propos',
      skillsTitle: 'Compétences',
      statsTitle: 'En quelques chiffres',
      passionsTitle: 'En dehors des cours',
      languagesTitle: 'Langues',
      photoPlaceholder: 'Ta photo',
    },
    experience: {
      ariaLabel: 'Stage',
      dragHint: '← Glissez pour tourner →',
    },
    projects: {
      sectionTitle: 'Projets',
      carouselRole: 'carrousel',
      carouselAria: 'Images du projet : flèches sous l’image ou flèches du clavier',
      slideAria: (j, n) => `Image ${j + 1} sur ${n}`,
      dotAria: (j) => `Aller à l'image ${j + 1}`,
      prevAria: 'Image précédente',
      nextAria: 'Image suivante',
    },
    more: {
      sectionTitle: 'Autres projets',
      hint: 'Le reste de mes projets, à l’école et en perso. Cliquez sur un projet pour l’ouvrir.',
      filtersAria: 'Filtrer par thème',
      filterAll: 'Tout',
      sourceLabel: 'Code source',
      privateRepo: 'Dépôt privé',
      openAria: (title) => `${title} : ouvrir les détails`,
      closeAria: 'Fermer',
      previousImageAria: 'Média précédent',
      nextImageAria: 'Média suivant',
      galleryPosition: (current, total) => `Média ${current} sur ${total}`,
      githubLabel: 'Voir sur GitHub ↗',
      previewSoon: 'Aperçu à venir',
    },
    timeline: {
      eyebrowFormation: 'Formation',
      eyebrowExperience: 'Expérience',
      sectionTitle: 'Parcours',
      hint: 'Continuez à défiler →',
      today: 'Aujourd’hui',
      current: 'En cours',
      types: { formation: 'Formation', experience: 'Expérience', futur: 'À venir' },
      months: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
    },
    contact: {
      ariaLabel: 'Contact',
      eyebrow: 'Contact',
      cvAria: 'Aperçu du CV de Rémi Pyt',
      cvFallback: 'L’aperçu PDF intégré n’est pas disponible sur ce navigateur.',
      cvOpen: 'Ouvrir le CV',
      hint: 'À compléter dans src/data/contact.js',
      emailPlaceholder: 'ton.email@exemple.com',
      postersTitle: 'Mes créations',
      postersText: 'Affiches et logos que j’ai réalisés, surtout pour l’association gaming Pandora. Cliquez sur une image pour l’agrandir.',
      posterOpen: 'Agrandir l’affiche',
      posterClose: 'Fermer',
      posterPrev: 'Affiche précédente',
      posterNext: 'Affiche suivante',
    },
  },
  en: {
    htmlLang: 'en',
    title: 'Rémi PYT · Portfolio',
    metaDescription: 'Portfolio of Rémi PYT, embedded systems and robotics engineering student.',
    nav: {
      ariaLabel: 'Sections',
      about: 'About',
      experience: 'Internship',
      projects: 'Projects',
      parcours: 'Journey',
      contact: 'Contact',
      langBtn: 'EN',
      langAria: 'Switch site to French',
    },
    hero: {
      accent: 'Seeking apprenticeship',
      degree: '5<sup>th</sup>-year embedded systems engineering student',
      years: '2027 / 2028',
    },
    about: {
      ariaLabel: 'About',
      title: 'About',
      skillsTitle: 'Skills',
      statsTitle: 'By the numbers',
      passionsTitle: 'Beyond class',
      languagesTitle: 'Languages',
      photoPlaceholder: 'Your photo',
    },
    experience: {
      ariaLabel: 'Internship',
      dragHint: '← Drag to rotate →',
    },
    projects: {
      sectionTitle: 'Projects',
      carouselRole: 'carousel',
      carouselAria: 'Project images: arrows below the image or arrow keys',
      slideAria: (j, n) => `Image ${j + 1} of ${n}`,
      dotAria: (j) => `Go to image ${j + 1}`,
      prevAria: 'Previous image',
      nextAria: 'Next image',
    },
    more: {
      sectionTitle: 'More projects',
      hint: 'My other academic and personal projects. Click a project to open it.',
      filtersAria: 'Filter by theme',
      filterAll: 'All',
      sourceLabel: 'Source code',
      privateRepo: 'Private repo',
      openAria: (title) => `${title}: open details`,
      closeAria: 'Close',
      previousImageAria: 'Previous media',
      nextImageAria: 'Next media',
      galleryPosition: (current, total) => `Media ${current} of ${total}`,
      githubLabel: 'View on GitHub ↗',
      previewSoon: 'Preview coming soon',
    },
    timeline: {
      eyebrowFormation: 'Education',
      eyebrowExperience: 'Experience',
      sectionTitle: 'Journey',
      hint: 'Keep scrolling →',
      today: 'Today',
      current: 'Ongoing',
      types: { formation: 'Education', experience: 'Experience', futur: 'Upcoming' },
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    },
    contact: {
      ariaLabel: 'Contact',
      eyebrow: 'Contact',
      cvAria: 'Preview of Rémi Pyt’s resume',
      cvFallback: 'Embedded PDF preview is not available in this browser.',
      cvOpen: 'Open resume',
      hint: 'To be completed in src/data/contact.js',
      emailPlaceholder: 'your.email@example.com',
      postersTitle: 'My creations',
      postersText: 'Posters and logos I designed, mostly for the Pandora gaming association. Click an image to enlarge it.',
      posterOpen: 'Enlarge poster',
      posterClose: 'Close',
      posterPrev: 'Previous poster',
      posterNext: 'Next poster',
    },
  },
};

export function getInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    // Stockage local indisponible : on reste en français par défaut
  }
  return 'fr';
}

export function saveLang(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignoré si le stockage est bloqué
  }
}
