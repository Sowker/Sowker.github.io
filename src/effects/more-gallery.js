// Section « Autres projets » : filtres par thème + grille de cartes.
// - En haut à droite, des boutons filtrent les projets par thème (« Tout » + un bouton par thème
//   présent dans src/data/more-projects.js). Les cartes se réorganisent avec une animation.
// - Chaque carte (blanche) : un visuel (illustration animée ou capture d'écran `cover`, sinon l'icône, sur
//   un fond clair à points, avec les premières technos en légende), le numéro et le thème, le titre, la ligne « ce que c'est », la description, les tags et le lien vers le
//   code (« Dépôt privé » s'il n'y en a pas). Grille de 3 colonnes (2 sur tablette, 1 sur téléphone).
// - Au clic sur une carte (ou sur son titre au clavier), une modale s'ouvre avec les visuels du
//   projet (images, vidéo), la description, les tags et le lien GitHub.

import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { esc } from '../utils/esc.js';
import { UI } from '../i18n.js';

gsap.registerPlugin(ScrollTrigger, Flip);

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Nombre de technos affichées en légende sur le visuel de la carte
const CAPTION_TAGS = 3;

const LINK_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const LOCK_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const CLOSE_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
const PREVIOUS_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
const NEXT_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';



function linkHTML(p, t) {
  return p.github
    ? `<a class="more-card-link" href="${esc(p.github)}" target="_blank" rel="noopener">${esc(t.sourceLabel)} ${LINK_ICON}</a>`
    : `<span class="more-card-link is-private">${LOCK_ICON} ${esc(t.privateRepo)}</span>`;
}

// Haut de la carte : illustration / capture (`cover`), sinon l'icône du projet (`image`)
function coverHTML(p) {
  if (p.cover) {
    const photo = !/\.svg$/i.test(p.cover); // capture d'écran : remplit tout le cadre
    return `<img class="more-card-cover${photo ? ' is-photo' : ''}" src="${esc(p.cover)}" alt="" loading="lazy" />`;
  }
  return p.image ? `<img class="more-card-icon" src="${esc(p.image)}" alt="" loading="lazy" />` : '';
}

function cardHTML(p, i, lang = 'fr') {
  const t = UI[lang].more;
  const caption = (p.tags || []).slice(0, CAPTION_TAGS).join(' · ');
  return `
    <article class="more-card${p.cover && !/\.svg$/i.test(p.cover) ? ' has-photo' : ''}" data-i="${i}" data-theme="${esc(p.theme || '')}" style="--c:${esc(p.color || 'var(--bg-soft)')}">
      <div class="more-card-visual" aria-hidden="true">
        ${caption ? `<span class="more-card-caption">${esc(caption)}</span>` : ''}
        ${coverHTML(p)}
        <span class="more-card-arrow" aria-hidden="true">${LINK_ICON}</span>
      </div>
      <div class="more-card-body">
        <span class="more-card-num" aria-hidden="true">${String(i + 1).padStart(2, '0')} · ${esc(p.themeLabel || '')}</span>
        <h3 class="more-card-title">
          <button class="more-card-open" type="button" aria-haspopup="dialog" aria-label="${esc(t.openAria(p.title))}">${esc(p.title)}</button>
        </h3>
        ${p.kind ? `<p class="more-card-kind">${esc(p.kind)}</p>` : ''}
        ${p.description ? `<p class="more-card-desc">${esc(p.description)}</p>` : ''}
        ${p.tags?.length ? `<ul class="more-card-tags">${p.tags.map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>` : ''}
        <div class="more-card-foot">${linkHTML(p, t)}</div>
      </div>
    </article>`;
}

function createModal(lang = 'fr') {
  const t = UI[lang].more;
  const modal = document.createElement('div');
  modal.className = 'bento-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="bento-modal-backdrop"></div>
    <div class="bento-modal-card" tabindex="-1">
      <button class="bento-modal-close" type="button" aria-label="${esc(t.closeAria)}">${CLOSE_ICON}</button>
      <div class="bento-modal-media"></div>
      <div class="bento-modal-body">
        <p class="bento-modal-kind"></p>
        <div class="bento-modal-head">
          <h3 class="bento-modal-title"></h3>
        </div>
        <p class="bento-modal-desc"></p>
        <ul class="bento-tags"></ul>
        <a class="bento-github" target="_blank" rel="noopener">${esc(t.githubLabel)}</a>
      </div>
    </div>`;
  document.body.appendChild(modal);
  return modal;
}

// Filtres : « Tout » + un bouton par thème présent (dans l'ordre d'apparition des projets)
function filtersHTML(projects, lang = 'fr', active = 'all') {
  const t = UI[lang].more;
  const seen = new Map();
  projects.forEach((p) => p.theme && !seen.has(p.theme) && seen.set(p.theme, p));
  const btn = (key, label, color) =>
    `<button class="more-filter${key === active ? ' is-active' : ''}" type="button" data-filter="${esc(key)}" aria-pressed="${key === active}"${color ? ` style="--c:${esc(color)}"` : ''}>${esc(label)}</button>`;
  return `<div class="more-filters" role="group" aria-label="${esc(t.filtersAria)}">${[
    btn('all', t.filterAll),
    ...[...seen].map(([key, p]) => btn(key, p.themeLabel || key, p.color)),
  ].join('')}</div>`;
}

const galleryState = new WeakMap();

export function updateMoreGallery(container, projects, lang = 'fr') {
  const state = galleryState.get(container);
  if (!state) return;
  state.projects = projects;
  state.lang = lang;
  const t = UI[lang].more;

  container.querySelectorAll('.more-card').forEach((card) => {
    const p = projects[Number(card.dataset.i)];
    if (!p) return;
    const open = card.querySelector('.more-card-open');
    open.textContent = p.title;
    open.setAttribute('aria-label', t.openAria(p.title));
    const kind = card.querySelector('.more-card-kind');
    if (kind) kind.textContent = p.kind || '';
    const desc = card.querySelector('.more-card-desc');
    if (desc) desc.textContent = p.description || '';
    const tags = card.querySelector('.more-card-tags');
    if (tags) tags.innerHTML = (p.tags || []).map((tag) => `<li>${esc(tag)}</li>`).join('');
    const num = card.querySelector('.more-card-num');
    if (num) num.textContent = `${String(Number(card.dataset.i) + 1).padStart(2, '0')} · ${p.themeLabel || ''}`;
    const caption = card.querySelector('.more-card-caption');
    if (caption) caption.textContent = (p.tags || []).slice(0, CAPTION_TAGS).join(' · ');
    card.querySelector('.more-card-foot').innerHTML = linkHTML(p, t);
  });

  state.renderFilters();

  state.closeBtn.setAttribute('aria-label', t.closeAria);
  state.galleryPrevBtn?.setAttribute('aria-label', t.previousImageAria);
  state.galleryNextBtn?.setAttribute('aria-label', t.nextImageAria);
  if (state.galleryCount && state.galleryItems.length > 1) {
    state.galleryCount.setAttribute('aria-label', t.galleryPosition(state.galleryIndex + 1, state.galleryItems.length));
  }
  state.githubEl.textContent = t.githubLabel;
}

export function initMoreGallery(container, projects, lang = 'fr') {
  container.innerHTML = projects.map((p, i) => cardHTML(p, i, lang)).join('');
  const cards = [...container.querySelectorAll('.more-card')];

  const aside = container.closest('.more')?.querySelector('.more-aside');

  // ── Modale centrée au clic sur une vignette ──
  const modal = createModal(lang);
  const card = modal.querySelector('.bento-modal-card');
  const media = modal.querySelector('.bento-modal-media');
  const titleEl = modal.querySelector('.bento-modal-title');
  const kindEl = modal.querySelector('.bento-modal-kind');
  const descEl = modal.querySelector('.bento-modal-desc');
  const tagsEl = modal.querySelector('.bento-tags');
  const githubEl = modal.querySelector('.bento-github');
  const closeBtn = modal.querySelector('.bento-modal-close');
  let lastTrigger = null;

  const state = {
    projects,
    lang,
    closeBtn,
    githubEl,
    galleryItems: [],
    galleryIndex: 0,
    galleryVisual: null,
    galleryCount: null,
    galleryPrevBtn: null,
    galleryNextBtn: null,
  };
  galleryState.set(container, state);

  const galleryVisualHTML = (item) =>
    item.type === 'video'
      ? `<video class="bento-modal-gallery-visual bento-modal-gallery-video" src="${esc(item.src)}"${item.poster ? ` poster="${esc(item.poster)}"` : ''} controls preload="metadata" playsinline aria-label="${esc(item.alt)}"></video>`
      : `<img class="bento-modal-gallery-visual bento-modal-gallery-img" src="${esc(item.src)}" alt="${esc(item.alt)}" />`;

  const renderGalleryItem = () => {
    const item = state.galleryItems[state.galleryIndex];
    let gallery = media.querySelector('.bento-modal-gallery');
    if (!gallery) {
      const total = state.galleryItems.length;
      const controls =
        total > 1
          ? `<button class="bento-modal-gallery-nav bento-modal-gallery-prev" type="button" data-gallery-step="-1" aria-label="${esc(UI[state.lang].more.previousImageAria)}">${PREVIOUS_ICON}</button>
             <button class="bento-modal-gallery-nav bento-modal-gallery-next" type="button" data-gallery-step="1" aria-label="${esc(UI[state.lang].more.nextImageAria)}">${NEXT_ICON}</button>
             <span class="bento-modal-gallery-count" aria-live="polite"></span>`
          : '';
      media.innerHTML = `<div class="bento-modal-gallery" data-media-type="${item.type}">${galleryVisualHTML(item)}${controls}</div>`;
      gallery = media.querySelector('.bento-modal-gallery');
    } else {
      const currentVisual = gallery.querySelector('.bento-modal-gallery-visual');
      if (currentVisual.tagName === 'VIDEO') currentVisual.pause();
      currentVisual.outerHTML = galleryVisualHTML(item);
      gallery.dataset.mediaType = item.type;
    }

    state.galleryVisual = gallery.querySelector('.bento-modal-gallery-visual');
    state.galleryCount = gallery.querySelector('.bento-modal-gallery-count');
    state.galleryPrevBtn = gallery.querySelector('.bento-modal-gallery-prev');
    state.galleryNextBtn = gallery.querySelector('.bento-modal-gallery-next');
    if (state.galleryCount) {
      const total = state.galleryItems.length;
      state.galleryCount.textContent = `${state.galleryIndex + 1} / ${total}`;
      state.galleryCount.setAttribute(
        'aria-label',
        UI[state.lang].more.galleryPosition(state.galleryIndex + 1, total),
      );
    }
  };

  const showGalleryItem = (index) => {
    const total = state.galleryItems.length;
    if (total < 2) return;
    state.galleryIndex = (index + total) % total;
    renderGalleryItem();
  };

  const openModal = (project, trigger) => {
    lastTrigger = trigger;
    const t = UI[state.lang].more;
    modal.style.setProperty('--c', project.color || 'var(--bg-soft)');
    state.galleryItems = (project.images || []).map((src, i) => ({
      type: 'image',
      src,
      alt: project.imageDescriptions?.[i] || `${project.title} — ${i + 1}`,
    }));
    if (project.video) {
      state.galleryItems.push({
        type: 'video',
        src: project.video,
        alt: project.videoDescription || project.title,
        poster: project.images?.[0],
      });
    }
    state.galleryIndex = 0;
    media.innerHTML = '';
    if (state.galleryItems.length) {
      renderGalleryItem();
    } else if (project.image) {
      media.innerHTML = `<img class="bento-modal-img" src="${esc(project.image)}" alt="${esc(project.title)}" />`;
    } else {
      media.innerHTML = `<span class="bento-modal-media-label">${esc(t.previewSoon)}</span>`;
    }
    titleEl.textContent = project.title;
    kindEl.textContent = project.kind || '';
    kindEl.hidden = !project.kind;
    descEl.textContent = project.description || '';
    tagsEl.innerHTML = (project.tags || []).map((t) => `<li>${esc(t)}</li>`).join('');
    if (project.github) {
      githubEl.href = project.github;
      githubEl.hidden = false;
    } else {
      githubEl.removeAttribute('href');
      githubEl.hidden = true;
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('has-bento-modal');
    closeBtn.focus();
  };

  media.addEventListener('click', (e) => {
    const button = e.target.closest('[data-gallery-step]');
    if (button) showGalleryItem(state.galleryIndex + Number(button.dataset.galleryStep));
  });

  const closeModal = () => {
    if (!modal.classList.contains('is-open')) return;
    if (state.galleryVisual?.tagName === 'VIDEO') state.galleryVisual.pause();
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('has-bento-modal');
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  // Clic n'importe où sur la carte (sauf le lien vers le code) : ouvre la modale
  container.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    const card = e.target.closest('.more-card');
    if (!card) return;
    const project = state.projects[Number(card.dataset.i)];
    if (project) openModal(project, card.querySelector('.more-card-open'));
  });
  closeBtn.addEventListener('click', closeModal);
  modal.querySelector('.bento-modal-backdrop').addEventListener('click', closeModal);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    else if (
      modal.classList.contains('is-open') &&
      state.galleryItems.length > 1 &&
      !e.target.closest('video, input, textarea, select, [contenteditable="true"]') &&
      (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
    ) {
      e.preventDefault();
      showGalleryItem(state.galleryIndex + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });

  // ── Filtres par thème ──
  let active = 'all';
  state.renderFilters = () => {
    aside?.querySelector('.more-filters')?.remove();
    aside?.insertAdjacentHTML('beforeend', filtersHTML(state.projects, state.lang, active));
  };
  state.renderFilters();

  let flip = null; // animation de filtre en cours
  const applyFilter = (key) => {
    if (key === active) return;
    active = key;
    aside.querySelectorAll('.more-filter').forEach((b) => {
      const on = b.dataset.filter === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on);
    });
    const show = (card) => key === 'all' || card.dataset.theme === key;
    const refresh = () => ScrollTrigger.refresh(); // la hauteur de la section change : les sections suivantes se recalent
    if (reduceMotion) {
      cards.forEach((card) => (card.hidden = !show(card)));
      refresh();
      return;
    }
    // Clic pendant une animation : on termine net la précédente
    flip?.progress(1);
    // Les cartes glissent vers leur nouvelle place ; celles qui sortent / entrent s'estompent
    const flipState = Flip.getState(cards, { props: 'opacity' });
    cards.forEach((card) => (card.hidden = !show(card)));
    // Pendant l'animation, les cartes sont en position absolue : sans hauteur fixée, la grille
    // s'effondrerait et la section suivante (Parcours) remonterait par-dessus les cartes.
    // On fige donc la grille à sa hauteur finale et on recale tout de suite les sections suivantes.
    container.style.height = `${container.offsetHeight}px`;
    refresh();
    flip = Flip.from(flipState, {
      duration: 0.55,
      ease: 'power3.inOut',
      absolute: true,
      nested: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.45, delay: 0.15 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.3 }),
      onComplete: () => {
        container.style.removeProperty('height');
        flip = null;
      },
    });
  };

  aside?.addEventListener('click', (e) => {
    const btn = e.target.closest('.more-filter');
    if (btn) applyFilter(btn.dataset.filter);
  });
}
