// Borne Collector (The Keepers) : le modèle et son animation, version simple
// (le reste est dans src/three/model-viewer.js).
//
// D'après les visuels de la marque : caisson gris clair au bord supérieur arrondi, arrière noir
// (limite courbe sur le côté), bandeau noir en haut de la face avant avec la fente de dépôt et
// l'écran rouge, bandes rouges sur la face avant et sur le côté (bande + chevron).
// En boucle : une bouteille arrive devant la fente, y entre, puis la borne valide le dépôt
// (voyant vert + coche à l'écran). La borne est vue de trois quarts, posée sur une ombre douce ;
// on peut la faire tourner en la glissant à gauche / à droite.
//
// Vue « rayons X » : la page choisit une pièce (`state.part`, voir PARTS) ; si cette pièce est
// cachée dans la borne, le caisson devient presque transparent (seuls ses contours restent, en
// trait clair) et l'intérieur apparaît : cartes électroniques, moteur brushless sous la fente,
// bus CAN, alimentation, carte Linux derrière l'écran. Chaque pièce a un point d'ancrage projeté
// à l'écran (`anchors`) : la page y relie le texte qui en parle (trait, voir experience.js).
//
// Performance : pièces de même couleur fusionnées (une seule géométrie = un seul dessin),
// peu de facettes, et aucune image recalculée tant que rien ne bouge (`idle` → model-viewer.js).

import { createModelViewer } from '../three/model-viewer.js';

const COLORS = {
  body: 0xd6d6d2, // caisson gris clair
  back: 0x2e2e2e, // arrière noir
  panel: 0x262626, // bandeau noir de la face avant
  slot: 0x0d0d0d, // fente de dépôt
  red: 0xe8322a,
  screen: 0xf4f4f2,
  led: 0x6fbfa8, // voyant au repos
  ledOk: 0x3dff9a, // voyant qui valide le dépôt
  check: 0x16110e,
  bottle: 0xeef0f0,
  cable: 0x1f1f1f, // câble d'alimentation
  // Intérieur (vue rayons X)
  pcb: 0x2e7d4f, // circuit imprimé vert
  chip: 0x1c1c1c,
  connector: 0xf2f2ee,
  metal: 0x9aa3a6,
  relay: 0x2f5fa8,
  bus: 0xe0a91b, // bus CAN
  pulse: 0xffe680, // paquets de données sur le bus
  edge: 0xf3f8ee, // contours du caisson en rayons X
};

// Pièces que la page peut montrer (clé `part` des points dans src/data/experience.js) :
// anchor = point d'ancrage (repère de la borne : x vers la droite, y vers le haut, z vers l'avant),
// xray = la pièce est à l'intérieur (caisson rendu transparent), fx = petite animation.
export const PARTS = {
  'motor-board': { anchor: [0.53, 1.3, 0.2], xray: true, fx: 'blink' }, // carte contrôle moteur brushless
  'can-node': { anchor: [0.53, 2.0, -0.35], xray: true, fx: 'can' }, // nœud CAN / PoE (mises à jour OTA)
  'power-board': { anchor: [0.53, 0.55, 0.2], xray: true }, // carte de pilotage 230 V + alimentation
  'linux-board': { anchor: [0.36, 1.86, 0.62], xray: true }, // carte Linux derrière l'écran
  screen: { anchor: [0.36, 1.98, 0.95], xray: false, fx: 'terminal' }, // écran (Linux embarqué)
};
const XRAY_OPACITY = 0.12; // opacité du caisson en vue rayons X

const W = 1.6; // largeur (face avant)
const H = 2.4; // hauteur
const D = 1.7; // profondeur
const FRONT = D / 2; // z de la face avant
const ROUND = 0.32; // arrondi du bord avant-haut
const BACK_Z = -0.25; // début de la partie noire (z), sur le côté
const PANEL = { y: H - 0.5, h: 0.62 }; // bandeau noir (centre, hauteur)
const SLOT = { x: -0.32, w: 0.44, h: 0.4 }; // fente de dépôt (dans le bandeau)
const BOTTLE = { from: FRONT + 0.72, door: FRONT + 0.42, inside: FRONT - 0.7 }; // trajet en z
const TILT = 0.16; // vue légèrement plongeante
const TURN = -0.6; // orientation fixe : face avant et côté droit visibles

// Profil en (z, y), extrudé sur la largeur : forme vue de côté → géométrie
function sideShape(THREE, points, curve) {
  const s = new THREE.Shape();
  points.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
  curve?.(s);
  s.closePath();
  return s;
}
const extrudeSide = (THREE, shape, width) =>
  new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, curveSegments: 6 })
    .rotateY(-Math.PI / 2) // x du profil → z du monde, extrusion → x du monde
    .translate(width / 2, 0, 0);

// Forme plate (bande, chevron) extrudée d'un cheveu, posée face à +z
function flat(THREE, points, thickness = 0.012) {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: false });
}

const collectorModel = {
  radius: 1.72, // plus petit = borne plus grande dans sa zone
  shadows: false, // ombre douce peinte au sol : pas de calcul d'ombres
  // bottle : 0 → 1 approche de la fente, 1 → 2 entrée ; ok : validation (voyant + coche)
  // part : pièce montrée par la page (clé de PARTS, '' = aucune)
  state: { bottle: 0, ok: 0, part: '' },

  setup({ THREE, cel, scene }) {
    const { Mesh, Group, BoxGeometry: Box, PlaneGeometry: Plane, mergeGeometries: merge } = THREE;
    const mesh = (geo, color, outline = true) => {
      const m = new Mesh(geo, cel.material(color));
      if (outline) cel.outline(m);
      return m;
    };
    const basic = (color) => new THREE.MeshBasicMaterial({ color });

    // Caisson (devient transparent en rayons X) : matériaux à part, contours mémorisés,
    // et un contour clair (arêtes) qui garde la silhouette quand il est transparent
    const shellMats = [];
    const shellOutlines = [];
    const edgeMat = new THREE.LineBasicMaterial({ color: COLORS.edge, transparent: true, opacity: 0 });
    const edges = new Group();
    edges.visible = false;
    const shellMat = (m) => {
      m.transparent = true;
      shellMats.push(m);
      return m;
    };
    const shell = (geo, color, outline = true) => {
      const m = new Mesh(geo, shellMat(cel.material(color, { transparent: true })));
      if (outline) shellOutlines.push(cel.outline(m));
      edges.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), edgeMat));
      return m;
    };
    const shellBasic = (color) => shellMat(new THREE.MeshBasicMaterial({ color }));

    const root = new Group();
    root.position.y = -H / 2;
    scene.add(root);
    root.rotation.x = TILT;
    const kiosk = new Group();
    kiosk.rotation.y = TURN;
    root.add(kiosk);

    // Ombre douce au sol : dégradé radial dessiné une fois dans un petit canvas
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(40, 25, 15, 0.45)');
    grad.addColorStop(1, 'rgba(40, 25, 15, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const shadow = new Mesh(
      new Plane(1, 1),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(W + 1.6, D + 1.6, 1);
    shadow.position.y = 0.005;
    kiosk.add(shadow);

    // Caisson gris : face avant, bord haut arrondi, limite courbe avec l'arrière noir
    const front = sideShape(
      THREE,
      [[BACK_Z, 0], [FRONT, 0], [FRONT, H - ROUND]],
      (s) => {
        s.quadraticCurveTo(FRONT, H, FRONT - ROUND, H);
        s.lineTo(-D / 2 + 0.1, H);
        s.quadraticCurveTo(BACK_Z, H, BACK_Z, H * 0.72);
      },
    );
    kiosk.add(shell(extrudeSide(THREE, front, W), COLORS.body));
    // Arrière noir
    const back = sideShape(THREE, [[-D / 2, 0], [BACK_Z, 0], [BACK_Z, H * 0.72]], (s) => {
      s.quadraticCurveTo(BACK_Z, H, -D / 2 + 0.1, H);
      s.quadraticCurveTo(-D / 2, H, -D / 2, H - 0.1);
    });
    kiosk.add(shell(extrudeSide(THREE, back, W), COLORS.back));

    // Bandeau noir en haut de la face avant
    kiosk.add(shell(new Box(W - 0.08, PANEL.h, 0.08).translate(0, PANEL.y, FRONT + 0.04), COLORS.panel));
    const onPanel = FRONT + 0.085;
    // Fente de dépôt + voyant au-dessus
    const slot = new Mesh(new Plane(SLOT.w, SLOT.h), shellBasic(COLORS.slot));
    slot.position.set(SLOT.x, PANEL.y - 0.04, onPanel);
    kiosk.add(slot);
    const ledIdle = basic(COLORS.led);
    const ledOk = basic(COLORS.ledOk);
    const led = new Mesh(new Plane(0.16, 0.035), ledIdle);
    led.position.set(SLOT.x - 0.08, PANEL.y + 0.22, onPanel);
    kiosk.add(led);
    // Écran rouge : cadre, dalle blanche, deux touches, coche de validation
    const sx = 0.36;
    kiosk.add(shell(new Box(0.36, 0.5, 0.05).translate(sx, PANEL.y, onPanel + 0.02), COLORS.red));
    // Dalle blanche + deux touches : une seule géométrie
    const z = onPanel + 0.047;
    kiosk.add(
      new Mesh(
        merge([
          new Plane(0.24, 0.17).translate(sx, PANEL.y + 0.1, z),
          new Plane(0.08, 0.1).translate(sx - 0.05, PANEL.y - 0.12, z),
          new Plane(0.06, 0.14).translate(sx + 0.05, PANEL.y - 0.12, z),
        ]),
        shellBasic(COLORS.screen),
      ),
    );
    // Coche de validation (deux traits fusionnés), affichée après un dépôt
    const check = new Mesh(
      merge([
        new Box(0.07, 0.025, 0.004).rotateZ(-0.8).translate(-0.035, -0.01, 0),
        new Box(0.13, 0.025, 0.004).rotateZ(0.9).translate(0.025, 0.015, 0),
      ]).translate(sx, PANEL.y + 0.1, onPanel + 0.05),
      basic(COLORS.check),
    );
    kiosk.add(check);

    // Toutes les pièces rouges plates en une géométrie : deux bandes devant, bande + chevron
    // sur le côté droit (profil dessiné face à +z, puis tourné vers +x)
    const onSide = (g) => g.rotateY(Math.PI / 2).translate(W / 2, 0, 0); // x local → vers l'arrière
    kiosk.add(
      new Mesh(
        merge([
          ...[1.12, 0.82].map((y, i) => {
            const x0 = -0.62 + i * 0.05;
            return flat(THREE, [[x0, 0], [x0 + 0.62, 0], [x0 + 0.72, 0.18], [x0 + 0.1, 0.18]]).translate(0, y, FRONT);
          }),
          onSide(flat(THREE, [[-0.62, 0.28], [-0.48, 0.36], [-0.48, 1.5], [-0.62, 1.42]])),
          onSide(flat(THREE, [[-0.4, 1.86], [-0.22, 2.06], [-0.13, 2.06], [-0.3, 1.86], [-0.13, 1.66], [-0.22, 1.66]])),
        ]),
        shellBasic(COLORS.red),
      ),
    );

    // Câble d'alimentation : sort du bas de la face arrière, au milieu, et serpente au sol
    const z0 = -D / 2;
    const cable = new THREE.CatmullRomCurve3(
      [
        [0, 0.22, z0],
        [0, 0.2, z0 - 0.12],
        [0, 0.04, z0 - 0.26],
        [0.1, 0.035, z0 - 0.42],
        [0.3, 0.035, z0 - 0.55],
      ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    );
    // Câble + presse-étoupe + fiche (dans le prolongement du câble) : une seule géométrie
    kiosk.add(
      mesh(
        merge([
          new THREE.TubeGeometry(cable, 20, 0.035, 6),
          new Box(0.16, 0.12, 0.05).translate(0, 0.22, z0 - 0.02),
          new Box(0.12, 0.1, 0.18).rotateY(-0.99).translate(0.376, 0.05, z0 - 0.6),
        ]),
        COLORS.cable,
      ),
    );

    kiosk.add(edges);

    // ── Intérieur (visible en rayons X) ──
    const inner = new Group();
    inner.visible = false;
    kiosk.add(inner);
    const parts = { pcb: [], chip: [], connector: [], metal: [], relay: [] };
    // Carte électronique tournée vers le côté droit (+x) : plaque + composants (dx, dy dans la carte)
    const board = ([x, y, z], w, h, comps, face = 'side') => {
      const place = (g) => (face === 'side' ? g.rotateY(Math.PI / 2).translate(x, y, z) : g.translate(x, y, z));
      parts.pcb.push(place(new Box(w, h, 0.025)));
      comps.forEach(([kind, dx, dy, cw, ch, cd = 0.03]) => parts[kind].push(place(new Box(cw, ch, cd).translate(dx, dy, 0.025))));
    };
    // Carte contrôle moteur brushless : 3 transistors de puissance, microcontrôleur, connecteurs
    board([0.5, 1.3, 0.2], 0.62, 0.42, [
      ['chip', -0.14, 0.06, 0.1, 0.1], ['chip', 0.04, 0.1, 0.06, 0.06], ['chip', 0.1, 0.1, 0.06, 0.06], ['chip', 0.16, 0.1, 0.06, 0.06],
      ['connector', -0.22, -0.14, 0.14, 0.06, 0.05], ['connector', 0.14, -0.14, 0.18, 0.06, 0.05], ['chip', 0.02, -0.06, 0.08, 0.04],
    ]);
    // Carte de pilotage 230 V : relais, borniers ; bloc d'alimentation à côté
    board([0.5, 0.55, 0.2], 0.62, 0.45, [
      ['relay', -0.16, 0.08, 0.14, 0.12, 0.08], ['relay', 0.02, 0.08, 0.14, 0.12, 0.08],
      ['connector', 0.2, 0.1, 0.08, 0.16, 0.05], ['chip', -0.1, -0.13, 0.08, 0.06], ['connector', 0.1, -0.15, 0.22, 0.06, 0.05],
    ]);
    parts.metal.push(new Box(0.5, 0.28, 0.38).translate(-0.05, 0.3, 0.1));
    // Nœud CAN / PoE : prise réseau (RJ45), transceiver
    board([0.5, 2.0, -0.35], 0.36, 0.26, [['metal', 0.08, 0.02, 0.12, 0.1, 0.1], ['chip', -0.08, 0.03, 0.08, 0.08], ['connector', -0.06, -0.08, 0.14, 0.04, 0.04]]);
    // Carte Linux (module processeur) derrière l'écran
    board([0.36, 1.86, 0.62], 0.3, 0.22, [['chip', -0.04, 0.02, 0.1, 0.1], ['chip', 0.09, 0.03, 0.06, 0.08], ['connector', 0, -0.08, 0.22, 0.04, 0.04]], 'front');
    // Moteur brushless + tapis sous la fente (entraîne la bouteille)
    parts.metal.push(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 14).rotateZ(Math.PI / 2).translate(SLOT.x, 1.56, -0.2));
    parts.chip.push(new Box(SLOT.w + 0.02, 0.04, 1.1).translate(SLOT.x, 1.7, 0.2));
    const INNER_COLORS = { pcb: COLORS.pcb, chip: COLORS.chip, connector: COLORS.connector, metal: COLORS.metal, relay: COLORS.relay };
    Object.entries(parts).forEach(([k, geos]) => geos.length && inner.add(mesh(merge(geos), INNER_COLORS[k], k !== 'chip')));

    // Voyants des cartes (clignotent quand on montre les cartes)
    const blinkOn = basic(0x3dff9a);
    const blinkOff = basic(0x14532d);
    const blink = new Mesh(
      merge([
        new Box(0.02, 0.03, 0.03).translate(0.52, 1.46, -0.02),
        new Box(0.02, 0.03, 0.03).translate(0.52, 1.46, 0.04),
        new Box(0.02, 0.03, 0.03).translate(0.52, 0.72, -0.02),
      ]),
      blinkOff,
    );
    inner.add(blink);

    // Bus CAN : du nœud réseau vers les deux cartes ; paquets de données qui circulent
    const busCurve = new THREE.CatmullRomCurve3(
      [[0.47, 2.0, -0.35], [0.47, 1.78, -0.22], [0.47, 1.45, -0.06], [0.47, 1.0, -0.06], [0.47, 0.62, -0.06]].map(
        ([x, y, z]) => new THREE.Vector3(x, y, z),
      ),
    );
    inner.add(new Mesh(new THREE.TubeGeometry(busCurve, 24, 0.016, 5), basic(COLORS.bus)));
    const pulses = [0, 1, 2].map(() => {
      const m = new Mesh(new THREE.SphereGeometry(0.035, 8, 6), basic(COLORS.pulse));
      inner.add(m);
      return m;
    });
    // Câble réseau (PoE) vers l'arrière, câble secteur de l'alimentation vers le presse-étoupe
    inner.add(
      mesh(
        merge([
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.5, 2.0, -0.47], [0.4, 2.02, -0.65], [0.2, 1.95, -D / 2 + 0.02]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), 12, 0.022, 5),
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.05, 0.3, -0.1], [0, 0.26, -0.5], [0, 0.22, -D / 2 + 0.02]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), 12, 0.025, 5),
        ]),
        COLORS.cable,
        false,
      ),
    );

    // Ondes au-dessus de la borne : mise à jour à distance (OTA)
    const waveMat = new THREE.MeshBasicMaterial({ color: COLORS.pulse, transparent: true, opacity: 0, depthWrite: false });
    const waves = [0, 1, 2].map(() => {
      const m = new Mesh(new THREE.TorusGeometry(0.28, 0.014, 4, 40).rotateX(Math.PI / 2), waveMat.clone());
      m.position.set(0.1, H + 0.18, -0.2);
      m.visible = false;
      kiosk.add(m);
      return m;
    });

    // Écran : terminal Linux (dessiné une fois), affiché quand on montre l'écran
    const tc = document.createElement('canvas');
    tc.width = 192;
    tc.height = 300;
    const tg = tc.getContext('2d');
    tg.fillStyle = '#0d1410';
    tg.fillRect(0, 0, 192, 300);
    tg.font = 'bold 17px monospace';
    [
      ['#7dd3a0', 'root@collector'],
      ['#e8f5ec', '$ uname -r'],
      ['#9fb096', '6.1.0-yocto'],
      ['#e8f5ec', '$ systemctl'],
      ['#e8f5ec', '  status kiosk'],
      ['#ffd95e', '● active'],
      ['#ffd95e', '  (running)'],
      ['#e8f5ec', '$ fw --can'],
      ['#7dd3a0', '  OTA ok ✓'],
      ['#7dd3a0', '$ _'],
    ].forEach(([c, line], i) => {
      tg.fillStyle = c;
      tg.fillText(line, 10, 30 + i * 27);
    });
    // Couvre toute la façade de l'écran (cadre rouge 0.36 × 0.5)
    const terminal = new Mesh(new Plane(0.3, 0.44), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tc) }));
    terminal.position.set(sx, PANEL.y, z + 0.003);
    terminal.visible = false;
    kiosk.add(terminal);

    // Points d'ancrage (repère de la borne) : projetés à l'écran à chaque image
    const anchorPts = Object.entries(PARTS).map(([name, p]) => [name, new THREE.Vector3(...p.anchor)]);
    const tmp = new THREE.Vector3();

    // Bouteille (profil tourné) + bouchon rouge ; couchée, goulot vers le visiteur
    const bottle = new Group();
    const profile = [[0, 0], [0.13, 0], [0.14, 0.04], [0.14, 0.3], [0.07, 0.42], [0.055, 0.5], [0, 0.5]].map(
      ([r, y]) => new THREE.Vector2(r, y),
    );
    const body = mesh(new THREE.LatheGeometry(profile, 10), COLORS.bottle);
    body.position.y = -0.25;
    bottle.add(body);
    bottle.add(mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.07, 8).translate(0, 0.285, 0), COLORS.red));
    bottle.rotation.x = Math.PI / 2; // axe de la bouteille le long de z
    kiosk.add(bottle);

    return {
      kiosk, bottle, led, ledIdle, ledOk, check, root,
      shellMats, shellOutlines, edges, edgeMat, inner, blink, blinkOn, blinkOff,
      busCurve, pulses, waves, terminal, anchorPts, tmp,
      xray: 0, // opacité « rayons X » actuelle (0 = borne normale, 1 = transparente), suit la cible en douceur
      last: [NaN, NaN, NaN, NaN, ''],
    };
  },

  timeline(tl, state) {
    tl.fromTo(state, { bottle: 0 }, { bottle: 1, duration: 1.3, ease: 'power2.out' }, 0.3)
      .to(state, { bottle: 2, duration: 0.7, ease: 'power2.in' }, 1.8)
      .set(state, { ok: 1 }, 2.5)
      .set(state, { ok: 0 }, 4.4)
      .set({}, {}, 5);
  },

  still(state) {
    state.bottle = 1; // bouteille devant la fente
  },

  frame({ data, state, spin, t, camera }) {
    const { kiosk, bottle, led, ledIdle, ledOk, check, last } = data;
    const part = PARTS[state.part];
    // Vue rayons X : l'opacité suit la cible en douceur
    const target = part?.xray ? 1 : 0;
    data.xray += (target - data.xray) * 0.12;
    if (Math.abs(target - data.xray) < 0.002) data.xray = target;
    const fx = data.xray > 0.6 || part?.fx === 'terminal' ? part?.fx : null; // animation de la pièce montrée

    // Points d'ancrage projetés (coordonnées -1..1 du canvas) : la page y relie ses traits
    data.root.updateMatrixWorld();
    const anchors = {};
    for (const [name, p] of data.anchorPts) {
      data.tmp.copy(p);
      kiosk.localToWorld(data.tmp).project(camera);
      anchors[name] = { x: data.tmp.x, y: data.tmp.y };
    }

    // Rien n'a bougé depuis la dernière image : pas de nouveau rendu (sauf animation de pièce)
    const still =
      last[0] === state.bottle && last[1] === state.ok && last[2] === spin && last[3] === data.xray && last[4] === state.part;
    if (still && !fx) return { idle: true, anchors };
    last[0] = state.bottle;
    last[1] = state.ok;
    last[2] = spin;
    last[3] = data.xray;
    last[4] = state.part;

    kiosk.rotation.y = TURN + spin; // rotation au glisser (model-viewer.js)

    // Caisson : transparent en rayons X, contours clairs à la place des contours encre
    const k = data.xray;
    const opacity = 1 - (1 - XRAY_OPACITY) * k;
    data.shellMats.forEach((m) => {
      m.opacity = opacity;
      m.depthWrite = k < 0.05;
    });
    data.shellOutlines.forEach((o) => (o.visible = k < 0.35));
    data.edges.visible = k > 0.02;
    data.edgeMat.opacity = 0.65 * k;
    data.inner.visible = k > 0.02;

    // Animations de la pièce montrée
    const time = (t || 0) / 1000;
    data.blink.material = fx === 'blink' && Math.floor(time * 2.5) % 2 ? data.blinkOn : data.blinkOff;
    data.pulses.forEach((m, i) => {
      m.visible = fx === 'can';
      if (m.visible) data.busCurve.getPointAt((time * 0.45 + i / 3) % 1, m.position);
    });
    data.waves.forEach((m, i) => {
      m.visible = fx === 'can';
      if (!m.visible) return;
      const p = (time * 0.6 + i / 3) % 1;
      m.scale.setScalar(0.6 + p * 1.8);
      m.material.opacity = 0.9 * (1 - p);
    });
    data.terminal.visible = fx === 'terminal';

    // Bouteille : apparaît, avance jusqu'à la fente, puis y entre (cachée une fois dedans)
    const a = Math.min(state.bottle, 1);
    const b = Math.max(state.bottle - 1, 0);
    const z =
      state.bottle <= 1 ? BOTTLE.from + (BOTTLE.door - BOTTLE.from) * a : BOTTLE.door + (BOTTLE.inside - BOTTLE.door) * b;
    bottle.position.set(SLOT.x, PANEL.y - 0.06, z);
    bottle.scale.setScalar(Math.min(1, state.bottle / 0.15) || 0.001);
    bottle.visible = state.bottle > 0.01 && state.bottle < 1.98;

    led.material = state.ok ? ledOk : ledIdle;
    check.visible = !!state.ok && !data.terminal.visible;
    return { anchors };
  },
};

/**
 * @param {HTMLElement} container  zone où la borne est cadrée (le canvas la recouvre)
 */
export const createCollectorViewer = (container, options) =>
  createModelViewer(container, collectorModel, { rotatable: true, immediateVisible: true, ...options });
