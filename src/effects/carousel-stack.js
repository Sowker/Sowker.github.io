// Carrousel « pile de tableaux », piloté par les flèches sous l'image (et ← → au clavier).
//
// Les images sont empilées comme des tableaux posés les uns sur les autres.
// - Flèche SUIVANTE : le tableau du dessus s'envole à gauche, puis repasse sous la pile ;
//   les tableaux en dessous remontent d'un cran.
// - Flèche PRÉCÉDENTE : le tableau du fond revient depuis la gauche et se pose sur le dessus.
// Au repos, les 2 tableaux suivants dépassent légèrement derrière (décalés, tournés, plus sombres).
//
// Une même pile peut exister en plusieurs copies (mur, plafond, sol de la salle 3D) :
// toutes les copies bougent ensemble pour rester synchronisées.
//
// Les vidéos ont des contrôles et sont mises en pause au changement de média ou pendant le scroll.

import { gsap } from 'gsap';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUR = reduceMotion ? 0 : 1; // multiplicateur des durées

// Pose d'un tableau selon sa profondeur dans la pile (0 = dessus).
const POSES = [
  { x: '0%', y: '0%', rotation: 0, scale: 1, '--shade': 0, autoAlpha: 1 },
  { x: '2.2%', y: '1.6%', rotation: 2.2, scale: 0.97, '--shade': 0.45, autoAlpha: 1 },
  { x: '-1.8%', y: '3%', rotation: -2.6, scale: 0.94, '--shade': 0.65, autoAlpha: 1 },
];
// Au-delà de 3 tableaux : cachés derrière le troisième
const HIDDEN = { ...POSES[2], autoAlpha: 0 };
const poseFor = (depth) => POSES[depth] ?? HIDDEN;

// Pose « hors champ », à gauche : là où part le tableau suivant et d'où revient le précédent.
const OFF = { x: -118, y: -10, rotation: -16 };
// Pose intermédiaire : p = 0 (en place) → p = -1 (hors champ à gauche)
const offPose = (p) => ({ x: `${-p * OFF.x}%`, y: `${-p * OFF.y}%`, rotation: -p * OFF.rotation });

const depthOf = (j, top, n) => (j - top + n) % n;

const slidesOf = (c) => [...c.querySelectorAll('.carousel-slide')];

function updateUI(c, k) {
  c.dataset.index = k;
  c.querySelector('.carousel-current').textContent = k + 1;
  c.querySelectorAll('.carousel-dot').forEach((d, j) => d.classList.toggle('is-active', j === k));
}

/** Place les tableaux sans animation (au chargement). */
export function initStack(carousels, top = 0) {
  carousels.forEach((c) => {
    const slides = slidesOf(c);
    const n = slides.length;
    slides.forEach((s, j) => {
      const d = depthOf(j, top, n);
      gsap.set(s, { ...poseFor(d), zIndex: n - d });
    });
    updateUI(c, top);
  });
}

/**
 * Passe à l'image `target` dans toutes les copies.
 * @param {HTMLElement[]} carousels  copies du même carrousel
 * @param {number} target            index visé (boucle automatiquement)
 * @param {1|-1} dir                 1 = suivante (part à gauche), -1 = précédente (revient de la gauche)
 */
export function goTo(carousels, target, dir) {
  carousels.forEach((c) => {
    const slides = slidesOf(c);
    const n = slides.length;
    const from = +c.dataset.index;
    const k = ((target % n) + n) % n;
    if (k === from) return;

    slides[from].querySelectorAll('video').forEach((video) => video.pause());
    const moving = dir > 0 ? from : k; // tableau qui vole
    // Clics rapides : on termine net l'animation en cours avant de lancer la suivante
    gsap.killTweensOf(slides);
    slides.forEach((s, j) => {
      const d = depthOf(j, from, n);
      gsap.set(s, { ...poseFor(d), zIndex: n - d });
    });

    if (dir > 0) {
      // Le tableau du dessus s'envole à gauche puis repasse au fond de la pile
      const out = slides[from];
      const back = depthOf(from, k, n);
      gsap
        .timeline()
        .set(out, { zIndex: n + 1 })
        .to(out, { ...offPose(-1), '--shade': 0, duration: 0.5 * DUR, ease: 'power2.in' })
        .set(out, { ...poseFor(back), zIndex: n - back });
    } else {
      // Le tableau visé revient depuis la gauche et se pose sur le dessus
      const inc = slides[k];
      gsap
        .timeline()
        .set(inc, { ...offPose(-1), '--shade': 0, scale: 1, autoAlpha: 1, zIndex: n + 1 })
        .to(inc, { ...POSES[0], duration: 0.55 * DUR, ease: 'power3.out' })
        .set(inc, { zIndex: n });
    }

    // Les autres tableaux prennent leur nouvelle place dans la pile
    slides.forEach((s, j) => {
      if (j === moving) return;
      const d = depthOf(j, k, n);
      gsap.set(s, { zIndex: n - d });
      gsap.to(s, { ...poseFor(d), duration: 0.6 * DUR, delay: dir > 0 ? 0.1 * DUR : 0, ease: 'power3.out' });
    });

    updateUI(c, k);
  });
}

/**
 * Flèches du clavier (← précédente, → suivante) quand le carrousel a le focus.
 * @param {HTMLElement} surface
 * @param {() => HTMLElement[]} getCarousels  renvoie les copies du carrousel (la 1re = celle du mur)
 */
export function attachKeys(surface, getCarousels) {
  surface.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const carousels = getCarousels();
    const top = +carousels[0].dataset.index;
    if (e.key === 'ArrowRight') goTo(carousels, top + 1, 1);
    else goTo(carousels, top - 1, -1);
  });
}
