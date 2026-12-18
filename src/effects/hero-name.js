// Hero « REMI Pyt »
// - Chaque lettre est un <span> avec sa propre couleur pop au survol.
// - REMI (grotesque) et Pyt (script) sont sur la même ligne ; Pyt chevauche la fin de REMI
//   (décalage et proportions réglés en em dans hero.css).
// - La taille du bloc est calculée pour que l'ensemble occupe toute la largeur disponible.
// - Le sous-titre (.hero-tagline) est mis à l'échelle pour faire exactement la largeur du nom.

// Couleurs choisies assez soutenues pour bien ressortir sur le fond crème
const POP_COLORS = ['#FFD95E', '#6f9a5f', '#e0a91b', '#375534', '#a8c97f', '#8a6400', '#4f7a4a']; // tons du thème (vert / jaune)

function fillWord(el, text, colorOffset) {
  el.textContent = '';
  [...text].forEach((char, i) => {
    const span = document.createElement('span');
    span.className = 'hero-letter';
    span.textContent = char;
    span.style.setProperty('--hover-color', POP_COLORS[(colorOffset + i) % POP_COLORS.length]);
    span.setAttribute('aria-hidden', 'true');
    el.appendChild(span);
  });
}

// Taille maximale du bloc (nom + sous-titre) en hauteur, en part de l'espace disponible dans le hero
const MAX_HEIGHT_SHARE = 0.9;
// En dessous de cette taille, le sous-titre sur une seule ligne serait illisible (mobile) :
// on le laisse alors en version empilée (CSS).
const TAGLINE_MIN_PX = 11;

function fit(container, words, tagline) {
  const REF = 100; // taille de référence en px pour la mesure
  const available = container.clientWidth;

  // Largeur visible du nom = de la gauche de REMI à la droite de Pyt (les mots se chevauchent)
  const measure = () => {
    const rects = words.map((w) => w.getBoundingClientRect());
    return Math.max(...rects.map((r) => r.right)) - Math.min(...rects.map((r) => r.left));
  };

  // 1. Largeur : le nom remplit toute la largeur
  container.style.fontSize = `${REF}px`;
  const size = (REF * available) / measure();
  container.style.fontSize = `${size}px`;
  const nameWidth = measure();

  // 2. Sous-titre : même largeur que le nom (une seule ligne, mise à l'échelle)
  let tagSize = 0;
  if (tagline) {
    tagline.classList.add('is-fitted');
    tagline.style.width = 'max-content';
    tagline.style.fontSize = `${REF / 10}px`;
    tagSize = ((REF / 10) * nameWidth) / tagline.getBoundingClientRect().width;
    if (tagSize < TAGLINE_MIN_PX) {
      // Trop petit : version empilée (mobile)
      tagline.classList.remove('is-fitted');
      tagline.style.width = '';
      tagline.style.fontSize = '';
      tagSize = 0;
    } else {
      tagline.style.fontSize = `${tagSize}px`;
      tagline.style.width = `${nameWidth}px`;
    }
  }

  // 3. Hauteur : si nom + sous-titre dépassent l'écran (écrans très larges), on réduit tout
  //    proportionnellement (le sous-titre reste aligné sur la largeur du nom).
  const hero = container.parentElement;
  const heroStyle = getComputedStyle(hero);
  const maxHeight =
    (hero.clientHeight - parseFloat(heroStyle.paddingTop) - parseFloat(heroStyle.paddingBottom)) * MAX_HEIGHT_SHARE;
  const margin = tagline ? parseFloat(getComputedStyle(tagline).marginTop) : 0;
  const nameHeight = container.getBoundingClientRect().height;
  const tagHeight = tagline ? tagline.getBoundingClientRect().height : 0;
  if (nameHeight + tagHeight + margin > maxHeight) {
    // Le sous-titre empilé (mobile) ne change pas de taille : seul le nom réduit
    const scalable = nameHeight + (tagSize ? tagHeight : 0);
    const fixed = margin + (tagSize ? 0 : tagHeight);
    const k = Math.max(0.1, (maxHeight - fixed) / scalable);
    container.style.fontSize = `${size * k}px`;
    if (tagSize) {
      tagline.style.fontSize = `${tagSize * k}px`;
      tagline.style.width = `${nameWidth * k}px`;
    }
  }
}

export function initHeroName(container, { first, last }) {
  const words = [...container.querySelectorAll('.hero-word')];
  fillWord(words[0], first, 0);
  fillWord(words[1], last, first.length);

  const tagline = container.parentElement.querySelector('.hero-tagline');
  let raf = 0;
  const refit = () => fit(container, words, tagline);
  const scheduleFit = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      refit();
    });
  };
  refit();
  // Recalcule quand la police est chargée et quand la fenêtre change de taille (regroupé par frame)
  document.fonts.ready.then(scheduleFit);
  new ResizeObserver(scheduleFit).observe(container.parentElement);
}
