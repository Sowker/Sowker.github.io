// Sections lourdes hors de l'écran : leur contenu est masqué (visibility: hidden, voir base.css).
//
// Pourquoi : certains éléments (cartes 3D qui se retournent, frise qui défile…) occupent chacun un
// « calque » de la carte graphique. Le navigateur réorganise TOUS les calques de la page à chaque
// image, même ceux qui sont loin de l'écran : 50 calques inutiles ralentissent tout le site.
// Masquer le contenu hors écran supprime ces calques sans rien changer à la mise en page
// (les tailles et positions restent identiques, ScrollTrigger n'est pas perturbé).
//
// La marge (MARGIN) fait réapparaître le contenu un peu avant qu'il n'entre à l'écran.

const MARGIN = '300px 0px';

/** @param {...Element} sections */
export function hideWhenOffscreen(...sections) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.target.classList.toggle('is-offscreen', !e.isIntersecting)),
    { rootMargin: MARGIN },
  );
  sections.filter(Boolean).forEach((s) => io.observe(s));
}
