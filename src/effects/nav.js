// Menu de navigation : les noms des sections, fixés en haut, qui apparaissent une fois le nom dépassé.
// - La section en cours est mise en avant (point orange).
// - Un clic fait défiler en douceur jusqu'à la section (en passant par Lenis s'il est actif).
// - Si l'adresse contient une ancre (ex. …/#projects), on y va une fois la page prête.
// À créer en dernier : les sections épinglées (Stage, salle 3D, frise) doivent déjà exister
// pour que les positions soient justes.

import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Une section épinglée est enveloppée dans un « pin-spacer » : c'est lui qui donne la vraie position.
const outer = (el) => (el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el);

/**
 * @param {HTMLElement} nav
 * @param {{ lenis?: import('lenis').default | null }} options
 */
export function initNav(nav, { lenis } = {}) {
  const links = [...nav.querySelectorAll('a[href^="#"]')];

  const setActive = (id) => {
    nav.dataset.section = id || ''; // section en cours (ex. « posters » : menu transparent, voir nav.css)
    links.forEach((a) => {
      const on = !!id && a.dataset.sections.split(' ').includes(id);
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };

  // Apparition une fois le nom dépassé
  ScrollTrigger.create({
    trigger: '#top',
    start: 'bottom 85%',
    onEnter: () => nav.classList.add('is-visible'),
    onLeaveBack: () => {
      nav.classList.remove('is-visible');
      setActive('');
    },
  });

  // Section en cours (chaque lien peut couvrir plusieurs sections, ex. Projets + Autres projets)
  const ids = [...new Set(links.flatMap((a) => a.dataset.sections.split(' ')))];
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: outer(el),
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => self.isActive && setActive(id),
    });
  });

  // Ancre dans l'adresse : le navigateur saute lui-même vers l'ancre pendant le chargement,
  // mais avec une position calculée avant les sections épinglées (donc fausse). On attend la fin
  // du chargement et des polices, on recalcule les sections, puis on saute à la bonne position.
  const initial = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (initial) {
    const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => addEventListener('load', r, { once: true }));
    Promise.all([loaded, document.fonts.ready]).then(() =>
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const y = outer(initial).getBoundingClientRect().top + window.scrollY;
        if (lenis) {
          lenis.resize(); // Lenis remesure la page (agrandie par les sections épinglées), sinon il plafonne y
          lenis.scrollTo(y, { immediate: true, force: true });
        } else window.scrollTo(0, y);
      }),
    );
  }

  // Défilement doux au clic (menu, liens du pied de page et « Retour en haut », même après re-rendu de Contact)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('.site-nav a[href^="#"], .site-footer a[href^="#"], a[href="#top"]');
    if (!a) return;
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const dest = outer(target);
    if (lenis) lenis.scrollTo(dest, { duration: 1.2 });
    else dest.scrollIntoView({ behavior: 'smooth' });
  });
}
