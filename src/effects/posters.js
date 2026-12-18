// Section « Mes créations » : titre, puis mur de photos de tailles différentes, imbriquées sur une grille de
// 16 × 10 qui remplit l'écran.
// Contenu et placement : src/data/posters.js. Un clic sur un écran ouvre l'affiche en grand
// (← → pour passer d'une affiche à l'autre, Échap ou clic à côté pour fermer).

import { esc } from '../utils/esc.js';
import { UI } from '../i18n.js';

const ARROW = (d) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/**
 * @param {HTMLElement} container
 * @param {{ src?: string|null, title: string, x: number, y: number, w: number, h: number, featured?: boolean, fit?: 'cover', bg?: string }[]} list
 * @param {'fr'|'en'} lang
 * @param {{ lenis?: import('lenis').default | null }} options
 */
export function renderPosters(container, list, lang = 'fr', { lenis = null } = {}) {
  const t = UI[lang].contact;
  container.setAttribute('aria-label', t.postersTitle);

  const items = list
    .map((p, i) => {
      const place = `grid-area: ${p.y + 1} / ${p.x + 1} / span ${p.h} / span ${p.w}`;
      const photo = p.src
        ? `<span class="wall-bg" style="${p.bg ? `background: ${esc(p.bg)}` : `background-image: url('${esc(p.src)}')`}" aria-hidden="true"></span>
          <button class="wall-photo" type="button" data-poster="${i}" aria-label="${esc(`${t.posterOpen} : ${p.title}`)}">
            <img src="${esc(p.src)}" alt="${esc(p.title)}" loading="lazy" decoding="async" />
          </button>`
        : '<span class="wall-photo is-off" aria-hidden="true"></span>';
      return `
      <li class="wall-item${p.featured ? ' is-featured' : ''}${p.fit === 'cover' ? ' is-cover' : ''}" style="${place}">
        ${photo}
      </li>`;
    })
    .join('');

  container.innerHTML = `
    <header class="posters-head">
      <h2 class="section-title"><span class="title-mark">${esc(t.postersTitle)}</span></h2>
      <p class="posters-text">${esc(t.postersText)}</p>
    </header>
    <ul class="photo-wall">${items}</ul>
    <dialog class="poster-viewer" aria-label="${esc(t.postersTitle)}">
      <figure class="poster-viewer-figure">
        <img class="poster-viewer-img" alt="" />
        <figcaption class="poster-viewer-caption"></figcaption>
      </figure>
      <button class="poster-viewer-btn poster-viewer-close" type="button" aria-label="${esc(t.posterClose)}">${ARROW('M6 6l12 12M18 6L6 18')}</button>
      <button class="poster-viewer-btn poster-viewer-prev" type="button" aria-label="${esc(t.posterPrev)}">${ARROW('M19 12H5M11 6l-6 6 6 6')}</button>
      <button class="poster-viewer-btn poster-viewer-next" type="button" aria-label="${esc(t.posterNext)}">${ARROW('M5 12h14M13 6l6 6-6 6')}</button>
    </dialog>`;

  // ── Affiche en grand ──
  const shown = list.map((p, i) => ({ ...p, i })).filter((p) => p.src);
  const dialog = container.querySelector('.poster-viewer');
  const img = dialog.querySelector('.poster-viewer-img');
  const caption = dialog.querySelector('.poster-viewer-caption');
  let current = 0; // index dans `shown`

  const show = (k) => {
    current = (k + shown.length) % shown.length;
    const p = shown[current];
    img.src = p.src;
    img.alt = p.title;
    caption.textContent = p.title;
  };

  container.querySelector('.photo-wall').addEventListener('click', (e) => {
    const btn = e.target.closest('.wall-photo[data-poster]');
    if (!btn) return;
    show(shown.findIndex((p) => p.i === +btn.dataset.poster));
    dialog.showModal();
    lenis?.stop(); // la page ne défile plus derrière
  });

  dialog.addEventListener('close', () => lenis?.start());
  dialog.querySelector('.poster-viewer-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.poster-viewer-prev').addEventListener('click', () => show(current - 1));
  dialog.querySelector('.poster-viewer-next').addEventListener('click', () => show(current + 1));
  // Clic à côté de l'affiche (sur le fond) : fermer
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
}
