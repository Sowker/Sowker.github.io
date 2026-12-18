// Section « Stage » : la borne Collector en 3D au centre, un texte fixe à gauche (les grandes
// lignes du stage) et, à droite, des points qui s'ouvrent un par un pendant le scroll.
// Contenu : src/data/experience.js
//
// Sur ordinateur, la section reste fixe (épinglée) le temps de faire défiler les points.
// Le point ouvert est relié par un trait à la pièce de la borne dont il parle (`part` dans les
// données) ; si la pièce est cachée, la borne passe en vue « rayons X » (collector-3d.js).
// Sur mobile ou si l'utilisateur réduit les animations : pas d'épinglage, tous les points ouverts.

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createCollectorViewer } from './collector-3d.js';
import { esc } from '../utils/esc.js';
import { UI } from '../i18n.js';

gsap.registerPlugin(ScrollTrigger);

// Modèles 3D disponibles au centre (clé `model` dans les données)
const VIEWERS = { collector: createCollectorViewer };
const STEP = 0.7; // scroll pour passer d'un point au suivant (part de la hauteur d'écran)

const pad = (n) => String(n).padStart(2, '0');

function sectionHTML(x, lang = 'fr') {
  const dragHint = UI[lang].experience.dragHint;
  return `
    <div class="xp-grid">
      <div class="xp-intro">
        <p class="eyebrow">${esc(x.eyebrow)}</p>
        <h2 class="xp-company">${esc(x.company)}</h2>
        <p class="xp-role">${esc(x.role)}</p>
        <p class="xp-summary">${esc(x.summary)}</p>
        <dl class="xp-facts">
          ${x.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}
        </dl>
      </div>

      <svg class="xp-link" aria-hidden="true">
        <path class="xp-link-path" d=""></path>
        <circle class="xp-link-start" r="3.5"></circle>
        <circle class="xp-link-ring" r="11"></circle>
        <circle class="xp-link-dot" r="5"></circle>
      </svg>

      <figure class="xp-figure">
        <div class="xp-stage" data-model="${esc(x.model ?? '')}"></div>
        <figcaption><span class="xp-figure-label">${esc(x.figure ?? '')}</span><span class="xp-hint" aria-hidden="true">${esc(dragHint)}</span></figcaption>
      </figure>

      <div class="xp-points">
        <div class="xp-progress" aria-hidden="true">
          <span class="xp-count"><span class="xp-current">01</span> / ${pad(x.points.length)}</span>
          <span class="xp-bar"><span class="xp-bar-fill"></span></span>
        </div>
        <ol class="xp-list">
          ${x.points
            .map(
              (p, i) => `
            <li class="xp-point${i === 0 ? ' is-active' : ''}">
              <h3 class="xp-point-title"><span class="xp-num">${pad(i + 1)}</span>${esc(p.title)}</h3>
              <div class="xp-point-body">
                <div>
                  <p>${esc(p.text)}</p>
                  ${p.tags?.length ? `<ul class="xp-tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
                </div>
              </div>
            </li>`,
            )
            .join('')}
        </ol>
      </div>
    </div>`;
}

export function updateExperience(section, data, lang = 'fr') {
  const t = UI[lang].experience;
  section.setAttribute('aria-label', t.ariaLabel);

  const intro = section.querySelector('.xp-intro');
  if (intro) {
    intro.querySelector('.eyebrow').textContent = data.eyebrow;
    intro.querySelector('.xp-company').textContent = data.company;
    intro.querySelector('.xp-role').textContent = data.role;
    intro.querySelector('.xp-summary').textContent = data.summary;
    intro.querySelector('.xp-facts').innerHTML = data.facts
      .map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`)
      .join('');
  }

  const figLabel = section.querySelector('.xp-figure-label');
  if (figLabel) figLabel.textContent = data.figure ?? '';
  const hint = section.querySelector('.xp-hint');
  if (hint) hint.textContent = t.dragHint;

  section.querySelectorAll('.xp-point').forEach((el, i) => {
    const p = data.points[i];
    if (!p) return;
    el.querySelector('.xp-point-title').innerHTML = `<span class="xp-num">${pad(i + 1)}</span>${esc(p.title)}`;
    el.querySelector('.xp-point-body p').textContent = p.text;
    const tags = el.querySelector('.xp-tags');
    if (tags && p.tags?.length) tags.innerHTML = p.tags.map((tag) => `<li>${esc(tag)}</li>`).join('');
  });
}

export function initExperience(section, data, lang = 'fr') {
  section.setAttribute('aria-label', UI[lang].experience.ariaLabel);
  section.innerHTML = sectionHTML(data, lang);

  // Modèle 3D : préchargé tout de suite pour être prêt avant l'arrivée du visiteur,
  // animé seulement quand la section approche ou est à l'écran.
  const stage = section.querySelector('.xp-stage');
  // Trait point ↔ pièce : redessiné à chaque image du modèle (la borne peut tourner)
  let drawLink = () => {};
  const viewer = VIEWERS[stage.dataset.model]?.(stage, { onFrame: (out) => out.anchors && drawLink(out.anchors) });
  const ready = viewer ? viewer.preload({ immediate: true }) : Promise.resolve();
  if (viewer) {
    new IntersectionObserver(([e]) => (e.isIntersecting ? viewer.show() : viewer.hide()), {
      rootMargin: '200px 0px',
    }).observe(stage);
  }

  const points = [...section.querySelectorAll('.xp-point')];
  const static_ =
    matchMedia('(max-width: 800px), (pointer: coarse)').matches ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (static_ || points.length < 2) {
    section.classList.add('is-static'); // tous les points ouverts, pas d'épinglage
    return ready;
  }

  const current = section.querySelector('.xp-current');
  let active = 0;
  const partOf = (i) => data.points[i]?.part ?? '';
  const link = section.querySelector('.xp-link');
  const setActive = (i) => {
    if (i === active) return;
    points[active].classList.remove('is-active');
    points[i].classList.add('is-active');
    current.textContent = pad(i + 1);
    active = i;
    if (viewer) viewer.state.part = partOf(i);
    // le trait réapparaît en se dessinant vers la nouvelle pièce
    link.classList.remove('is-drawn');
    void link.getBoundingClientRect();
    link.classList.add('is-drawn');
  };
  if (viewer) viewer.state.part = partOf(0);

  // ── Trait entre le titre du point ouvert et sa pièce sur la borne ──
  // Positions relatives à la section (le trait la suit quand elle est épinglée). Le cadre de la
  // borne est mesuré au recalcul ; le titre à chaque image (il glisse quand un point s'ouvre).
  const path = link.querySelector('.xp-link-path');
  const start = link.querySelector('.xp-link-start');
  const ring = link.querySelector('.xp-link-ring');
  const dot = link.querySelector('.xp-link-dot');
  let box = null; // cadre de la borne dans la section
  const measure = () => {
    const s = section.getBoundingClientRect();
    const st = stage.getBoundingClientRect();
    box = { x: st.left - s.left, y: st.top - s.top, w: st.width, h: st.height };
  };
  ScrollTrigger.addEventListener('refresh', measure);
  let lastD = '';
  drawLink = (anchors) => {
    const a = anchors[partOf(active)];
    if (!a) return link.classList.remove('is-on');
    if (!box) measure();
    const s = section.getBoundingClientRect();
    const tl = points[active].querySelector('.xp-point-title').getBoundingClientRect();
    const x1 = tl.left - s.left - 14;
    const y1 = tl.top - s.top + tl.height / 2;
    const x2 = box.x + ((a.x + 1) / 2) * box.w;
    const y2 = box.y + ((1 - a.y) / 2) * box.h;
    const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} H${(x1 - 28).toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`;
    if (d === lastD) return; // rien n'a bougé : pas d'écriture dans la page
    lastD = d;
    path.setAttribute('d', d);
    start.setAttribute('cx', x1.toFixed(1));
    start.setAttribute('cy', y1.toFixed(1));
    for (const c of [ring, dot]) {
      c.setAttribute('cx', x2.toFixed(1));
      c.setAttribute('cy', y2.toFixed(1));
    }
    link.classList.add('is-on');
  };
  link.classList.add('is-drawn');

  let endDist = innerHeight * STEP * (points.length - 1);
  ScrollTrigger.addEventListener('refreshInit', () => {
    endDist = innerHeight * STEP * (points.length - 1);
  });

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => `+=${endDist}`,
    pin: true,
    anticipatePin: 1,
    // Barre de progression : suit le scroll (transformation seule, pas de mise en page)
    animation: gsap.fromTo(section.querySelector('.xp-bar-fill'), { scaleY: 0 }, { scaleY: 1, ease: 'none', force3D: true }),
    // Chaque point occupe une part égale du scroll ; le dernier reste ouvert jusqu'à la fin
    // (setActive n'écrit dans la page que si le point change)
    onUpdate: (self) => setActive(Math.min(points.length - 1, Math.floor(self.progress * points.length))),
  });

  return ready;
}
