# Portfolio – Rémi Pyt

Site statique d'une seule page : **Vite** + **JavaScript sans framework**.
Animations au scroll avec **GSAP / ScrollTrigger**, défilement fluide avec **Lenis**,
modèle 3D avec **Three.js** (chargé seulement quand on en a besoin).

---

## 1. Lancer le projet

```bash
npm install        # une seule fois (installe les dépendances dans node_modules/)
npm run dev        # site en local sur http://localhost:5173 (se recharge à chaque sauvegarde)
npm run build      # version de production dans dist/ (à mettre en ligne)
npm run preview    # teste la version de production en local
```

Le build utilise des chemins relatifs (`base: './'` dans `vite.config.js`) : `dist/` fonctionne
tel quel sur GitHub Pages, quel que soit le nom du dépôt.

---

## 2. Le principe à retenir

> **Les textes sont dans `src/data/`, le code dans `src/effects/`, le style dans `src/styles/`.**

Pour changer un contenu, tu n'as presque jamais besoin de toucher au code : tu modifies le
fichier de données de la section, tu sauvegardes, et la page se reconstruit toute seule.

```
index.html                 squelette de la page : les sections vides, le menu, le hero
src/
├── main.js                point d'entrée : charge les styles, démarre Lenis, lance chaque section
├── data/                  ✏️ LE CONTENU (textes, liens, images) — c'est ici que tu modifies
│   ├── about.js              À propos
│   ├── experience.js         Stage (texte, points, modèle 3D)
│   ├── projects.js           Projets principaux (salle 3D)
│   ├── more-projects.js      Autres projets (filtres + cartes)
│   ├── timeline.js           Parcours (frise)
│   ├── posters.js            Mur d'affiches (9 écrans cathodiques)
│   └── contact.js            Contact (email, liens, CV)
├── effects/               ⚙️ LE CODE de chaque section (construit le HTML + anime)
│   ├── hero-name.js          nom « REMI Pyt » ajusté à la largeur de l'écran
│   ├── about.js              section À propos
│   ├── experience.js         Stage : 3 colonnes, points qui s'ouvrent au scroll
│   ├── gallery-fold.js       salle 3D des projets + aimant + apparition des modèles 3D
│   ├── carousel-stack.js     carrousel « pile de tableaux » (flèches)
│   ├── rocket-3d.js          modèle 3D : fusée Félicette
│   ├── adr-3d.js             modèle 3D : diorama du projet ADR
│   ├── robot-3d.js           modèle 3D : diorama du robot autonome
│   ├── collector-3d.js       modèle 3D : borne Collector (Stage)
│   ├── more-gallery.js       « Autres projets » : filtres par thème + grille de cartes
│   ├── timeline.js           frise : axe au milieu, fils et cartes (lignes auto, repère Aujourd'hui)
│   ├── contact.js            section Contact
│   ├── nav.js                menu du haut
│   ├── offscreen.js          masque les sections lourdes hors de l'écran (performance)
│   └── loader.js             écran de chargement (progression, sortie, déblocage du scroll)
├── three/                 🧊 OUTILS 3D partagés par tous les modèles
│   ├── model-viewer.js       moteur commun des modèles 3D (chargement, rendu, cadrage, ombre)
│   ├── three-lite.js         les seules classes de Three.js utilisées (fichier plus léger)
│   └── cel-shading.js        style cel-shading (aplats + contours encre)
└── styles/                🎨 LE STYLE (un fichier CSS par section)
    ├── base.css              couleurs, polices et espacements du thème (variables :root)
    ├── fonts.css             déclaration des polices
    └── hero.css, about.css, experience.css, projects.css, more.css, timeline.css, contact.css, nav.css
public/media/              tes images, vidéos, CV : servis tels quels (chemin './media/…')
docs/                      notes sur les projets (projets.md) et captures de référence
raw/                       fichiers sources lourds — non versionnés (.gitignore)
```

### Ordre de la page

| # | Section | `id` dans `index.html` | Contenu | Code |
|---|---|---|---|---|
| 1 | Hero (le nom) | `#top` | `src/main.js` + `index.html` | `hero-name.js` |
| 2 | À propos | `#about` | `data/about.js` | `effects/about.js` |
| 3 | Stage | `#experience` | `data/experience.js` | `effects/experience.js` |
| 4 | Projets (salle 3D « boîte ») | `#projects` | `data/projects.js` | `effects/gallery-fold.js` |
| 5 | Autres projets | `#more-projects` | `data/more-projects.js` | `effects/more-gallery.js` |
| 6 | Parcours | `#parcours` | `data/timeline.js` | `effects/timeline.js` |
| 7 | Contact | `#contact` | `data/contact.js` | `effects/contact.js` |

`main.js` lance les sections dans cet ordre précis : d'abord les sections fixes (leurs hauteurs
servent à placer les suivantes), puis les sections épinglées dans l'ordre de la page, et le menu
en dernier (il lit les positions finales). **Si tu ajoutes une section, respecte cet ordre.**

---

## 3. Modifier chaque partie

### Images, vidéos et CV
1. Mets le fichier dans `public/media/` (ex. `public/media/portrait.jpg`).
2. Indique son chemin **sans `public`** : `'./media/portrait.jpg'`.

Préfère des images légères (`.webp` ou `.jpg`, 1600 px de large maximum).

**Vidéos dans un carrousel de projet** (`src/data/projects.js` → `media`) :
`{ src: './media/…/demo.mp4', type: 'video', label: '…', poster: './media/…/demo.jpg' }`
(`poster` facultatif : sans lui, la 1re image de la vidéo est affichée).
- Garde-les légères : MP4 H.264, **720p max, ~1,5–2 Mbit/s, sans son si inutile**, avec l'index au
  début du fichier (« faststart ») pour que la lecture démarre tout de suite. Commande type :
  `ffmpeg -i entree.mp4 -vf "scale=-2:720" -c:v libx264 -crf 26 -preset slow -an -movflags +faststart sortie.mp4`
- Pendant la lecture, le modèle 3D du projet se met en pause (sa photo le remplace) pour éviter les
  saccades ; il repart quand la vidéo est en pause.
- On change d'image avec les **flèches sous l'image** (ou ← → au clavier), les points pour aller
  directement à une image ; pas de swipe. Style des flèches : `.carousel-arrow` dans `projects.css`.

**CV** : le CV affiché et téléchargeable (section Contact) est `public/media/CV_Remi_Pyt.pdf`
(chemin dans `src/data/contact.js` → `cv`). Pour le mettre à jour, remplace ce fichier en gardant
le même nom. La version anglaise est rangée dans `raw/cv/CV_Remi_Pyt_EN.pdf` (non publiée, `raw/`
n'est pas versionné) en attendant une version anglaise du site.

### Écran de chargement
| Quoi | Où |
|---|---|
| Le texte (« Rémi Pyt ») | `index.html` → `<p class="loader-name">` (tout en haut du `<body>`) |
| Couleurs, taille, animation de sortie | `index.html` → bloc `<style>` « Écran de chargement » dans le `<head>` |
| Durée minimale / maximale | `src/effects/loader.js` → `MIN_MS` (pas de flash si le site charge vite), `MAX_MS` (jamais bloqué plus longtemps) |

Le HTML et le style sont directement dans `index.html` pour s'afficher **avant** le reste du site.
Un mini-script juste sous l'écran fait avancer la barre pendant que le JS se télécharge, puis
`loader.js` attend les polices et les images, termine la barre et fait remonter l'écran ; le nom du
hero monte alors en place (`hero.css` → règles `.is-loading`). Le scroll est bloqué pendant le chargement.
Pour supprimer l'écran : enlève le `<div class="loader">`, le mini-script et `class="is-loading"` sur `<html>`.

### 1. Hero (le nom en grand)
| Quoi | Où |
|---|---|
| Le nom | `src/main.js` → `initHeroName(..., { first: 'REMI', last: 'Pyt' })` |
| Le sous-titre (« Recherche alternance · … ») | `index.html` → `<p class="hero-tagline">` |
| Les polices du nom | `src/styles/hero.css` → `.hero-word--first` (Bebas Neue) et `.hero-word--last` (Pinyon Script) |
| Le placement de « Pyt » sur « REMI » | `src/styles/hero.css` → `.hero-word--last` : `margin-left` (chevauchement), `top` (hauteur), `font-size` (taille) |
| Les couleurs des lettres au survol | `src/effects/hero-name.js` → `POP_COLORS` |

Le nom se redimensionne tout seul pour remplir la largeur de l'écran ; le sous-titre prend
exactement la même largeur (sur mobile, il passe sur plusieurs lignes).

### 2. À propos — `src/data/about.js`
- `photo` : chemin de ta photo (ou `null` pour un emplacement vide), `photoAlt` : sa description.
- `lead` : la grande phrase d'accroche. `intro` : le paragraphe de présentation.
- `badges` : petites pastilles posées sur la photo (âge, ville, permis…). `status` : pastille sous la
  photo avec un point vert qui pulse (disponibilité).
- `stats` : chiffres clés (`value` en grand + `label`), en tuiles ; la 1re est en jaune.
- `passions` : cartes « En dehors des cours » (2 × 2) : `icon` (`bike`, `team`, `pen`, `globe` ; dessins
  dans `ICONS` de `effects/about.js`), `title`, `text`, et facultatifs `href` + `linkLabel` (lien en bas).
- `skills` : compétences par groupe (`group` + liste `items`).
- `languages` : `name`, `note` (niveau écrit) et `level` (remplissage de la barre, de 0 à 1).
- Vide une liste pour masquer son bloc. Titres des blocs : `src/i18n.js` → `about`.

### 3. Stage — `src/data/experience.js`
La borne Collector en 3D au centre de l'écran, un texte fixe à gauche, des points à droite.
Sur ordinateur, la section reste fixe le temps de faire défiler les points (un seul ouvert à la
fois, avec un compteur « 01 / 04 » et une barre de progression). Sur mobile, tout est empilé et ouvert.
- `eyebrow`, `company`, `role` : sur-titre, nom de l'entreprise, poste.
- `summary` : le texte fixe de gauche (les grandes lignes). `facts` : petites infos libellé / valeur.
- `model` + `figure` : modèle 3D du centre (clé de `VIEWERS` dans `effects/experience.js`) et sa légende.
- `points` : les points de droite (`title`, `text`, `tags`, `part`). Ajoute ou retire des points librement :
  la longueur du scroll s'adapte (`STEP` dans `effects/experience.js` = scroll par point).
- `part` : la pièce de la borne que le point montre. Un trait jaune part du titre du point ouvert et
  pointe cette pièce sur le modèle 3D (il suit la rotation). Clés possibles (`PARTS` dans
  `effects/collector-3d.js`) : `'motor-board'` (carte moteur), `'can-node'` (nœud CAN/PoE, avec les
  impulsions sur le bus et les ondes OTA), `'power-board'` (carte 230 V + alimentation), `'linux-board'`
  (carte Linux) et `'screen'` (écran avec un terminal Linux). Les cartes étant cachées dans la borne,
  le caisson passe en « rayons X » (transparent, arêtes dessinées) pour les montrer ; `'screen'` garde
  la borne opaque. Sans `part`, pas de trait et la borne reste normale.

### 4. Projets principaux (salle 3D) — `src/data/projects.js`
Les projets sont présentés dans une salle 3D : sur ordinateur, une « boîte » avec le texte sur le
mur de gauche, le carrousel sur le mur de droite et le modèle 3D au fond. On passe d'un projet à
l'autre en scrollant, et un « aimant » recentre le projet le plus proche quand on ralentit.

| Champ | Rôle |
|---|---|
| `title` | titre (affiché entre parenthèses) |
| `subtitle` | ligne en rouge-orangé sous le titre |
| `description`, `tags`, `year` | facultatifs (non affichés s'ils sont absents) |
| `media` | visuels du carrousel : `{ color, ratio, label }` (`ratio` = largeur / hauteur) |
| `model` | facultatif : nom d'un modèle 3D (ex. `'rocket'`), affiché au fond de la salle |

> **Modèles 3D désactivés pour l'instant** : `src/effects/gallery-fold.js` → `SHOW_MODELS = false`.
> Les champs `model` sont gardés dans les données ; remets `SHOW_MODELS = true` pour les réafficher.
> (La borne Collector de la partie Stage n'est pas concernée.)

**Modèle 3D** (projets avec `model`) : il n'apparaît que quand la salle est calée sur ce projet,
et disparaît au moindre scroll (aucun calcul 3D pendant le défilement).
Pendant le défilement, une « photo » du modèle (image plate prise une fois dans sa pose de
départ, `snapshot()` dans `src/three/model-viewer.js`) glisse à sa place au même rythme que les
projets : on voit les modèles passer sans aucun rendu 3D. À l'arrêt, la vraie 3D apparaît en fondu
par-dessus et la photo s'efface (classe `is-live`). Les photos sont reprises si l'écran change de taille.
En attendant que Three.js et les modèles soient chargés, une **image fixe** de chaque modèle
(`public/media/model-shots/<model>.webp`, ex. `rocket.webp`) est affichée tout de suite à la même
place ; la photo prise en direct la remplace dès qu'elle est prête. Si tu modifies un modèle 3D,
pense à refaire son image (capture du modèle dans sa pose de départ, fond transparent).
Une ombre simple (tache floue en CSS) apparaît avec lui sur le sol de la salle et s'efface pendant
les gros plans (le modèle renvoie `zoom` dans `frame`) ; sa forme selon le modèle (bâton pour la
fusée) se règle dans `projects.css` → `.floor-shadow` et `.scene[data-model='…']`.

⚠️ **Photos du carrousel** : pour l'instant, le carrousel n'affiche que des blocs de couleur
(`color`). L'affichage des vraies images (`src`) reste à brancher dans `carouselHTML()`
(`src/effects/gallery-fold.js`) le jour où les photos sont prêtes.

**Projecteur** : la lumière du mur s'éteint pendant le scroll et se rallume quand la salle est
calée sur un projet. Réglages dans `.box-3d` (ordinateur) et `.wrapper-3d` (mobile) de
`src/styles/projects.css` : `--spot-x`
(position), `--spot-w` (largeur du projecteur), `--beam-spread` (ouverture du faisceau),
`--beam-length` (longueur), `--beam` (intensité). Durées d'extinction / d'allumage : bloc
« Projecteur : éteint pendant le scroll » du même fichier.

**La salle « boîte »** (ordinateur) : une boîte en perspective à 5 faces. Texte sur le mur de
gauche, carrousel sur le mur de droite, modèle 3D au fond sous le projecteur. Sur mobile, la salle
passe automatiquement en disposition « plafond + mur + sol » (les murs en biseau seraient trop
étroits pour du texte) : texte, modèle 3D et photos empilés sur le mur.
Réglages en haut de `gallery-fold.js` → `BOX` :
- `w`, `h` : taille du fond (part de l'écran) — plus petit = murs plus larges ;
- `wallAngle`, `floorAngle` : ouverture des murs et du plafond/sol (90 = angle droit, moins = plus doux) ;
- `perspective` : distance de la caméra (plus grand = moins de déformation).

**L'aimant** : à la fin d'un geste, la salle se cale sur un projet, en tenant compte du sens du
scroll (au-delà de 20 % vers le projet suivant, on y va ; sinon on revient). Avec la molette, il
agit dès qu'on arrête de tourner la molette, sans attendre la fin de la glisse. Réglages dans
`gallery-fold.js` → `MAGNET` :
- `threshold` : part du chemin à dépasser pour changer de projet (0.2 = 20 %) ;
- `outside` : portée de l'aimant juste avant le premier / après le dernier projet ;
- `wheelIdle`, `scrollIdle` : délai (ms) qui marque la fin d'un geste ;
- `duration` : durée du recalage (s).

### 5. Autres projets (filtres + cartes) — `src/data/more-projects.js`
En-tête : titre à gauche ; à droite, la phrase d'intro et des **boutons de filtre** (« Tout » + un
bouton par thème utilisé). Un clic sur un thème ne garde que ses projets (les cartes glissent à
leur nouvelle place). Dessous, une **grille de cartes** : 3 colonnes (2 sur tablette, 1 sur
téléphone). Chaque carte est **blanche** : visuel dans un encart arrondi (fond clair neutre à petits
points, 3 premiers tags en légende, flèche jaune au survol), numéro + thème (« 01 · Systèmes
embarqués »), titre, ligne « ce que c'est », description, tags en pastilles et bouton « Code source ↗ »
(ou la mention « Dépôt privé »). Couleur du texte des cartes : `--card-ink` dans `.more-card` (`more.css`).
Un clic sur la carte ouvre une fenêtre avec les visuels (images, vidéo), la description et le lien.
Une ligne par projet (sans date) : `title`, `kind`, `theme`, `tags`, `description`, `github`,
`image` (icône), et facultatifs `images` / `video` (visuels de la fenêtre).
- `kind` : ce que c'est + l'architecture technique en une ligne, ex. `'Jeu vidéo · boucle de jeu,
  interactions et gameplay'`.
- `cover` : image du haut de la carte, dans `public/media/covers/`. Soit une **illustration .svg**
  (petite scène animée dans les couleurs du site, fond transparent : le fond à points passe
  derrière ; les animations s'arrêtent si « réduire les animations » est activé), soit une
  **capture d'écran .webp** (≈ 900 px de large) qui remplit tout le cadre. Sans `cover`, c'est
  l'icône `image` qui s'affiche. Les .svg se modifient dans n'importe quel éditeur de texte ou Figma.
- `theme` : bouton de filtre (avec sa pastille de couleur) et thème écrit au-dessus du titre. Thèmes (nom, couleur) : objet `themes` en haut du fichier.
- L'ordre de la liste = l'ordre des cartes.
- Code : `src/effects/more-gallery.js` (`CAPTION_TAGS` = nombre de tags en légende du visuel) ;
  style : `src/styles/more.css`. Textes des boutons : `src/i18n.js` → `more`.
- Les textes autour du titre de la section sont dans `index.html` (`#more-projects`).

### 6. Parcours (frise) — `src/data/timeline.js`
Frise à l'échelle du temps, **axe au milieu** : la formation au-dessus, l'expérience (et ce qui
est à venir) en dessous. Chaque expérience est une **carte aussi large que sa durée** (de `start`
à `end`), avec une icône à son départ (toque = formation, mallette = expérience, étoile = à venir)
et un pointillé qui relie ce départ à sa date sur l'axe. L'année en cours est écrite en grand sur l'axe. Pour forcer un côté : `side: 'haut'` ou `side: 'bas'`. Chaque élément : `start`, `end`, `type`, `title`, `place`, `text`
(l'ordre dans le fichier n'a pas d'importance).
- Dates : `'AAAA-MM'` (ex. `'2023-03'`) ou `'AAAA'`. Pour `end`, `'AAAA'` seul = jusqu'à fin décembre.
- Les dates de la carte (« 2023 → 2028 », ou « 2025 août – déc. » sur une seule année ; les dates
  complètes au survol) et le badge « En cours » sont écrits automatiquement : ne les répète pas dans `place`.
- Sans `end` : événement ponctuel, affiché comme un jalon (losange) sur l'axe (ex. le bac).
- `type` donne la couleur : `'formation'` (bleu), `'experience'` (accent) ou `'futur'` (carte en pointillés).
- De chaque côté de l'axe, les cartes qui se chevauchent sont rangés **automatiquement** sur des
  lignes différentes (les plus longs près de l'axe). Ajouter un élément suffit, rien à placer à la main.
- La partie d'une carte qui dépasse la date du jour est hachurée (à venir), et un repère
  « Aujourd'hui » se place tout seul.

Réglages en haut de `src/effects/timeline.js` :
- `FROM` / `TO` : première année et fin de la règle.
- `EXPAND_FROM` : avant cette année, les années sont resserrées (largeur `COMPRESS`, ex. 0.32 =
  un tiers d'année normale) ; seule l'année `FROM` y est écrite.
- `CARD_MIN` : largeur minimale d'une carte en années (une période plus courte prend cette largeur
  pour que le texte tienne) ; le texte fait `0.92 * --yw` de large (`.thread-body` dans `timeline.css`).
- Icônes : `ICONS` (petits dessins SVG, un par `type`).
- Largeur d'une année : `--yw` dans `src/styles/timeline.css`. La hauteur d'une ligne s'adapte
  toute seule à la carte la plus haute.

Au scroll, la frise défile, l'axe se remplit, et le texte d'une longue carte reste collé au bord
gauche de l'écran tant que la carte est visible (il s'arrête au bout de la carte). Les positions
sont mesurées une fois ; pendant le scroll, il n'y a que des déplacements (aucune mise en page).
Les descriptions (`text`) ne s'affichent que sur les écrans assez hauts (> 1000 px) ; sous 820 px,
le lieu (`place`) est masqué aussi.

### 7. Contact — `src/data/contact.js`
- `title`, `text` : titre et phrase d'invitation.
- `email` : ton adresse (affichée en grand, cliquable).
- `links` : boutons (`label` + `href`). Un lien sans `href` s'affiche en pointillés (à compléter).
- `cv` : chemin du PDF dans `public/media/`.
- `footer` : le pied de page, tout en bas du site. Grand nom + `tagline`, `status` (pastille avec un
  point vert qui pulse), colonne « Navigation » (liens vers les sections, mêmes noms que le menu) et
  colonne `linksTitle` (email, `links` et CV, repris d'au-dessus). Style : `contact.css` →
  `.site-footer` ; code : `footerHTML` dans `src/effects/contact.js`.

### 6 bis. Mes créations (mur de photos) — `src/data/posters.js`
Section entre la frise et Contact : un titre « Mes créations » avec une phrase d'intro (textes dans
`src/i18n.js` → `contact.postersTitle` / `contact.postersText`), puis le mur d'affiches qui fait
exactement un écran de haut : les affiches, de tailles différentes, imbriquées bord à bord sur une
grille de **16 colonnes × 10 lignes**. Les affiches mises en avant (Kanagawa au centre, LANcelot,
Tournoi Smash, Tournoi Inetum, Rezal) ont les plus grandes cases.
- Une ligne par affiche : `src`, `title`, position `x`, `y` (case de départ, 0 = en haut à gauche),
  taille `w`, `h` (en cases), `featured: true` pour la mettre en avant (sur téléphone : toute la
  largeur). Les rectangles doivent couvrir les 160 cases sans se chevaucher (plan en haut du fichier).
- Logos : `bg: '#couleur'` remplit l'espace autour avec la couleur du fond du logo (il paraît
  remplir la case sans être rogné : Félicette, Efrei 3D) ; `fit: 'cover'` remplit la case en
  rognant les bords (logo Pandora, dont le fond déborde largement).
- Images : `public/media/posters/` en **.webp** (≈ 1600 px de large pour les grandes, 1100 px pour
  les autres). Chaque affiche est montrée en entier ; l'espace autour est rempli par la même image
  floutée (pas de bandes noires).
  ⚠️ Certaines images exportées en HDR (profil couleur « ITU-R 2100 PQ ») paraissent ternes et
  sombres si on les convertit sans leur profil : les convertir en **sRGB** avant (ex. Pillow
  `ImageCms.profileToProfile`, ou « Exporter en sRGB » dans ton logiciel).
- Clic sur une photo : l'affiche s'ouvre en grand (← → pour passer à la suivante, Échap pour fermer).
- Sur téléphone, le mur devient une grille de 2 colonnes.
- Code : `src/effects/posters.js` ; style : `src/styles/posters.css` (`gap` = trait entre les photos).
  Textes (titre, intro, boutons) : `src/i18n.js` → `contact.poster…`. Le menu y devient
  transparent (`nav.css`) ; dans le menu, la section est couverte par « Contact ».

### Aimant entre les vues — `src/effects/magnet.js`
Quand on arrête de scroller entre deux vues, la page se cale sur l'une d'elles pour que le contenu
soit au centre de l'écran (comme les scènes de projets) : celle vers laquelle on allait si on a
parcouru plus de 20 % de l'écart, sinon on revient.
- Vues cadrées : accueil, À propos, mur d'affiches, Contact (liste dans `src/main.js` →
  `initSectionMagnet`) + toutes les sections épinglées (Stage, Projets, Autres projets, Parcours),
  trouvées automatiquement. Dans une section épinglée ou plus haute que l'écran, on défile librement.
- Réglages en haut du fichier (`MAGNET`) : `threshold` (0.2 = 20 %), `duration` (durée du recalage).
- Désactivé sur téléphone / écran tactile et si « réduire les animations » est activé.

### Menu du haut — `index.html` → `<nav class="site-nav">`
Chaque lien pointe vers l'`id` d'une section. `data-sections` liste les sections pour lesquelles
le lien est mis en avant (ex. « Projets » couvre `projects` et `more-projects`).

### Couleurs et polices du site — `src/styles/base.css`
Toutes les couleurs sont des variables dans `:root` : `--bg` (fond crème), `--text` (encre),
`--accent` (rouge-orangé), `--text-muted`, `--line`… Changer une variable la change partout.

`--accent-ink` : version foncée de l'accent, utilisée pour les **textes** en couleur d'accent
(sur-titres, liens, dates, cartes « Expérience »). Si ton accent est clair (ex. jaune), garde ici une
teinte foncée de la même couleur, sinon ces textes deviennent illisibles. `--on-accent` : couleur du
texte posé sur un bouton accent. Le reste (murs de la salle, ombres, fond des cartes) est calculé à
partir de `--bg` et `--text` : il suit tout seul. Seuls l'écran de chargement (`index.html`), les
icônes (`public/media/projects/*.svg`), les thèmes des « Autres projets » (`themes`) et les
couleurs 3D (`cel-shading.js` → `INK`) sont à changer à la main.

Verts de fond : `--deep` (sections Stage, Mes créations et Contact), `--stage-bg` (vert olive, sert seulement à éclaircir le vert du filtre actif des « Autres projets ») et `--on-deep`
(texte posé dessus). Ces sections inversent les couleurs du thème (`experience.css` → bloc
`.experience`, `contact.css` → bloc `.contact`), et le menu passe en sombre sur elles (`nav.css`,
dernière règle).

Couleurs des titres (même bloc `:root`) :
- `--title` : les titres (« Parcours », « Autres projets », « The Keepers », noms des projets, Contact…) ;
- `--title-mark` : le rectangle jaune derrière les titres ;
- `--hero-first` / `--hero-last` : « REMI » et « Pyt » dans l'accueil.

Par défaut elles reprennent `--text` et `--accent` ; mets une couleur à la place, ex. `--title: #2b5bff;`.
Les polices sont déclarées dans `src/styles/fonts.css` et installées via npm (`@fontsource/…`).
Les deux polices du nom sont préchargées dans `index.html` (`<link rel="preload">`).

---

### Ambiance : vignettage et aberration chromatique — `src/styles/ambient.css`
- **Vignettage** (bords de l'écran assombris, `.fx-vignette`) : `--vignette` pour l'intensité, et
  `--vignette-light` pour la part gardée sur les sections claires (plus fort sur Stage, Mes créations et Contact).
- **Aberration chromatique** : fines franges rouge / bleue sur les grands titres (`text-shadow`).

### Décors de fond (formes vertes et jaunes) — `src/effects/deco.js`
Des formes décoratives (taches, grilles de points, anneaux, petites croix, arcs, disques,
demi-disques, étoiles, pistes de circuit imprimé ; derrière les « Autres projets », de grosses formes
de couleur et quelques morceaux de routage qui dépassent entre les cartes)
habillent le fond de À propos, Stage, Projets, Autres projets, Parcours, Mes créations et Contact, pour relier les
sections entre elles. Tout se règle dans `DECOR` en haut du fichier : pour chaque section, la liste
des formes (`shape`, `color`, position `top` / `right` / `bottom` / `left`, `size`, `rotate`,
`opacity`, `float` pour qu'elle flotte doucement, `cover` pour qu'elle remplisse toute la section). Calque et animation : `src/styles/deco.css`.

## 4. La 3D

Chaque modèle (`src/effects/*-3d.js`) ne contient que **sa construction et son animation**.
Tout le reste est commun, dans `src/three/model-viewer.js` : chargement différé de Three.js,
rendu à 60 images/s seulement quand le modèle est affiché, cadrage sur sa zone, lumière du
projecteur, ombre sur le mur, suivi de la souris.
Options utiles : `onFrame(out)` est appelée à chaque image avec ce que renvoie `frame` (ex. les
positions à l'écran `anchors` des pièces, utilisées par le trait du Stage) ; l'objet renvoyé par
`createModelViewer` expose `state` (modifiable de l'extérieur, ex. `state.part`) et `refresh()`.

### La fusée Félicette — `src/effects/rocket-3d.js`
Construite en code avec des formes simples (pas de fichier 3D). Réglages en haut du fichier :

| Constante | Rôle |
|---|---|
| `COLORS` | couleurs du corps, de l'encre, des aérofreins, de la carte |
| `R`, `NOSE`, `BAY`, `BRAKES`, `BOTTOM` | dimensions : rayon, ogive, baie électronique, aérofreins |
| `BRAKES.maxAngle` | angle d'ouverture maximal des aérofreins |
| `SEGMENTS` | finesse des cylindres (plus = plus rond, plus coûteux) |
| `TILT` | inclinaison : diagonale à l'écran et pointe vers le visiteur |
| `PARALLAX` | amplitude du suivi de la souris |
| `ZOOM_DISTANCE` | distance du gros plan sur la carte (plus petit = la fusée déborde plus) |

Animation (≈ 10 s en boucle) : tour sur elle-même → aérofreins → zoom sur la carte → retour.

### ADR — `src/effects/adr-3d.js`
Diorama du fonctionnement d'ADR : 3 modules (boîtier, caméra, GPS, centrale inertielle) en
triangle sur un plateau quadrillé, l'ordinateur central au milieu, un drone qui vole en boucle.
Animation (9 s en boucle) : les caméras balaient le ciel → elles repèrent le drone (voyants
rouges) → les 3 rayons convergent sur lui (triangulation) et une mire se referme → les paquets de données (TCP) filent vers l'ordinateur central.
La caméra reste en plan large (pas de zoom ; pour le remettre : tween de `focus` dans `timeline`).
Réglages en haut du fichier : `COLORS`, `PLATE_R` (taille du plateau), `MODULE_R` /
`MODULE_ANGLES` (position des modules), `FLIGHT` (trajectoire et vitesse du drone),
`ORBIT_SPEED` (rotation du plateau), `TILT` (inclinaison), `radius` (taille dans la zone).

### Robot autonome — `src/effects/robot-3d.js`
Diorama du robot (kit Adeept PiCar-B2 : châssis noir, jantes bleues, tête avec capteur à
ultrasons et caméra, pince avant) qui met en avant la vision et les déplacements guidés par
capteurs : il suit une ligne noire (capteurs infrarouges allumés en rouge), son champ de vision
est visible devant lui, il émet des ondes ultrasons et contourne un obstacle, puis tourne la tête
pour lire un panneau fléché (la flèche s'allume). Le trajet est continu (≈ 18 s par tour) ;
la caméra reste en plan large (pas de zoom ; tween de `focus` dans `timeline` pour le remettre). Réglages en haut du fichier : `COLORS`, `TRACK_R`
(rayon de la ligne), `SPEED` (vitesse), `OBSTACLE_ANGLE` / `SIGN_ANGLE` (position de l'obstacle
et du panneau sur le tour), `DETOUR` (contournement), `ROBOT_SCALE`, `SIGN_SCALE`, `radius`.

### Borne Collector (Stage) — `src/effects/collector-3d.js`
Version simple de la borne The Keepers, d'après les visuels de la marque : caisson gris clair au
bord supérieur arrondi, arrière noir (limite courbe sur le côté), bandeau noir en haut de la face
avant (fente de dépôt + voyant, écran rouge), bandes rouges devant et sur le côté (bande + chevron).
Un câble d'alimentation sort du bas de la face arrière, au milieu, et serpente au sol jusqu'à sa fiche.
En boucle (≈ 5 s) : une bouteille arrive devant la fente et y entre, puis le voyant passe au vert
et une coche s'affiche à l'écran. La borne est vue de trois quarts (`TURN`), sur une ombre douce,
et on peut la faire tourner en la glissant à gauche / à droite (option `rotatable` du moteur ;
sensibilité et élan : `SPIN_PER_PX` et `SPIN_FRICTION` dans `src/three/model-viewer.js`).
Elle n'est pas dans une salle : le moteur utilise la zone de la figure comme scène.
Optimisations : pièces de même couleur fusionnées (19 dessins par image), aucune ombre calculée
(`shadows: false`, l'ombre au sol est peinte), et aucune image redessinée tant que rien ne bouge :
`frame` renvoie `idle: true` et le moteur garde l'image précédente.
Réglages en haut du fichier : `COLORS`, `W` / `H` / `D` (dimensions), `ROUND` (arrondi),
`BACK_Z` (début de l'arrière noir), `PANEL` / `SLOT` (bandeau, fente), `BOTTLE` (trajet),
`TILT`, `TURN`, `radius` (taille dans la zone).
Intérieur (vue « rayons X ») : cartes électroniques, alimentation, moteur brushless + convoyeur,
bus CAN, câbles PoE et secteur. `PARTS` donne pour chaque pièce sa position (point visé par le trait),
si elle demande la vue rayons X (`xray`) et son animation (`fx` : LED qui clignote, impulsions CAN,
terminal). `XRAY_OPACITY` règle la transparence du caisson.

### Le réglage commun d'une animation
Dans chaque modèle, `timeline(tl, state)` décrit la boucle : chaque ligne anime une valeur de
`state` (de … à …), avec sa durée et son moment de départ (dernier nombre, en secondes).
`frame(...)` lit ces valeurs à chaque image pour placer les objets.

### Le cel-shading — `src/three/cel-shading.js` (commun à tous les modèles)
- `TONES` : les 3 niveaux de lumière (ombre, mi-ton, lumière), de 0 à 255.
- `INK` : couleur des contours. `OUTLINE_PX` : épaisseur des contours, en pixels.

### Ajouter un nouveau modèle 3D à un projet
1. Crée `src/effects/mon-modele-3d.js` en t'inspirant de `adr-3d.js` (le plus simple à lire).
   Il décrit le modèle (détails en tête de `src/three/model-viewer.js`) :
   ```js
   import { createModelViewer } from '../three/model-viewer.js';
   const monModele = {
     radius: 5,                         // taille : la sphère qui doit tenir dans la zone
     state: { ouverture: 0 },           // valeurs animées
     setup({ THREE, cel, scene }) {     // construit le modèle (une fois)
       const mesh = new THREE.Mesh(geometrie, cel.material(0xf6efe4)); // matériau en aplats
       cel.outline(mesh);                                              // contour encre
       scene.add(mesh);
       return { mesh };
     },
     timeline(tl, state) { tl.to(state, { ouverture: 1, duration: 2 }, 0); }, // boucle
     frame({ data, state, t, pointer }) { data.mesh.rotation.y = state.ouverture; },
   };
   export const createMonModeleViewer = (el, options) => createModelViewer(el, monModele, options);
   ```
2. Si tu utilises une classe de Three.js absente de `src/three/three-lite.js`, ajoute-la à la liste.
3. Déclare-le dans `src/effects/gallery-fold.js` → `const VIEWERS = { rocket: …, adr: …, monModele: createMonModeleViewer }`.
4. Dans `src/data/projects.js`, ajoute `model: 'monModele'` au projet.

### Ce qui garde la 3D rapide (à conserver dans les futurs modèles)
- Three.js n'est téléchargé qu'à l'approche de la salle, quand le navigateur est inactif.
- Rendu uniquement quand le modèle est affiché, plafonné à 60 images/s, coupé dès qu'on scrolle.
- Résolution limitée à 1,5× (1× sur mobile).
- Pièces fixes fusionnées (`mergeGeometries`) : la fusée fait 11 objets et ~24 rendus par image.
- Matériaux partagés entre objets identiques (ex. les 3 modules d'ADR utilisent les mêmes).
- Ombre en 512 px, recalculée seulement quand elle est visible.

---

## 5. Bon à savoir
- **Rechargement de la page** : on repart toujours du haut (début de `src/main.js`). C'est la
  convention pour les sites à sections épinglées : la position restaurée par le navigateur
  tomberait au milieu d'une animation. Une ancre dans l'adresse est respectée : `…/#projects`
  amène directement à la section (géré dans `src/effects/nav.js`).
- **Accessibilité** : si le visiteur a activé « réduire les animations » dans son système, Lenis est
  désactivé, la fusée reste immobile (aérofreins ouverts) et la frise ne s'épingle pas.
- **Sections épinglées** : la salle 3D et la frise restent fixes pendant qu'on
  scrolle. ScrollTrigger ajoute autour d'elles un espace (« pin-spacer ») : c'est normal.
- **Après une modification de mise en page**, si une animation semble décalée, recharge la page :
  les positions sont recalculées au chargement et quand la fenêtre change de taille.
- **Performance** :
  - Les sections lourdes (Stage, salle des projets, autres projets, frise) sont masquées quand elles sont
    loin de l'écran (`hideWhenOffscreen` dans `src/main.js`, classe `is-offscreen`) : leurs calques
    de carte graphique disparaissent, sinon le navigateur les réorganise à chaque image, même hors
    écran. Une nouvelle section avec beaucoup d'effets 3D CSS peut être ajoutée à la liste.
  - Les gros travaux 3D (chargement de Three.js, construction, compilation, photos des modèles)
    attendent que la page soit immobile depuis 250 ms (`whenIdle` dans `src/three/model-viewer.js`) :
    ils ne figent jamais le scroll.
  - Éviter `will-change` sur de nombreux petits éléments : chaque calque créé en entraîne d'autres
    (les éléments qui le chevauchent), et l'ensemble coûte plus cher que ce qu'il économise.
