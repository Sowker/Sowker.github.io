// Page « À propos » : construite à partir de src/data/about.js.
// Photo (avec pastilles et statut) à gauche ; à droite : accroche, présentation, chiffres clés,
// « En dehors des cours » (cartes avec icône), puis compétences et langues.
// La formation est dans la frise « Parcours » (src/data/timeline.js)
// et les liens de contact dans la section « Contact » (src/data/contact.js).

import { esc } from '../utils/esc.js';
import { UI } from '../i18n.js';

// Icônes des cartes « En dehors des cours » (clé `icon` dans about.js)
const ICONS = {
  bike: '<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 9h6l3.5 8M9 9 12 17h-1M15 9l-1.5-3H11"/>',
  team: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c2.8 0 5 2.2 5 5"/>',
  pen: '<path d="M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16l-1 4z"/><path d="M14 7l3 3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
};
const icon = (key) =>
  ICONS[key] ? `<svg class="about-passion-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[key]}</svg>` : '';

const block = (title, inner, extra = '') => `
  <div class="about-block ${extra}">
    <h3 class="about-block-title">${title}</h3>
    ${inner}
  </div>`;

export function renderAbout(container, a, lang = 'fr') {
  const t = UI[lang].about;
  container.setAttribute('aria-label', t.ariaLabel);

  const photo = a.photo
    ? `<img src="${esc(a.photo)}" alt="${esc(a.photoAlt)}" loading="lazy" />`
    : `<span class="about-photo-placeholder">${esc(t.photoPlaceholder)}</span>`;

  const badges = a.badges?.length
    ? `<ul class="about-badges">${a.badges.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
    : '';
  const status = a.status
    ? `<p class="about-status"><span class="about-dot" aria-hidden="true"></span>${esc(a.status)}</p>`
    : '';

  const stats = a.stats?.length
    ? `<ul class="about-stats" aria-label="${esc(t.statsTitle)}">${a.stats
        .map((s) => `<li><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></li>`)
        .join('')}</ul>`
    : '';

  const passions = a.passions?.length
    ? block(
        esc(t.passionsTitle),
        `<ul class="about-passions">${a.passions
          .map(
            (p) => `
          <li class="about-passion">
            ${icon(p.icon)}
            <h4>${esc(p.title)}</h4>
            <p>${esc(p.text)}</p>
            ${p.href ? `<a class="about-passion-link" href="${esc(p.href)}">${esc(p.linkLabel || p.href)} →</a>` : ''}
          </li>`,
          )
          .join('')}</ul>`,
      )
    : '';

  const skills = a.skills?.length
    ? block(
        esc(t.skillsTitle),
        a.skills
          .map(
            (g) => `
          <p class="about-skill-group">${esc(g.group)}</p>
          <ul class="about-tags">${g.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`,
          )
          .join(''),
        'about-skills',
      )
    : '';

  const languages = a.languages?.length
    ? block(
        esc(t.languagesTitle),
        `<ul class="about-langs">${a.languages
          .map(
            (l) => `
          <li>
            <div class="about-lang-head"><span>${esc(l.name)}</span><small>${esc(l.note || '')}</small></div>
            <span class="about-lang-bar"><span style="--level:${Number(l.level) || 0}"></span></span>
          </li>`,
          )
          .join('')}</ul>`,
        'about-languages',
      )
    : '';

  container.innerHTML = `
    <div class="about-inner">
      <div class="about-side">
        <figure class="about-photo">${photo}${badges}</figure>
        ${status}
      </div>

      <div class="about-content">
        <h2 class="section-title about-title"><span class="title-mark">${esc(t.title)}</span></h2>

        <p class="about-lead">${esc(a.lead)}</p>
        <p class="about-intro">${esc(a.intro)}</p>

        ${stats}
        ${passions}

        <div class="about-grid">
          ${skills}
          ${languages}
        </div>
      </div>
    </div>`;
}
