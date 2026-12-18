// Aimant entre les grandes vues de la page (comme celui des scènes de projets, voir gallery-fold.js).
//
// Chaque vue a une « zone de repos » : les positions de scroll où son contenu est bien cadré.
// - section épinglée (Stage, salle des projets, Autres projets, Parcours) : toute la durée de
//   l'épinglage (on y défile librement, l'animation suit le scroll) ;
// - section qui tient dans l'écran (accueil, À propos, mur d'affiches) : la position où elle est
//   centrée à l'écran ;
// - section plus haute que l'écran (Contact avec le CV) : de son haut à son bas, défilement libre.
// Quand un geste s'arrête ENTRE deux zones, la page se cale sur l'une des deux : celle vers
// laquelle on allait si on a dépassé `threshold` de l'écart, sinon on revient.
// Dans une zone de repos, l'aimant ne fait rien (la salle des projets garde son propre aimant).
//
// Désactivé sur écran tactile et si l'utilisateur préfère moins d'animations.

import { ScrollTrigger } from 'gsap/ScrollTrigger';

const MAGNET = {
  threshold: 0.2, // part de l'écart à parcourir (dans le sens du geste) pour passer à la vue suivante
  wheelIdle: 110, // ms sans molette = fin du geste
  scrollIdle: 140, // ms sans défilement = fin du geste (clavier, barre de défilement)
  duration: 0.8, // s : durée du recalage
};

/**
 * @param {(Element|null)[]} sections sections NON épinglées à cadrer (les épinglées sont trouvées seules)
 * @param {{ lenis?: import('lenis').default | null }} options
 */
export function initSectionMagnet(sections, { lenis } = {}) {
  if (
    matchMedia('(pointer: coarse), (max-width: 800px)').matches ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;

  /** @type {[number, number][]} zones de repos [début, fin], triées */
  let zones = [];

  const measure = () => {
    const vh = innerHeight;
    const max = ScrollTrigger.maxScroll(window);
    const clamp = (y) => Math.max(0, Math.min(max, y));
    const list = ScrollTrigger.getAll()
      .filter((st) => st.pin && st.end > st.start)
      .map((st) => [st.start, st.end]);
    for (const el of sections) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const top = r.top + window.scrollY;
      if (r.height <= vh + 1) {
        const c = top - (vh - r.height) / 2;
        list.push([c, c]);
      } else list.push([top, top + r.height - vh]);
    }
    zones = list.map(([a, b]) => [clamp(a), clamp(b)]).sort((x, y) => x[0] - y[0]);
  };
  ScrollTrigger.addEventListener('refresh', measure);
  measure();

  const settle = (T, from) => {
    const dir = Math.sign(T - from);
    let lo = null; // fin de la zone juste au-dessus
    let hi = null; // début de la zone juste en dessous
    for (const [a, b] of zones) {
      if (T >= a - 1 && T <= b + 1) return; // déjà dans une vue : rien à faire
      if (b < T) lo = lo === null ? b : Math.max(lo, b);
      else if (a > T && hi === null) hi = a;
    }
    let target;
    if (lo === null) target = hi;
    else if (hi === null) target = lo;
    else {
      const p = (T - lo) / (hi - lo); // 0 = vue du dessus, 1 = vue du dessous
      if (dir > 0) target = p > MAGNET.threshold ? hi : lo;
      else if (dir < 0) target = p < 1 - MAGNET.threshold ? lo : hi;
      else target = p < 0.5 ? lo : hi;
    }
    if (target === null || Math.abs(target - window.scrollY) < 1) return;
    if (lenis) lenis.scrollTo(target, { duration: MAGNET.duration });
    else window.scrollTo({ top: target, behavior: 'smooth' });
  };

  let restY = window.scrollY; // position au repos (avant le geste en cours)
  let gestureFrom = null; // position au début du geste en cours

  // Molette (avec Lenis) : on vise depuis la position où la glisse va s'arrêter
  let wheelTimer = 0;
  lenis?.on('virtual-scroll', ({ event }) => {
    if (event.type !== 'wheel') return;
    gestureFrom ??= restY;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      settle(lenis.targetScroll, gestureFrom);
      gestureFrom = null;
    }, MAGNET.wheelIdle);
  });

  // Clavier, barre de défilement, fin d'un recalage : quand le défilement s'arrête
  let scrollTimer = 0;
  window.addEventListener(
    'scroll',
    () => {
      gestureFrom ??= restY;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        if (lenis?.isScrolling === 'smooth') return; // une glisse ou un recalage Lenis est encore en cours
        settle(window.scrollY, gestureFrom ?? restY);
        gestureFrom = null;
        restY = window.scrollY;
      }, MAGNET.scrollIdle);
    },
    { passive: true },
  );
}
