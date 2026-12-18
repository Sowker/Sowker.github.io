// Mur de photos (section plein écran entre la frise et Contact) : mes affiches.
//
// Le mur est une grille de 16 colonnes × 10 lignes qui remplit tout l'écran. Chaque photo occupe
// un rectangle de cases : `x`, `y` = case de départ (0 = colonne / ligne en haut à gauche),
// `w`, `h` = largeur et hauteur en cases. Les rectangles doivent couvrir toute la grille sans se
// chevaucher (16 × 10 = 160 cases). Plan actuel :
//
//   LANcelot (5×3)   | BDX | Liberté (4×3)          | Pandora × Continental (5×3)
//   EcoCup | Séance  | KANAGAWA (6×4)              | Félicette | Kanagawa V2
//   Forum  | Logo 3D | KANAGAWA                    | Pandora   | Mario Kart
//   Inetum (5×3)     | Tournoi Smash (6×3)         | Rezal (5×3)
//
// `featured` : affiche mise en avant (sur téléphone, elle prend toute la largeur).
// Par défaut, l'affiche est montrée en entier et l'espace autour est rempli par l'image floutée.
// `bg: '#couleur'` : remplit plutôt cet espace avec une couleur unie (celle du fond du logo :
//   le logo paraît remplir la case sans être rogné).
// `fit: 'cover'` : l'image remplit toute la case quitte à rogner les bords (logo très large).
// Images dans public/media/posters/ (versions web .webp). Une case sans `src` reste vide.
// Un clic sur une photo l'affiche en grand.
// Sur téléphone, le mur devient une grille de 2 colonnes (dans l'ordre de cette liste).

const P = './media/posters/';

export const posters = [
  { src: `${P}lancelot.webp`, title: 'LANcelot', x: 0, y: 0, w: 5, h: 3, featured: true },
  { src: `${P}affiche-bdx.webp`, title: 'Affiche BDX', x: 5, y: 0, w: 2, h: 3 },
  { src: `${P}liberte-guidant-le-peuple.webp`, title: 'La Liberté guidant le peuple', x: 7, y: 0, w: 4, h: 3 },
  { src: `${P}pandora-continental.webp`, title: 'Pandora × Le Continental', x: 11, y: 0, w: 5, h: 3 },

  { src: `${P}ecocup-hike-efrei.webp`, title: 'EcoCup Hike Efrei', x: 0, y: 3, w: 3, h: 2 },
  { src: `${P}seance.webp`, title: 'La séance est ouverte !', x: 3, y: 3, w: 2, h: 2 },
  { src: `${P}kanagawa.webp`, title: 'Kanagawa — Tournoi Smash Bros', x: 5, y: 3, w: 6, h: 4, featured: true },
  { src: `${P}logo-felicette.webp`, title: 'Logo Félicette', x: 11, y: 3, w: 2, h: 2, bg: '#ffffff' },
  { src: `${P}kanagawa-v2.webp`, title: 'Kanagawa V2 — Tournoi Mario Kart', x: 13, y: 3, w: 3, h: 2 },

  { src: `${P}forum-asso.webp`, title: 'Forum des associations', x: 0, y: 5, w: 3, h: 2 },
  { src: `${P}logo-efrei-3d.webp`, title: 'Logo Efrei 3D', x: 3, y: 5, w: 2, h: 2, bg: '#2d552e' },
  { src: `${P}logo-pandora.webp`, title: 'Logo Pandora', x: 11, y: 5, w: 2, h: 2, fit: 'cover' },
  { src: `${P}mario-kart.webp`, title: 'Tournoi Mario Kart', x: 13, y: 5, w: 3, h: 2 },

  { src: `${P}tournoi-inetum.webp`, title: 'Tournoi Mario Kart Inetum', x: 0, y: 7, w: 5, h: 3, featured: true },
  { src: `${P}tournoi-smash.webp`, title: 'Tournoi Smash', x: 5, y: 7, w: 6, h: 3, featured: true },
  { src: `${P}rezal.webp`, title: 'Rezal — Tournoi Smash Bros', x: 11, y: 7, w: 5, h: 3, featured: true },
];
