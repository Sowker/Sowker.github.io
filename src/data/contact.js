// Section finale « Contact ». Remplace les textes et complète les liens.
// Un lien sans `href` (ou un email à null) s'affiche en pointillés, comme emplacement à compléter.

export const contact = {
  title: 'Écrivons la suite',
  text: 'Je recherche une alternance en systèmes embarqués pour 2027 – 2028, idéalement en robotique ou dans les drones. Une question ? Écrivez-moi.',

  // Adresse email (affichée en grand et cliquable)
  email: 'remi.pyt@gmail.com',

  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/r%C3%A9mi-pyt-5147b0291/' },
    { label: 'GitHub', href: 'https://github.com/Sowker' },
  ],

  // CV : fichier placé dans public/media/
  cv: { label: 'Télécharger mon CV', href: './media/CV_Remi_Pyt.pdf' },

  // Pied de page (tout en bas du site)
  footer: {
    tagline: 'Élève ingénieur en systèmes embarqués à l’Efrei Paris.',
    status: 'Disponible en alternance dès septembre 2027', // à côté du point vert qui pulse
    navTitle: 'Navigation',
    linksTitle: 'Me trouver',
  },
};

const contactEn = {
  title: 'Let’s write what’s next',
  text: 'I am seeking an embedded systems apprenticeship for 2027 – 2028, ideally in robotics or drones. Hav a question? Feel free to reach out.',
  email: 'remi.pyt@gmail.com',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/r%C3%A9mi-pyt-5147b0291/' },
    { label: 'GitHub', href: 'https://github.com/Sowker' },
  ],
  cv: { label: 'Download my resume', href: './media/CV_EN.pdf' },
  footer: {
    tagline: 'Embedded systems engineering student at Efrei Paris.',
    status: 'Available for an apprenticeship from September 2027',
    navTitle: 'Navigation',
    linksTitle: 'Find me',
  },
};

export const getContact = (lang = 'fr') => (lang === 'en' ? contactEn : contact);
