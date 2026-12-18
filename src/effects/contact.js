// Section finale « Contact » : construite à partir de src/data/contact.js.

import { esc } from '../utils/esc.js';
import { UI } from '../i18n.js';

// Bouton « pilule » : nouvel onglet pour les liens externes ; sans href, emplacement en pointillés.
function pill({ label, href }, hint, extra = '') {
  if (!href) return `<span class="pill-link is-placeholder ${extra}" title="${esc(hint)}">${esc(label)}</span>`;
  const external = /^https?:/.test(href);
  const download = /\.pdf$/i.test(href) ? ' download' : '';
  return `<a class="pill-link ${extra}" href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}${download}>${esc(label)}</a>`;
}

const ARROW_OUT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const ARROW_DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';

// Pied de page : nom + statut, liens vers les sections, liens externes
function footerHTML(c, lang) {
  const f = c.footer || {};
  const nav = UI[lang].nav;
  const sections = [
    ['#about', nav.about],
    ['#experience', nav.experience],
    ['#projects', nav.projects],
    ['#parcours', nav.parcours],
    ['#contact', nav.contact],
  ];
  const ext = (href, label, icon = ARROW_OUT) =>
    `<li><a href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}${/\.pdf$/i.test(href) ? ' download' : ''}>${esc(label)} ${icon}</a></li>`;
  return `
    <footer class="site-footer">
      <div class="footer-grid">
        <div class="footer-brand">
          <p class="footer-name">Rémi Pyt</p>
          ${f.tagline ? `<p class="footer-tagline">${esc(f.tagline)}</p>` : ''}
          ${f.status ? `<p class="footer-status"><span class="footer-dot" aria-hidden="true"></span>${esc(f.status)}</p>` : ''}
        </div>
        <nav class="footer-col" aria-label="${esc(f.navTitle || '')}">
          <h3 class="footer-head">${esc(f.navTitle || '')}</h3>
          <ul>${sections.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('')}</ul>
        </nav>
        <div class="footer-col">
          <h3 class="footer-head">${esc(f.linksTitle || '')}</h3>
          <ul>
            ${c.email ? `<li><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>` : ''}
            ${c.links.filter((l) => l.href).map((l) => ext(l.href, l.label)).join('')}
            ${c.cv?.href ? ext(c.cv.href, c.cv.label, ARROW_DOWN) : ''}
          </ul>
        </div>
      </div>
    </footer>`;
}

export function renderContact(container, c, lang = 'fr') {
  const t = UI[lang].contact;
  container.setAttribute('aria-label', t.ariaLabel);

  const email = c.email
    ? `<a class="contact-email" href="mailto:${esc(c.email)}">${esc(c.email)}</a>`
    : `<span class="contact-email is-placeholder" title="${esc(t.hint)}">${esc(t.emailPlaceholder)}</span>`;

  const cvPreview = c.cv?.href
    ? `
      <div class="contact-cv">
        <object class="contact-cv-frame" data="${esc(c.cv.href)}#toolbar=0&navpanes=0&view=FitH" type="application/pdf" aria-label="${esc(t.cvAria)}">
          <div class="contact-cv-fallback">
            <p>${esc(t.cvFallback)}</p>
            <a class="pill-link" href="${esc(c.cv.href)}" target="_blank" rel="noopener">${esc(t.cvOpen)}</a>
          </div>
        </object>
      </div>`
    : '';

  container.innerHTML = `
    <div class="contact-inner">
      <p class="eyebrow">${esc(t.eyebrow)}</p>
      <h2 class="contact-title"><span class="title-mark">${esc(c.title)}</span></h2>
      <p class="contact-text">${esc(c.text)}</p>
      ${email}
      <div class="contact-links">
        ${c.links.map((l) => pill(l, t.hint)).join('')}
        ${c.cv ? pill(c.cv, t.hint, 'pill-link--accent') : ''}
      </div>
      ${cvPreview}
    </div>
    ${footerHTML(c, lang)}`;
}
