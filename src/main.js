import 'lenis/dist/lenis.css';

import './styles/fonts.css';
import './styles/base.css';
import './styles/hero.css';
import './styles/about.css';
import './styles/experience.css';
import './styles/projects.css';
import './styles/more.css';
import './styles/timeline.css';
import './styles/posters.css';
import './styles/contact.css';
import './styles/nav.css';
import './styles/ambient.css';
import './styles/deco.css';

import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initHeroName } from './effects/hero-name.js';
import { renderAbout } from './effects/about.js';
import { initMoreGallery, updateMoreGallery } from './effects/more-gallery.js';
import { initExperience, updateExperience } from './effects/experience.js';
import { initTimeline, updateTimeline } from './effects/timeline.js';
import { renderContact } from './effects/contact.js';
import { renderPosters } from './effects/posters.js';
import { initGalleryFold, updateGalleryFold } from './effects/gallery-fold.js';
import { initNav } from './effects/nav.js';
import { initSectionMagnet } from './effects/magnet.js';
import { hideWhenOffscreen } from './effects/offscreen.js';
import { initDeco } from './effects/deco.js';
import { initLoader } from './effects/loader.js';
import { getProjects } from './data/projects.js';
import { getAbout } from './data/about.js';
import { getMoreProjects } from './data/more-projects.js';
import { getInternship } from './data/experience.js';
import { getTimeline } from './data/timeline.js';
import { getContact } from './data/contact.js';
import { posters } from './data/posters.js';
import { UI, getInitialLang, saveLang } from './i18n.js';

gsap.registerPlugin(ScrollTrigger);

// Rechargement : on repart toujours du haut de la page (convention pour les sites à sections
// épinglées : la position restaurée par le navigateur tomberait au milieu d'une animation,
// avant que les sections aient calculé leur taille). Une ancre dans l'adresse (ex. #projects)
// est respectée : nav.js y amène le visiteur une fois la page prête.
ScrollTrigger.clearScrollMemory('manual'); // = history.scrollRestoration = 'manual'
window.scrollTo(0, 0);

// Défilement fluide, synchronisé avec ScrollTrigger
// (désactivé si l'utilisateur préfère réduire les animations)
let lenis = null;
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

initHeroName(document.querySelector('.hero-name'), {
  first: 'REMI',
  last: 'Pyt',
});

let lang = getInitialLang();

function applyStaticTexts(currentLang) {
  const t = UI[currentLang];
  document.documentElement.lang = t.htmlLang;
  document.title = t.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', t.metaDescription);

  const nav = document.querySelector('.site-nav');
  if (nav) {
    nav.setAttribute('aria-label', t.nav.ariaLabel);
    nav.querySelector('a[href="#about"]').textContent = t.nav.about;
    nav.querySelector('a[href="#experience"]').textContent = t.nav.experience;
    nav.querySelector('a[href="#projects"]').textContent = t.nav.projects;
    nav.querySelector('a[href="#parcours"]').textContent = t.nav.parcours;
    nav.querySelector('a[href="#contact"]').textContent = t.nav.contact;
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.textContent = t.nav.langBtn;
      langBtn.setAttribute('aria-label', t.nav.langAria);
    }
  }

  const tagline = document.querySelector('.hero-tagline');
  if (tagline) {
    tagline.innerHTML = `
      <span class="hero-tagline-accent">${t.hero.accent}</span>
      <span class="hero-tagline-sep" aria-hidden="true">·</span>
      <span>${t.hero.degree}</span>
      <span class="hero-tagline-sep" aria-hidden="true">·</span>
      <span>${t.hero.years}</span>`;
  }

  const projectsTitle = document.querySelector('#projects .section-title');
  if (projectsTitle) projectsTitle.innerHTML = `<span class="title-mark">${t.projects.sectionTitle}</span>`;

  const moreTitle = document.querySelector('#more-projects .more-title');
  if (moreTitle) moreTitle.innerHTML = `<span class="title-mark">${t.more.sectionTitle}</span>`;
  const moreHint = document.querySelector('#more-projects .more-hint');
  if (moreHint) moreHint.textContent = t.more.hint;

  const legendFormation = document.querySelector('#parcours .legend-formation');
  if (legendFormation) legendFormation.textContent = t.timeline.eyebrowFormation;
  const legendExperience = document.querySelector('#parcours .legend-experience');
  if (legendExperience) legendExperience.textContent = t.timeline.eyebrowExperience;
  const parcoursTitle = document.querySelector('#parcours .section-title');
  if (parcoursTitle) parcoursTitle.innerHTML = `<span class="title-mark">${t.timeline.sectionTitle}</span>`;
  const parcoursHint = document.querySelector('#parcours .journey-hint');
  if (parcoursHint) parcoursHint.textContent = t.timeline.hint;
}

applyStaticTexts(lang);

// 1. Contenus fixes d'abord : leurs hauteurs servent à placer les sections animées qui suivent
renderAbout(document.querySelector('#about'), getAbout(lang), lang);
renderPosters(document.querySelector('#posters'), posters, lang, { lenis });
renderContact(document.querySelector('#contact'), getContact(lang), lang);

// 2. Sections animées, dans l'ordre de la page (chaque zone épinglée décale les suivantes)
const collectorReady = initExperience(document.querySelector('#experience'), getInternship(lang), lang);

// L'aimant entre les projets s'appuie sur Lenis (molette) pour un recalage fluide
initGalleryFold(document.querySelector('#projects-scenes'), getProjects(lang), { lenis, lang });

initMoreGallery(document.querySelector('#more-gallery'), getMoreProjects(lang), lang);
initTimeline(document.querySelector('#parcours'), getTimeline(lang), lang);

// Bouton FR / EN : traduit tout le site sans recréer les scènes 3D ni les ScrollTriggers
document.getElementById('lang-toggle')?.addEventListener('click', () => {
  lang = lang === 'fr' ? 'en' : 'fr';
  saveLang(lang);
  applyStaticTexts(lang);
  renderAbout(document.querySelector('#about'), getAbout(lang), lang);
  renderPosters(document.querySelector('#posters'), posters, lang, { lenis });
  renderContact(document.querySelector('#contact'), getContact(lang), lang);
  updateExperience(document.querySelector('#experience'), getInternship(lang), lang);
  updateGalleryFold(document.querySelector('#projects-scenes'), getProjects(lang), lang);
  updateMoreGallery(document.querySelector('#more-gallery'), getMoreProjects(lang), lang);
  updateTimeline(document.querySelector('#parcours'), getTimeline(lang), lang);
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    lenis?.resize();
  });
});

// Sections lourdes : contenu masqué quand elles sont loin de l'écran (moins de calques à gérer)
hideWhenOffscreen(
  document.querySelector('#experience'),
  document.querySelector('#projects-scenes .scene'),
  document.querySelector('#more-gallery'),
  document.querySelector('#parcours'),
  document.querySelector('#contact'),
);

// Aimant entre les grandes vues : la page se cale sur la vue la plus proche à la fin d'un geste
// (les sections épinglées sont trouvées automatiquement ; ici les autres vues à cadrer)
initSectionMagnet(
  ['#top', '#about', '#more-projects', '#posters', '#contact'].map((s) => document.querySelector(s)),
  { lenis },
);

// 3. Menu en dernier : il lit les positions finales des sections
initNav(document.querySelector('.site-nav'), { lenis });

// Formes vertes et jaunes en fond des sections (src/effects/deco.js)
initDeco();

// 4. Écran de chargement : se retire une fois les polices, les images et le Collector prêts
initLoader({ lenis, ready: [collectorReady] });
