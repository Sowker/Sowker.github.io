// Écran de chargement (HTML et styles directement dans index.html pour s'afficher tout de suite).
//
// - Attend ce qui change l'aspect de la première page : les polices et les images (évènement load).
//   Three.js n'en fait pas partie : il se charge plus tard, à l'approche des modèles 3D.
// - La barre avance en douceur vers la progression réelle (sans jamais atteindre 100 % avant la fin).
// - Reste au moins MIN_MS (pas de flash sur une connexion rapide), au plus MAX_MS (jamais bloquant).
// - Pendant le chargement, le scroll est bloqué (classe `is-loading` sur <html>, Lenis arrêté).
// - En sortant : le contenu s'efface, l'écran remonte, et le nom du hero monte en place (hero.css).

import { ScrollTrigger } from 'gsap/ScrollTrigger';

const MIN_MS = 700;
const MAX_MS = 6000;

/** @param {{ lenis?: import('lenis').default | null, ready?: Promise<unknown>[] }} options */
export function initLoader({ lenis = null, ready = [] } = {}) {
  const loader = document.getElementById('loader');
  const html = document.documentElement;
  if (!loader) {
    html.classList.remove('is-loading');
    return;
  }
  lenis?.stop();

  const bar = loader.querySelector('.loader-bar span');
  const value = loader.querySelector('.loader-value');
  const start = performance.now();

  // Tâches attendues : polices, chargement page et préchargement du Collector 3D
  const tasks = [
    document.fonts?.ready ?? Promise.resolve(),
    document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => addEventListener('load', r, { once: true })),
    ...ready.map((p) => Promise.resolve(p).catch(() => {})),
  ];
  let done = 0;
  tasks.forEach((t) => t.then(() => done++));
  const timeout = setTimeout(() => (done = tasks.length), MAX_MS); // filet de sécurité

  // Reprend la barre lancée par le petit script de index.html (progression pendant le téléchargement du JS)
  const early = window.__loader;
  if (early) early.on = false;
  let shown = early?.p ?? 0; // progression affichée (0..1)
  let finished = false;
  const tick = () => {
    // Cible : on démarre à 15 %, chaque tâche terminée rapproche de 100 % (plafond 90 % avant la fin)
    const all = done >= tasks.length;
    const target = all ? 1 : Math.max(shown, Math.min(0.9, 0.15 + (0.85 * done) / tasks.length));
    shown += (target - shown) * (all ? 0.18 : 0.06);
    if (all && 1 - shown < 0.005) shown = 1;
    bar.style.setProperty('--p', shown.toFixed(3));
    value.textContent = Math.round(shown * 100);
    if (shown === 1 && performance.now() - start >= MIN_MS) finish();
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(timeout);
    loader.classList.add('is-done');
    loader.setAttribute('aria-hidden', 'true');
    html.classList.remove('is-loading'); // le hero monte en place (transition dans hero.css)
    lenis?.start();
    ScrollTrigger.refresh(); // polices chargées : les hauteurs ont pu changer
    // Retiré de la page une fois l'animation de sortie terminée
    loader.addEventListener('transitionend', (e) => e.target === loader && loader.remove());
    setTimeout(() => loader.remove(), 2000);
  }
}
