// Frise « Parcours » : axe du temps au milieu, formation au-dessus, expérience en dessous.
//
// - Chaque élément avec une date de fin est une carte aussi large que sa durée (de `start` à
//   `end`, avec une largeur minimale pour le texte), reliée à l'axe par un pointillé. Les cartes
//   qui se chevauchent passent sur la ligne suivante (auto). Au scroll, le texte d'une longue
//   carte reste collé au bord gauche de l'écran tant que la carte est visible.
// - Sans date de fin (ex. le bac) : un jalon (losange) sur l'axe.
// - Ce qui dépasse aujourd'hui est en pointillés (à venir).
// - Les années avant EXPAND_FROM sont resserrées (peu d'événements).
// - Au scroll, la section reste fixe et la frise défile horizontalement ; l'axe se remplit.
//   Pendant le scroll : seulement des transformations (frise + texte des cartes), aucune lecture du DOM.
// - Positions en « unités année » (--x…), converties en pixels par le CSS (--yw).

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { esc } from '../utils/esc.js';
import { UI } from '../i18n.js';

gsap.registerPlugin(ScrollTrigger);

const FROM = 2013; // début de la frise
const TO = 2029; // fin de la frise (exclue)
const EXPAND_FROM = 2023; // à partir de cette année, échelle normale
const COMPRESS = 0.32; // largeur d'une année resserrée (part d'une année normale)
const CARD_MIN = 0.92; // largeur minimale d'une carte, en années (le texte doit tenir ; = 0.92 dans timeline.css)
const GAP = 0.06; // espace minimal entre deux cartes d'une même ligne

// Icône du point de départ de chaque fil (SVG 24×24, trait ou remplissage = currentColor)
const ICONS = {
  formation: '<path d="M2 9.5 12 5l10 4.5L12 14z"/><path d="M6 11.5v4.2c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-4.2"/>', // toque
  experience: '<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M9 7.5V5.8c0-.7.5-1.3 1.2-1.3h3.6c.7 0 1.2.6 1.2 1.3v1.7M3 12.5h18"/>', // mallette
  futur: '<path d="M12 3.5l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2z" fill="currentColor"/>', // étoile
};
const iconHTML = (type) =>
  `<svg class="thread-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${ICONS[type] ?? ICONS.experience}</svg>`;

// 'AAAA-MM' ou 'AAAA' → année décimale (pour une fin, 'AAAA' = fin de l'année)
const toYear = (s, isEnd = false) => {
  const [y, m] = String(s).split('-').map(Number);
  return m ? y + (m - 1 + (isEnd ? 1 : 0)) / 12 : y + (isEnd ? 1 : 0);
};
// Année décimale → position en unités
const toX = (t) => (t <= EXPAND_FROM ? (t - FROM) * COMPRESS : (EXPAND_FROM - FROM) * COMPRESS + (t - EXPAND_FROM));
const f3 = (n) => n.toFixed(3);

// « mars 2023 – déc. 2024 », « août – déc. 2025 », « 2013 – 2019 »
function datesLabel(start, end, months) {
  const [y0, m0] = String(start).split('-').map(Number);
  const a = m0 ? `${months[m0 - 1]} ${y0}` : `${y0}`;
  if (!end) return a;
  const [y1, m1] = String(end).split('-').map(Number);
  const b = m1 ? `${months[m1 - 1]} ${y1}` : `${y1}`;
  return y0 === y1 && m0 ? `${months[m0 - 1]} – ${b}` : `${a} – ${b}`;
}

// En grand sur la carte : « 2023 → 2028 » ; même année : « 2025 » + les mois en petit (« août – déc. »)
function datesBig(start, end, months) {
  const [y0, m0] = String(start).split('-').map(Number);
  const [y1, m1] = String(end).split('-').map(Number);
  if (y0 !== y1) return { years: `${y0} → ${y1}`, months: '' };
  return { years: `${y0}`, months: m0 && m1 ? `${months[m0 - 1]} – ${months[m1 - 1]}` : '' };
}

// Lignes : les fils les plus longs d'abord, chacun sur la 1re ligne libre (fil + carte)
function assignLanes(items) {
  const lanes = [];
  [...items]
    .sort((a, b) => b.x1 - b.x0 - (a.x1 - a.x0) || a.x0 - b.x0)
    .forEach((it) => {
      const [s, e] = [it.x0, it.x0 + it.w + GAP];
      let lane = lanes.findIndex((occ) => occ.every(([a, b]) => e <= a || s >= b));
      if (lane === -1) lane = lanes.push([]) - 1;
      lanes[lane].push([s, e]);
      it.lane = lane;
    });
  return lanes.length;
}

function threadHTML(it, xNow, t) {
  // Partie déjà vécue (le reste de la carte est hachuré) ; terminé = carte entière pleine
  const done = it.x1 <= xNow;
  const future = it.x0 >= xNow;
  const past = done ? it.w : Math.max(0, xNow - it.x0);
  const current = it.x0 <= xNow && xNow < it.x1;
  const stateCls = done ? ' thread--done' : future ? ' thread--future' : '';
  const d = datesBig(it.start, it.end, t.months);
  return `
    <li class="thread thread--${esc(it.type)}${stateCls} is-${it.side}" style="--x:${f3(it.x0)}; --w:${f3(it.w)}; --past:${f3(past)}; --lane:${it.lane}">
      <article class="thread-card">
        ${iconHTML(it.type)}
        <div class="thread-body">
          <p class="thread-meta">
            <span class="thread-dates" title="${esc(datesLabel(it.start, it.end, t.months))}">${esc(d.years)}${d.months ? ` <small>${esc(d.months)}</small>` : ''}</span>
            ${current ? `<span class="thread-now">${esc(t.current)}</span>` : ''}
            <span class="thread-type">${esc(t.types[it.type] ?? it.type)}</span>
          </p>
          <h3 class="thread-title">${esc(it.title)}</h3>
          <p class="thread-place">${esc(it.place)}</p>
          <p class="thread-text">${esc(it.text)}</p>
        </div>
      </article>
    </li>`;
}

const markHTML = (it, t) => `
  <li class="mark mark--${esc(it.type)}" style="--x:${f3(it.x0)}" title="${esc(datesLabel(it.start, null, t.months))}">${esc(it.title)}</li>`;

export function updateTimeline(section, steps, lang = 'fr') {
  const t = UI[lang].timeline;
  const track = section.querySelector('.journey-track');
  if (!track) return;

  const items = steps
    .map((s) => ({ ...s, x0: toX(toYear(s.start)), x1: s.end ? toX(toYear(s.end, true)) : null }))
    .sort((a, b) => a.x0 - b.x0);

  const spans = items.filter((it) => it.end);
  const marks = items.filter((it) => !it.end);

  track.querySelectorAll('.thread').forEach((el, i) => {
    const it = spans[i];
    if (!it) return;
    const d = datesBig(it.start, it.end, t.months);
    const datesEl = el.querySelector('.thread-dates');
    if (datesEl) {
      datesEl.title = datesLabel(it.start, it.end, t.months);
      datesEl.innerHTML = `${esc(d.years)}${d.months ? ` <small>${esc(d.months)}</small>` : ''}`;
    }
    const nowEl = el.querySelector('.thread-now');
    if (nowEl) nowEl.textContent = t.current;
    const typeEl = el.querySelector('.thread-type');
    if (typeEl) typeEl.textContent = t.types[it.type] ?? it.type;
    el.querySelector('.thread-title').textContent = it.title;
    el.querySelector('.thread-place').textContent = it.place;
    el.querySelector('.thread-text').textContent = it.text;
  });

  track.querySelectorAll('.mark').forEach((el, i) => {
    const it = marks[i];
    if (!it) return;
    el.title = datesLabel(it.start, null, t.months);
    el.textContent = it.title;
  });

  const todayEl = track.querySelector('.today span');
  if (todayEl) todayEl.textContent = t.today;

  const cards = [...track.querySelectorAll('.thread-card')];
  track.style.setProperty('--card-h', `${Math.max(0, ...cards.map((c) => c.offsetHeight))}px`);
}

export function initTimeline(section, steps, lang = 'fr') {
  const t = UI[lang].timeline;
  const viewport = section.querySelector('.journey-viewport');
  const track = section.querySelector('.journey-track');

  const now = new Date();
  const xNow = toX(now.getFullYear() + now.getMonth() / 12);
  const items = steps
    .map((s) => ({ ...s, x0: toX(toYear(s.start)), x1: s.end ? toX(toYear(s.end, true)) : null }))
    .sort((a, b) => a.x0 - b.x0); // ordre de lecture (clavier, lecteurs d'écran)

  const spans = items.filter((it) => it.end);
  spans.forEach((it) => (it.w = Math.max(it.x1 - it.x0, CARD_MIN))); // largeur de la carte = durée
  // Côté de l'axe : `side: 'haut' | 'bas'` dans les données, sinon formation en haut
  spans.forEach((it) => (it.side = it.side === 'haut' ? 'up' : it.side === 'bas' ? 'down' : it.type === 'formation' ? 'up' : 'down'));
  const up = assignLanes(spans.filter((it) => it.side === 'up'));
  const down = assignLanes(spans.filter((it) => it.side === 'down'));

  const years = [FROM];
  for (let y = EXPAND_FROM; y < TO; y++) years.push(y);
  const thisYear = now.getFullYear(); // l'année en cours est écrite en grand

  track.style.cssText = `--span:${f3(toX(TO))}; --up:${up}; --down:${down}`;
  track.innerHTML = `
    <div class="axis">
      ${years.map((y) => `<span class="axis-year${y === thisYear ? ' is-now' : ''}" style="--x:${f3(toX(y))}" aria-hidden="true">${y}</span>`).join('')}
      <div class="axis-line" aria-hidden="true"><span class="axis-fill"></span></div>
      <ol class="marks">${items.filter((it) => !it.end).map((it) => markHTML(it, t)).join('')}</ol>
    </div>
    <ol class="threads">${spans.map((it) => threadHTML(it, xNow, t)).join('')}</ol>
    <span class="today" style="--x:${f3(xNow)}" aria-hidden="true"><span>${esc(t.today)}</span></span>`;

  // Hauteur d'une ligne = carte la plus haute (mesurée au chargement et au redimensionnement)
  const cards = [...track.querySelectorAll('.thread-card')];
  const fitLanes = () =>
    track.style.setProperty('--card-h', `${Math.max(0, ...cards.map((c) => c.offsetHeight))}px`);
  fitLanes();

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    section.classList.add('is-static'); // pas d'épinglage : la frise se fait défiler à la main
    return;
  }

  // Texte qui suit le scroll : seules les cartes plus longues que CARD_MIN sont suivies.
  // Positions mesurées avant chaque refresh ; pendant le scroll, simple calcul sans lecture DOM.
  const bodies = [...track.querySelectorAll('.thread-body')];
  let geo = [];
  let dist = 0;
  const measure = () => {
    const pad = parseFloat(getComputedStyle(section.querySelector('.journey-head')).paddingLeft) || 0;
    dist = Math.max(0, track.scrollWidth - viewport.clientWidth);
    geo = bodies
      .map((b) => {
        const card = b.parentElement;
        const max = Math.max(0, card.clientWidth - 2 * b.offsetLeft - b.offsetWidth);
        if (max <= 0) {
          b.style.transform = '';
          return null;
        }
        const left = card.parentElement.offsetLeft + b.offsetLeft;
        return { el: b, left: left - pad - 16, max, x: -1 };
      })
      .filter(Boolean);
  };
  const follow = (progress = 0) => {
    const view = progress * dist;
    for (let i = 0; i < geo.length; i++) {
      const g = geo[i];
      const x = Math.round(Math.min(g.max, Math.max(0, view - g.left)));
      if (x !== g.x) {
        g.x = x;
        g.el.style.transform = x ? `translate3d(${x}px,0,0)` : '';
      }
    }
  };

  measure();
  ScrollTrigger.addEventListener('refreshInit', () => {
    fitLanes();
    measure();
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${dist}`,
      pin: true,
      anticipatePin: 1,
      scrub: true,
      invalidateOnRefresh: true,
      onRefresh: (self) => follow(self.progress),
    },
    onUpdate: () => follow(tl.progress()),
  });
  tl.to(track, { x: () => -dist, ease: 'none', force3D: true }, 0)
    .fromTo(track.querySelector('.axis-fill'), { scaleX: 0 }, { scaleX: 1, ease: 'none', force3D: true }, 0);
}
