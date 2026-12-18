// Section projets : une seule « salle 3D », on passe de projet en projet en scrollant.
//
// Deux dispositions (option `layout`) :
// - 'box' (ordinateur, par défaut) : boîte en perspective à 5 faces. Fond plus petit, murs en
//   biseau à gauche (texte) et à droite (carrousel), modèle 3D au fond sous le projecteur.
//   Les faces sont découpées en trapèzes pour que leurs arêtes se rejoignent (voir layoutBox).
// - 'fold' (mobile, automatique) : plafond + mur + sol. Les murs en biseau seraient trop étroits
//   pour du texte sur un téléphone. Une colonne de projets (texte + carrousel) est copiée dans
//   les 3 panneaux : les projets montent du sol, passent sur le mur, puis partent au plafond.
//
// Principe commun :
// - Une colonne de panneaux (un par projet) par face, toutes déplacées du même montant.
// - La scène est épinglée ; le scroll pilote le déplacement (scrub).
// - Quand on arrête de scroller, la salle se cale sur le projet le plus proche (aimant).
// - Le carrousel « pile de tableaux » de chaque projet est synchronisé entre les 3 copies.
// - Le projecteur du mur s'éteint pendant le scroll et se rallume quand la salle est calée
//   sur un projet (classe `is-lit` sur la scène, transitions en CSS).
// - Un projet peut avoir un modèle 3D (`model`), affiché au fond de la boîte (ou, sur mobile,
//   dans le panneau en disposition « 3D en vedette »). La 3D n'est rendue que quand la salle est
//   calée sur ce projet. Pendant le défilement, on fait glisser à sa place une « photo » du modèle
//   (image plate prise une fois, voir snapshot() dans model-viewer.js) : le modèle reste visible
//   sans aucun rendu 3D, et la vraie 3D reprend le relais en fondu à l'arrêt.

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initStack, goTo, attachKeys } from './carousel-stack.js';
import { esc } from '../utils/esc.js';
import { UI } from '../i18n.js';

// Modèles 3D disponibles à la demande (évite de charger les modèles inutilisés au démarrage)
const MODEL_LOADERS = {
  rocket: () => import('./rocket-3d.js').then((m) => m.createRocketViewer),
  adr: () => import('./adr-3d.js').then((m) => m.createAdrViewer),
  robot: () => import('./robot-3d.js').then((m) => m.createRobotViewer),
};
// Interrupteur : false = aucun modèle 3D dans les projets (les champs `model` sont ignorés).
// Remets true pour les réafficher.
const SHOW_MODELS = true;
const hasModel = (p) => SHOW_MODELS && Boolean(MODEL_LOADERS[p.model]);
// Image fixe de chaque modèle (public/media/model-shots/<model>.webp), affichée tout de suite au
// chargement de la page, le temps que Three.js et le modèle arrivent. Remplacée ensuite par la
// photo prise en direct du modèle (takeShots) puis par la vraie 3D.
const shotImg = (p) =>
  hasModel(p) ? `<img class="model-shot-img" src="./media/model-shots/${esc(p.model)}.webp" alt="" decoding="async" />` : '';

gsap.registerPlugin(ScrollTrigger);

// Titre posé sur un rectangle jaune (style .title-mark dans base.css)
function titleMarked(title) {
  return `<span class="title-mark">${esc(title)}</span>`;
}

// Flèches sous le carrousel (traits simples, couleur du texte)
const arrowSVG = (d) =>
  `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW_LEFT = arrowSVG('M19 12H5M11 6l-6 6 6 6');
const ARROW_RIGHT = arrowSVG('M5 12h14M13 6l6 6-6 6');

function carouselHTML(p, i, lang = 'fr') {
  const n = p.media.length;
  const t = UI[lang].projects;
  return `
    <div class="carousel" data-index="0">
      <div class="carousel-viewport"${n > 1 ? ` tabindex="0" role="group" aria-roledescription="${esc(t.carouselRole)}" aria-label="${esc(t.carouselAria)}"` : ''}>
        <div class="carousel-stack">
          ${p.media
            .map(
              (m, j) => `
            <div class="carousel-slide${m.type === 'video' ? ' carousel-slide--video' : ''}" style="--c:${esc(m.color || 'var(--bg-soft)')}" aria-label="${esc(t.slideAria(j, n))}">
              ${m.src ? (m.type === 'video'
                ? `<video data-src="${esc(m.src)}" controls playsinline preload="metadata"${m.poster ? ` poster="${esc(m.poster)}"` : ''} aria-label="${esc(`${p.title} — ${m.label}`)}"></video>`
                : `<img src="${esc(m.src)}" alt="${esc(`${p.title} — ${m.label}`)}" loading="lazy" />`) : ''}
              <span>${esc(m.label)}</span>
            </div>`,
            )
            .join('')}
        </div>
      </div>
      <div class="carousel-footer">
        <div class="carousel-dots">
          ${p.media.map((_, j) => `<button class="carousel-dot" data-project="${i}" data-goto="${j}" aria-label="${esc(t.dotAria(j))}"></button>`).join('')}
        </div>
        ${n > 1 ? `<div class="carousel-arrows">
          <button class="carousel-arrow" type="button" data-project="${i}" data-step="-1" aria-label="${esc(t.prevAria)}">${ARROW_LEFT}</button>
          <button class="carousel-arrow" type="button" data-project="${i}" data-step="1" aria-label="${esc(t.nextAria)}">${ARROW_RIGHT}</button>
        </div>` : ''}
        <p class="carousel-count"><span class="carousel-current">1</span> / ${n}</p>
      </div>
    </div>`;
}

function panelHTML(p, i, lang = 'fr') {
  return `
    <article class="panel${hasModel(p) ? ' panel--model' : ''}" data-project="${i}" aria-label="${esc(p.title)}">
      <div class="panel-text">
        <div>
          <h3 class="panel-title">${titleMarked(p.title)}</h3>
        </div>
        <div>
          <p class="panel-subtitle">${esc(p.subtitle)}</p>
          ${p.description ? `<p class="panel-desc">${esc(p.description)}</p>` : ''}
          ${p.tags?.length ? `<ul class="panel-tags">${p.tags.map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>` : ''}
          ${p.year ? `<p class="panel-year">${esc(p.year)}</p>` : ''}
        </div>
      </div>
      ${carouselHTML(p, i, lang)}
      ${hasModel(p) ? `<div class="panel-model" data-model="${esc(p.model)}"><div class="model-shot">${shotImg(p)}</div></div>` : ''}
    </article>`;
}

function roomHTML(projects, lang = 'fr') {
  const strip = `<div class="fold-strip">${projects.map((p, i) => panelHTML(p, i, lang)).join('')}</div>`;
  // Les copies du plafond et du sol sont décoratives : `inert` les retire du clavier et des lecteurs d'écran.
  const fold = (pos) => `
    <div class="fold fold-${pos}"${pos === 'center' ? '' : ' aria-hidden="true" inert'}>
      <div class="fold-align"><div class="fold-content">${strip}</div></div>
    </div>`;
  return `
    <div class="scene">
      <div class="scene-stage">
        <div class="wrapper-3d">
          ${fold('top')}
          ${fold('center')}
          ${fold('bottom')}
        </div>
      </div>
    </div>`;
}

// ───────── Disposition « boîte » (5 faces) ─────────
function boxHTML(projects, lang = 'fr') {
  const strip = (cls, content) =>
    `<div class="box-strip">${projects
      .map((p, i) => `<div class="box-panel ${cls}" data-project="${i}">${content(p, i)}</div>`)
      .join('')}</div>`;
  const face = (pos, inner = '', a11y = false) => `
    <div class="box-face box-${pos}${pos === 'back' ? ' fold-center' : ''}"${a11y ? '' : ' aria-hidden="true"'}>
      ${inner ? `<div class="box-align"><div class="box-content">${inner}</div></div>` : ''}
    </div>`;
  const text = (p, i) => `
    <div class="panel-text">
      <div>
        <h3 class="panel-title">${titleMarked(p.title)}</h3>
      </div>
      <div>
        <p class="panel-subtitle">${esc(p.subtitle)}</p>
        ${p.description ? `<p class="panel-desc">${esc(p.description)}</p>` : ''}
        ${p.tags?.length ? `<ul class="panel-tags">${p.tags.map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>` : ''}
        ${p.year ? `<p class="panel-year">${esc(p.year)}</p>` : ''}
      </div>
    </div>`;
  return `
    <div class="scene scene--box">
      <div class="scene-stage">
        <div class="box-3d">
          ${face('top')}
          <div class="box-face box-bottom" aria-hidden="true"><div class="floor-shadow"></div></div>
          ${face('left', strip('box-panel--text', text), true)}
          ${face('right', strip('box-panel--media', (p, i) => carouselHTML(p, i, lang)), true)}
          <div class="box-face box-back fold-center" aria-hidden="true">
            ${
              projects.some(hasModel)
                ? `<div class="back-shots">
              <div class="back-strip">${projects.map((p, i) => `<div class="model-shot" data-project="${i}">${shotImg(p)}</div>`).join('')}</div>
            </div>`
                : ''
            }
          </div>
        </div>
      </div>
    </div>`;
}

// Réglages de la boîte (parts de l'écran et angles en degrés)
const BOX = {
  w: 0.34, // largeur du fond (part de la largeur de l'écran)
  h: 0.6, // hauteur du fond (part de la hauteur de l'écran)
  wallAngle: 58, // ouverture des murs gauche/droit : 90 = angle droit, plus petit = moins dur
  floorAngle: 68, // ouverture du plafond et du sol
  perspective: 0.95, // distance de la caméra (part de la largeur de l'écran) : plus grand = moins déformé
};

/**
 * Géométrie de la boîte, recalculée à chaque redimensionnement.
 * Chaque mur est un rectangle replié depuis un bord du fond (rotateY / rotateX). Comme les murs
 * ne sont pas à angle droit, mur et plafond ne partagent pas naturellement une arête : on calcule
 * leur droite d'intersection et on découpe chaque face en trapèze (clip-path) le long de celle-ci.
 * La profondeur Z est choisie pour que le bord avant des faces sorte de l'écran.
 */
function layoutBox(scene) {
  const stage = scene.querySelector('.scene-stage');
  const box = scene.querySelector('.box-3d');
  const vw = stage.clientWidth;
  const vh = stage.clientHeight;
  const rad = Math.PI / 180;
  const a = BOX.wallAngle * rad;
  const b = BOX.floorAngle * rad;
  const w = Math.round(vw * BOX.w);
  const h = Math.round(vh * BOX.h);
  const P = vw * BOX.perspective;

  // Plus petite profondeur Z (vers le visiteur) pour laquelle les bords avant sortent de l'écran
  const scale = (z) => P / (P - z);
  let Z = 0;
  while (Z < P * 0.9 && ((w / 2 + Z / Math.tan(a)) * scale(Z) < vw * 0.55 || (h / 2 + Z / Math.tan(b)) * scale(Z) < vh * 0.55)) Z += 4;

  const Dw = Z / Math.sin(a); // largeur des murs gauche/droit
  const Dc = Z / Math.sin(b); // profondeur du plafond et du sol
  const E = Z / Math.tan(b); // dépassement vertical des murs (jusqu'à l'arête avec plafond/sol)
  const F = Z / Math.tan(a); // dépassement horizontal du plafond/sol (jusqu'à l'arête avec les murs)
  const Hw = h + 2 * E;
  const Wc = w + 2 * F;
  // Partie des murs visible à l'écran (depuis l'arête du fond) : le contenu y est placé
  const half = vw * 0.5 * 0.96; // petite marge : le contenu ne touche pas le bord de l'écran
  const uVis = Math.min(Dw, (half * P - (w / 2) * P) / (P * Math.cos(a) + half * Math.sin(a)));

  box.style.cssText = `--box-w:${w}px; --box-h:${h}px; width:${w}px; height:${h}px; perspective:${P}px;`;
  const set = (pos, css, clip) => {
    const f = scene.querySelector(`.box-${pos}`);
    f.style.cssText = css + `clip-path: polygon(${clip});`;
    return f;
  };
  set('left', `width:${Dw}px; height:${Hw}px; right:100%; top:${-E}px; transform-origin:100% 50%; transform:rotateY(${BOX.wallAngle}deg);`,
    `0 0, ${Dw}px ${E}px, ${Dw}px ${E + h}px, 0 ${Hw}px`);
  set('right', `width:${Dw}px; height:${Hw}px; left:100%; top:${-E}px; transform-origin:0 50%; transform:rotateY(${-BOX.wallAngle}deg);`,
    `0 ${E}px, ${Dw}px 0, ${Dw}px ${Hw}px, 0 ${E + h}px`);
  set('top', `width:${Wc}px; height:${Dc}px; bottom:100%; left:${-F}px; transform-origin:50% 100%; transform:rotateX(${-BOX.floorAngle}deg);`,
    `0 0, ${Wc}px 0, ${F + w}px ${Dc}px, ${F}px ${Dc}px`);
  set('bottom', `width:${Wc}px; height:${Dc}px; top:100%; left:${-F}px; transform-origin:50% 0; transform:rotateX(${BOX.floorAngle}deg);`,
    `${F}px 0, ${F + w}px 0, ${Wc}px ${Dc}px, 0 ${Dc}px`);
  // Contenu des murs : aligné verticalement sur le fond, dans la partie visible (côté arête)
  scene.querySelector('.box-left .box-align').style.cssText = `top:${E}px; height:${h}px; left:auto; right:0; width:${uVis}px;`;
  scene.querySelector('.box-right .box-align').style.cssText = `top:${E}px; height:${h}px; left:0; width:${uVis}px;`;
}

/**
 * @param {HTMLElement} container
 * @param {Array} projects
 * @param {{ lenis?: import('lenis').default | null, layout?: 'box' | 'fold' }} options
 *   lenis : défilement fluide (l'aimant s'appuie dessus s'il est actif)
 */
export function updateGalleryFold(container, projects, lang = 'fr') {
  const t = UI[lang].projects;
  projects.forEach((p, i) => {
    container.querySelectorAll(`[data-project="${i}"]`).forEach((panel) => {
      if (panel.tagName === 'ARTICLE') panel.setAttribute('aria-label', p.title);
      const title = panel.querySelector('.panel-title');
      if (title) title.innerHTML = titleMarked(p.title);
      const sub = panel.querySelector('.panel-subtitle');
      if (sub) sub.textContent = p.subtitle;
      const desc = panel.querySelector('.panel-desc');
      if (desc && p.description) desc.textContent = p.description;
      const tags = panel.querySelector('.panel-tags');
      if (tags && p.tags?.length) tags.innerHTML = p.tags.map((tag) => `<li>${esc(tag)}</li>`).join('');
      const year = panel.querySelector('.panel-year');
      if (year && p.year) year.textContent = p.year;

      const vp = panel.querySelector('.carousel-viewport[role="group"]');
      if (vp) {
        vp.setAttribute('aria-roledescription', t.carouselRole);
        vp.setAttribute('aria-label', t.carouselAria);
      }
      const slides = panel.querySelectorAll('.carousel-slide');
      slides.forEach((s, j) => s.setAttribute('aria-label', t.slideAria(j, slides.length)));
      panel.querySelectorAll('.carousel-dot').forEach((d, j) => d.setAttribute('aria-label', t.dotAria(j)));
      panel.querySelectorAll('.carousel-arrow').forEach((a) => a.setAttribute('aria-label', +a.dataset.step < 0 ? t.prevAria : t.nextAria));
    });
  });
}

export function initGalleryFold(container, projects, { lenis = null, layout = 'box', lang = 'fr' } = {}) {
  const isBox = layout === 'box' && !matchMedia('(max-width: 800px), (pointer: coarse)').matches;
  container.innerHTML = isBox ? boxHTML(projects, lang) : roomHTML(projects, lang);

  const scene = container.querySelector('.scene');
  const PANEL = isBox ? '.box-panel' : '.panel'; // sélecteur d'un panneau de projet
  const panelOf = (root, i, inner) => root.querySelector(`${PANEL}[data-project="${i}"] ${inner}`);
  // Face interactive qui porte les carrousels, et face de référence pour le pas entre projets
  const center = scene.querySelector(isBox ? '.box-right' : '.fold-center');
  const ref = scene.querySelector(isBox ? '.box-left' : '.fold-center');
  const contents = scene.querySelectorAll(isBox ? '.box-content' : '.fold-content');
  const panels = ref.querySelectorAll(PANEL);
  const n = projects.length;

  if (isBox) layoutBox(scene);

  // ── Vidéos ──
  // La source n'est branchée que sur la face interactive : les copies décoratives (plafond, sol
  // en disposition 'fold') ne téléchargent rien. Sans `poster`, on affiche la 1re image
  // (#t=0.1) au lieu d'un rectangle noir.
  const videos = [...center.querySelectorAll('.carousel-slide video')];
  videos.forEach((v) => {
    v.src = v.poster ? v.dataset.src : `${v.dataset.src}#t=0.1`;
  });
  const pauseVideos = () => videos.forEach((v) => v.paused || v.pause());

  // ── Carrousels ──
  // Toutes les copies du carrousel du projet i (plafond, mur, sol en disposition 'fold')
  const copiesOf = (i) => [...scene.querySelectorAll(`${PANEL}[data-project="${i}"] .carousel`)];
  projects.forEach((_, i) => initStack(copiesOf(i)));
  // Clavier ← → sur l'image (seulement sur la face interactive ; les copies suivent)
  projects.forEach((_, i) => attachKeys(panelOf(center, i, '.carousel-viewport'), () => copiesOf(i)));

  // Sous l'image : flèches précédente / suivante, et points pour aller directement à une image
  center.addEventListener('click', (e) => {
    const arrow = e.target.closest('.carousel-arrow');
    if (arrow) {
      const i = +arrow.dataset.project;
      const step = +arrow.dataset.step;
      goTo(copiesOf(i), +panelOf(center, i, '.carousel').dataset.index + step, step);
      return;
    }
    const dot = e.target.closest('.carousel-dot');
    if (!dot) return;
    const i = +dot.dataset.project;
    const current = +panelOf(center, i, '.carousel').dataset.index;
    const target = +dot.dataset.goto;
    goTo(copiesOf(i), target, target > current ? 1 : -1);
  });

  // ── Scroll entre les projets ──
  // Pas entre deux projets mémorisé avant chaque refresh (aucun offsetTop pendant le scroll).
  const measureStep = () => (n > 1 ? panels[1].offsetTop - panels[0].offsetTop : 0);
  let stepPx = measureStep();
  let dist = stepPx * (n - 1);
  ScrollTrigger.addEventListener('refreshInit', () => {
    if (isBox) layoutBox(scene);
    stepPx = measureStep();
    dist = stepPx * (n - 1);
  });

  let moveShots = null; // défini plus bas (photos des modèles 3D)
  const tween = gsap.fromTo(
    contents,
    { y: 0 },
    {
      y: () => -dist,
      ease: 'none',
      force3D: true,
      scrollTrigger: {
        trigger: scene,
        start: 'top top',
        end: () => `+=${dist}`,
        pin: true,
        anticipatePin: 1,
        scrub: true,
        invalidateOnRefresh: true,
        // Boîte : les photos des modèles glissent au fond au même rythme que les projets
        onUpdate: (self) => {
          pauseVideos();
          moveShots?.(self.progress);
        },
      },
    },
  );
  const st = tween.scrollTrigger;

  // ── Modèles 3D : rendus uniquement à l'arrêt ; pendant le scroll, leurs photos ──
  const viewers = new Map(); // index du projet → viewer
  const shotOf = (i) =>
    isBox ? scene.querySelector(`.back-strip .model-shot[data-project="${i}"]`) : panelOf(ref, i, '.model-shot');
  let shotsTaken = false;
  const takeShots = () => {
    shotsTaken = true;
    viewers.forEach(async (v, i) => {
      const slot = shotOf(i);
      const c = await v.snapshot(slot.querySelector('canvas') ?? undefined);
      if (c && !c.isConnected) slot.append(c);
    });
  };
  if (SHOW_MODELS && projects.some(hasModel)) {
    ScrollTrigger.create({
      trigger: scene,
      start: 'top bottom+=100%',
      once: true,
      onEnter: async () => {
        await Promise.all(
          projects.map(async (p, i) => {
            if (!hasModel(p)) return;
            const create = await MODEL_LOADERS[p.model]();
            const el = isBox ? scene.querySelector('.box-back') : panelOf(ref, i, '.panel-model');
            const onZoom = (z) => scene.classList.toggle('is-zoomed', z);
            const v = create(el, isBox ? { shadowBleed: 1, shadowFade: 0.03, onZoom } : { shadowBleed: 1.5, shadowFade: 0.2, onZoom });
            viewers.set(i, v);
            v.preload();
          }),
        );
        takeShots();
      },
    });
  }

  let shotTimer = 0;
  ScrollTrigger.addEventListener('refresh', () => {
    if (!shotsTaken) return; // pas avant l'approche de la salle (Three.js pas encore chargé)
    clearTimeout(shotTimer);
    shotTimer = setTimeout(takeShots, 300);
  });
  // Boîte : la bande de photos défile au fond. La bande fait la hauteur du fond (une photo),
  // les suivantes débordent dessous : -100 % = une photo plus loin.
  const strip = scene.querySelector('.back-strip');
  const setStripY = strip && gsap.quickSetter(strip, 'yPercent');
  moveShots = strip ? (p) => setStripY(-p * (n - 1) * 100) : null;
  moveShots?.(st.progress);
  // La photo s'efface quand la vraie 3D prend le relais, et revient dès qu'on scrolle
  const setLive = (i, on) => viewers.has(i) && shotOf(i).classList.toggle('is-live', on);

  // Projet le plus proche de la position y : son index et la position où il est calé
  const nearest = (y) => {
    const k = stepPx ? Math.max(0, Math.min(n - 1, Math.round((y - st.start) / stepPx))) : 0;
    return { k, target: st.start + k * stepPx };
  };

  // ── Aimant : à la fin d'un geste, la salle se cale sur un projet ──
  // - Molette (avec Lenis) : dès qu'on arrête de tourner la molette, sans attendre la fin de la
  //   glisse. Lenis connaît déjà la position où elle va s'arrêter (targetScroll) : on vise le bon
  //   projet depuis cette position et Lenis infléchit sa trajectoire (pas de conflit).
  // - Doigt, clavier, barre de défilement (ou sans Lenis) : quand le défilement s'arrête.
  // - On tient compte de la direction : au-delà de `threshold` d'un pas dans le sens du geste,
  //   on passe au projet suivant ; sinon on revient. Aux bords de la salle, on attire vers
  //   le premier / dernier projet en arrivant, mais on laisse partir en sortant.
  // Les positions des projets sont des points fixes : se recaler quand on y est déjà ne fait rien,
  // donc pas besoin de verrou pendant l'animation.
  const MAGNET = {
    threshold: 0.2, // part d'un pas à dépasser (dans le sens du geste) pour changer de projet
    outside: 0.4, // portée de l'aimant avant le 1er projet / après le dernier (part d'un pas)
    wheelIdle: 90, // ms sans molette = fin du geste
    scrollIdle: 120, // ms sans défilement = fin du geste (doigt, clavier, barre de défilement)
    duration: 0.6, // s : durée du recalage
  };

  let restY = window.scrollY; // position au repos (avant le geste en cours)
  let gestureFrom = null; // position au début du geste en cours

  const settle = (T) => {
    const from = gestureFrom ?? restY;
    gestureFrom = null;
    if (n < 2 || !stepPx) return;
    const raw = (T - st.start) / stepPx; // position en « nombre de projets » depuis le premier
    const dir = Math.sign(T - from);
    let k;
    if (raw < -MAGNET.outside || raw > n - 1 + MAGNET.outside) return; // loin de la salle
    if (raw < 0) {
      if (dir < 0) return; // on sort de la salle par le haut : on laisse partir
      k = 0;
    } else if (raw > n - 1) {
      if (dir > 0) return; // on sort par le bas
      k = n - 1;
    } else {
      k = dir >= 0 ? Math.floor(raw + 1 - MAGNET.threshold) : Math.ceil(raw - 1 + MAGNET.threshold);
      k = Math.max(0, Math.min(n - 1, k));
    }
    const target = st.start + k * stepPx;
    if (Math.abs(target - T) < 1 && Math.abs(target - window.scrollY) < 1) return; // déjà calé
    if (lenis) lenis.scrollTo(target, { duration: MAGNET.duration });
    else window.scrollTo({ top: target, behavior: 'smooth' });
  };

  const inRange = (y) => {
    if (!stepPx) return false;
    const margin = stepPx * MAGNET.outside;
    return y >= st.start - margin && y <= st.end + margin;
  };

  // Molette : fin du geste = plus d'événement molette depuis `wheelIdle` ms (les gestes
  // tactiles sont ignorés ici : le doigt fait défiler la page nativement, voir plus bas)
  let wheelTimer = 0;
  lenis?.on('virtual-scroll', ({ event }) => {
    if (event.type !== 'wheel' || !inRange(lenis.targetScroll)) return;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => settle(lenis.targetScroll), MAGNET.wheelIdle);
  });

  // ── Un seul écouteur de scroll pour la salle ──
  // - le moindre défilement éteint le projecteur, masque le modèle 3D et coupe son rendu ;
  // - fin du défilement (doigt, clavier, barre, fin d'un recalage) : aimant.
  let shown = null; // index du projet dont le modèle est affiché
  let lit = false; // projecteur allumé ?
  const setLit = (on) => {
    if (on === lit) return; // pas d'écriture inutile dans le DOM à chaque événement de scroll
    lit = on;
    scene.classList.toggle('is-lit', on);
  };
  let scrollTimer = 0;
  window.addEventListener(
    'scroll',
    () => {
      if (lit) setLit(false);
      if (shown !== null) {
        viewers.get(shown).hide();
        setLive(shown, false); // la photo réapparaît aussitôt à la place de la 3D
        scene.classList.remove('has-model'); // l'ombre au sol disparaît avec le modèle
        shown = null;
      }
      const y = window.scrollY;
      if (!inRange(y)) {
        restY = y;
        gestureFrom = null;
        return;
      }
      gestureFrom ??= restY;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        settle(window.scrollY);
        restY = window.scrollY;
      }, MAGNET.scrollIdle);
    },
    { passive: true },
  );

  // À l'arrêt : si la salle est calée sur un projet, on rallume le projecteur
  // et on affiche son modèle 3D s'il en a un.
  // (Pour le 1er projet, on tolère d'être un peu avant l'épinglage : il est déjà sur le mur.)
  ScrollTrigger.addEventListener('scrollEnd', () => {
    const y = window.scrollY;
    if (!inRange(y)) return;
    const { k, target } = nearest(y);
    const settled = Math.abs(y - target) < 3 || (k === 0 && y < st.start && st.start - y < innerHeight * 0.25);
    if (!settled) return;
    setLit(true);
    if (!viewers.has(k)) return;
    shown = k;
    scene.dataset.model = projects[k].model; // taille de l'ombre au sol selon le modèle (CSS)
    scene.classList.add('has-model');
    if ([...playing].some((v) => v.closest(PANEL)?.dataset.project === String(k))) return; // vidéo en cours
    viewers.get(k).show();
    setLive(k, true);
  });

  // Pendant qu'une vidéo joue, la 3D s'arrête (sa photo prend la place) : décoder la vidéo et
  // rendre le diorama en même temps saturait la carte graphique (saccades). Elle repart à la pause.
  const playing = new Set();
  videos.forEach((v) => {
    const i = +v.closest(PANEL).dataset.project;
    v.addEventListener('play', () => {
      playing.add(v);
      if (shown === i) {
        viewers.get(i).hide();
        setLive(i, false);
      }
    });
    const stop = () => {
      playing.delete(v);
      if (shown === i && ![...playing].some((o) => o.closest(PANEL) === v.closest(PANEL))) {
        viewers.get(i).show();
        setLive(i, true);
      }
    };
    v.addEventListener('pause', stop);
    v.addEventListener('ended', stop);
  });

  // Recalcule les positions après chargement des polices (uniquement si pas déjà géré par loader.js)
  if (!document.getElementById('loader')) document.fonts.ready.then(() => ScrollTrigger.refresh());
}
