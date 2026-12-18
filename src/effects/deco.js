// Décors de fond (formes vertes et jaunes) qui habillent et relient les sections.
// Chaque section listée dans DECOR reçoit un calque derrière son contenu (.deco-layer, style : deco.css)
// avec ses formes. Le calque est remis si la section est redessinée (changement de langue).
//
// Pour modifier : change DECOR ci-dessous. Une forme =
//   shape   : 'blob' (tache organique), 'dots' (grille de points), 'ring' (anneau en pointillés),
//             'sparkle' (petites croix), 'arc' (quart de cercle épais), 'blob2' (autre tache),
//             'circle' (disque plein), 'half' (demi-disque), 'pcb' (piste de circuit avec ses vias),
//             'star' (étoile 4 branches), 'routing' (routage de circuit imprimé qui couvre toute la section)
//   color   : couleur (Y = jaune, G = vert encre, OLIVE = vert olive, CREAM = crème)
//   top / right / bottom / left : position (ex. '-6rem', '12%') ; size : largeur (la hauteur suit)
//   rotate  : rotation en degrés ; opacity : 0 à 1 ; float : true = flotte doucement
//   cover   : true = la forme remplit toute la section (pour 'routing', motif répété)

const Y = '#FFD95E';
const G = '#375534';
const OLIVE = '#2c6a40';
const CREAM = '#F3F8EE';

const SHAPES = {
  blob: (c) =>
    `<svg viewBox="0 0 200 200"><path fill="${c}" d="M43.5-58.1C55.9-49.4 65.2-35.7 69.6-20.5 74-5.3 73.6 11.4 67.1 25.2 60.6 39 48 49.9 33.6 57.6 19.2 65.3 3 69.8-14.1 68.4-31.2 67-49.2 59.7-59.5 46.3-69.8 32.9-72.4 13.4-69.6-4.6-66.8-22.6-58.6-39.1-46-47.9-33.4-56.7-16.7-57.8-.5-57.1 15.7-56.4 31.1-66.8 43.5-58.1Z" transform="translate(100 100)"/></svg>`,
  dots: (c) =>
    `<svg viewBox="0 0 120 120">${Array.from({ length: 36 }, (_, i) => `<circle cx="${10 + (i % 6) * 20}" cy="${10 + Math.floor(i / 6) * 20}" r="2.6" fill="${c}"/>`).join('')}</svg>`,
  ring: (c) =>
    `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="none" stroke="${c}" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round"/><circle cx="100" cy="100" r="62" fill="none" stroke="${c}" stroke-width="2.5"/></svg>`,
  sparkle: (c) =>
    `<svg viewBox="0 0 120 120"><g stroke="${c}" stroke-width="6" stroke-linecap="round"><path d="M30 14v32M14 30h32"/><path d="M86 62v22M75 73h22"/><path d="M40 88v14M33 95h14"/></g></svg>`,
  arc: (c) =>
    `<svg viewBox="0 0 200 200"><path d="M10 190A180 180 0 0 1 190 10" fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round"/></svg>`,
  blob2: (c) =>
    `<svg viewBox="0 0 200 200"><path fill="${c}" d="M52.3-61.6C66.2-50.4 75.3-32.9 77.9-14.8 80.5 3.3 76.6 22 66.6 36.4 56.6 50.8 40.5 60.9 22.9 67.4 5.3 73.9-13.8 76.8-31.6 71.3-49.4 65.8-65.9 51.9-73.3 34.4-80.7 16.9-79 .8-73.5-14.9-68-30.6-58.7-45.9-45.2-57.3-31.7-68.7-15.8-76.2 1.7-78.2 19.2-80.2 38.4-72.8 52.3-61.6Z" transform="translate(100 100)"/></svg>`,
  circle: (c) => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="${c}"/></svg>`,
  half: (c) => `<svg viewBox="0 0 200 100"><path d="M0 100a100 100 0 0 1 200 0Z" fill="${c}"/></svg>`,
  pcb: (c) =>
    `<svg viewBox="0 0 240 160"><g fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 30h70l30 30h60l30-30h30"/><path d="M10 80h40l20 20h90l40 40"/><path d="M110 60v-40h50"/></g><g fill="${c}"><circle cx="230" cy="30" r="8"/><circle cx="200" cy="140" r="8"/><circle cx="160" cy="20" r="8"/><circle cx="10" cy="30" r="6"/><circle cx="10" cy="80" r="6"/></g></svg>`,
  // Routage de PCB : motif de 240 × 240 px répété sur toute la section (pistes à 45°, vias, pastilles)
  routing: (c) =>
    `<svg width="100%" height="100%"><defs><pattern id="deco-routing" width="240" height="240" patternUnits="userSpaceOnUse"><g fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M0 40H60l30 30h60l30-30h60"/><path d="M200 0v90l20 20v60l-20 20v50"/><path d="M0 150h40l30-30h50"/><path d="M120 240v-40l30-30h20"/><path d="M0 210h30"/><path d="M90 70v40"/><circle cx="120" cy="120" r="5"/><circle cx="170" cy="170" r="5"/><circle cx="30" cy="210" r="5"/><circle cx="90" cy="110" r="5"/></g><g fill="${c}"><rect x="138" y="95" width="16" height="10" rx="2"/><rect x="138" y="135" width="16" height="10" rx="2"/><circle cx="60" cy="40" r="3"/><circle cx="220" cy="140" r="3"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#deco-routing)"/></svg>`,
  star: (c) => `<svg viewBox="0 0 100 100"><path d="M50 0C53 30 70 47 100 50 70 53 53 70 50 100 47 70 30 53 0 50 30 47 47 30 50 0Z" fill="${c}"/></svg>`,
};

// Sections et leurs formes
const DECOR = {
  '#about': [
    { shape: 'blob', color: Y, top: '-8rem', right: '-10rem', size: '34rem', rotate: 20, opacity: 0.32, float: true },
    { shape: 'dots', color: G, bottom: '6%', left: '2%', size: '8rem', opacity: 0.16 },
    { shape: 'ring', color: G, top: '38%', right: '-5rem', size: '14rem', opacity: 0.12 },
    { shape: 'sparkle', color: Y, top: '7rem', left: '64%', size: '4.5rem', opacity: 0.9 },
    { shape: 'blob2', color: G, bottom: '-9rem', left: '-10rem', size: '26rem', rotate: 40, opacity: 0.07, float: true },
    { shape: 'pcb', color: G, bottom: '2rem', left: '22%', size: '12rem', opacity: 0.12 },
    { shape: 'star', color: Y, top: '52%', left: '34%', size: '2.2rem', opacity: 0.85 },
    { shape: 'circle', color: Y, top: '24%', left: '1.5%', size: '3rem', opacity: 0.7 },
  ],
  '#experience': [
    { shape: 'blob', color: OLIVE, top: '-12rem', left: '-12rem', size: '36rem', rotate: -15, opacity: 0.55, float: true },
    { shape: 'arc', color: Y, bottom: '-4rem', right: '-4rem', size: '16rem', rotate: 180, opacity: 0.16 },
    { shape: 'dots', color: CREAM, bottom: '8%', left: '3%', size: '7rem', opacity: 0.1 },
    { shape: 'pcb', color: Y, top: '9%', right: '4%', size: '14rem', opacity: 0.14 },
    { shape: 'ring', color: Y, top: '64%', left: '35.5%', size: '6rem', opacity: 0.18 },
    { shape: 'star', color: Y, top: '20%', left: '36%', size: '1.8rem', opacity: 0.7 },
    { shape: 'circle', color: OLIVE, bottom: '-5rem', left: '40%', size: '14rem', opacity: 0.45 },
  ],
  '#projects': [
    { shape: 'blob', color: G, top: '-6rem', right: '-8rem', size: '26rem', rotate: 60, opacity: 0.08, float: true },
    { shape: 'dots', color: G, top: '3rem', left: '38%', size: '6rem', opacity: 0.14 },
    { shape: 'half', color: Y, top: '11rem', left: '-3rem', size: '10rem', rotate: 90, opacity: 0.35 },
    { shape: 'star', color: Y, top: '4rem', right: '34%', size: '2.4rem', opacity: 0.85 },
    { shape: 'pcb', color: G, top: '10rem', right: '3%', size: '11rem', opacity: 0.12 },
  ],
  '#more-projects': [
    // grosses formes de couleur derrière les cartes (comme la tache olive de Stage)
    { shape: 'blob', color: Y, top: '12%', left: '-14rem', size: '44rem', rotate: -30, opacity: 0.55, float: true },
    { shape: 'blob2', color: G, top: '38%', right: '-16rem', size: '46rem', rotate: -20, opacity: 0.24, float: true },
    { shape: 'circle', color: Y, top: '66%', left: '30%', size: '30rem', opacity: 0.45 },
    { shape: 'blob', color: G, bottom: '-12rem', left: '-10rem', size: '38rem', rotate: 50, opacity: 0.22, float: true },
    // quelques morceaux de routage qui dépassent derrière les cartes
    { shape: 'pcb', color: G, top: '16%', left: '28%', size: '22rem', opacity: 0.16 },
    { shape: 'pcb', color: G, top: '52%', right: '4%', size: '20rem', rotate: 180, opacity: 0.16 },
    { shape: 'pcb', color: G, bottom: '6%', left: '2%', size: '18rem', opacity: 0.14 },
    // petits détails en haut, près du titre
    { shape: 'ring', color: Y, top: '2rem', right: '4%', size: '9rem', opacity: 0.5 },
    { shape: 'sparkle', color: G, top: '3.5rem', left: '36%', size: '4rem', opacity: 0.35 },
    { shape: 'star', color: Y, top: '46%', right: '1.2%', size: '2rem', opacity: 0.85 },
  ],
  '#parcours': [
    { shape: 'arc', color: G, top: '-3rem', left: '-3rem', size: '12rem', opacity: 0.1 },
    { shape: 'sparkle', color: Y, top: '4.5rem', right: '22%', size: '4rem', opacity: 0.9 },
    { shape: 'dots', color: G, bottom: '3%', left: '42%', size: '7rem', opacity: 0.12 },
    { shape: 'pcb', color: G, top: '6rem', right: '3%', size: '12rem', opacity: 0.1 },
    { shape: 'half', color: Y, bottom: '-1rem', right: '8%', size: '12rem', opacity: 0.25 },
    { shape: 'star', color: Y, top: '15rem', left: '6%', size: '2rem', opacity: 0.8 },
  ],
  '#contact': [
    { shape: 'blob', color: OLIVE, bottom: '-14rem', right: '-12rem', size: '40rem', rotate: 35, opacity: 0.5, float: true },
    { shape: 'ring', color: Y, top: '4rem', left: '6%', size: '10rem', opacity: 0.22 },
    { shape: 'dots', color: CREAM, top: '30%', left: '-1rem', size: '7rem', opacity: 0.09 },
    { shape: 'star', color: Y, top: '7rem', right: '20%', size: '2.4rem', opacity: 0.8 },
    { shape: 'pcb', color: Y, top: '28rem', left: '4%', size: '13rem', opacity: 0.12 },
    { shape: 'circle', color: OLIVE, top: '-5rem', right: '30%', size: '12rem', opacity: 0.4 },
    { shape: 'ring', color: CREAM, bottom: '30%', right: '3%', size: '9rem', opacity: 0.08 },
  ],
  '#posters': [
    { shape: 'blob2', color: OLIVE, top: '-10rem', right: '-8rem', size: '26rem', rotate: 15, opacity: 0.5, float: true },
    { shape: 'sparkle', color: Y, top: '3rem', left: '40%', size: '4rem', opacity: 0.8 },
    { shape: 'pcb', color: Y, top: '2rem', right: '24%', size: '10rem', opacity: 0.14 },
  ],
};

function layerHTML(items) {
  return items
    .map((d) => {
      const pos = ['top', 'right', 'bottom', 'left']
        .filter((k) => d[k] != null)
        .map((k) => `${k}:${d[k]}`)
        .join(';');
      const style = d.cover
        ? `opacity:${d.opacity ?? 1}`
        : `${pos};width:${d.size};opacity:${d.opacity ?? 1};--rot:${d.rotate || 0}deg`;
      return `<span class="deco${d.float ? ' deco--float' : ''}${d.cover ? ' deco--cover' : ''}" style="${style}">${SHAPES[d.shape]?.(d.color) || ''}</span>`;
    })
    .join('');
}

export function initDeco() {
  for (const [sel, items] of Object.entries(DECOR)) {
    const section = document.querySelector(sel);
    if (!section) continue;
    const layer = document.createElement('div');
    layer.className = 'deco-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = layerHTML(items);
    section.classList.add('has-deco');
    const ensure = () => {
      if (!layer.isConnected) section.prepend(layer); // la section a été redessinée
    };
    ensure();
    new MutationObserver(ensure).observe(section, { childList: true });
  }
}
