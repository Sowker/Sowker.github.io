// Fusée Félicette en 3D : le modèle et son animation (le reste est dans src/three/model-viewer.js).
//
// - Modèle volontairement simple, construit en code : corps + ogive, 4 ailerons,
//   4 aérofreins (entre les ailerons) montés sur charnière, et la baie électronique
//   avec la carte maison à l'intérieur. Pièces fixes fusionnées (11 objets).
// - Style « maquette de musée » en cel-shading : blanc cassé, encre, aérofreins dans l'accent.
// - Mise en scène : la fusée flotte devant le mur et y projette son ombre, en diagonale, pointe
//   vers le visiteur ; elle suit légèrement la souris.
// - Boucle d'animation : la fusée fait un tour sur elle-même, les aérofreins se déploient,
//   puis la caméra plonge sur la baie qui devient transparente pour montrer la carte
//   (la fusée sort alors de sa zone et passe devant la salle), et revient.

import { createModelViewer } from '../three/model-viewer.js';

// Couleurs du site (base.css)
const COLORS = {
  body: 0xf6efe4, // blanc cassé (crème)
  ink: 0x16110e, // encre
  accent: 0xe2431f, // aérofreins
  pcb: 0x1d4a35, // vert de carte électronique, assourdi
};

// Dimensions (unités arbitraires) : fusée de 12 de long, bas en y = -6, pointe en y = +6.
const R = 0.45; // rayon du corps
const SEGMENTS = 32; // côtés des cylindres (le cel-shading masque les facettes)
const NOSE = { y0: 3.6, len: 2.4 };
const BAY = { y0: -1.8, y1: -0.6 }; // baie électronique (transparente pendant le zoom)
const BRAKES = { y0: -2.95, y1: -1.95, width: Math.PI / 3.6, maxAngle: 0.85 }; // 4 aérofreins
const BOTTOM = -6;

function buildRocket(THREE, cel) {
  const { Mesh, mergeGeometries } = THREE;
  const cylinder = (r, y0, y1, open = false) =>
    new THREE.CylinderGeometry(r, r, y1 - y0, SEGMENTS, 1, open).translate(0, (y0 + y1) / 2, 0);

  const bodyMat = cel.material(COLORS.body);
  const inkMat = cel.material(COLORS.ink);
  const accentMat = cel.material(COLORS.accent, { side: THREE.DoubleSide });
  const bayMat = cel.material(COLORS.body, { transparent: true });
  const bayOutline = cel.outlineMaterial({ transparent: true }); // s'efface avec la baie

  const rocket = new THREE.Group();
  const add = (geometry, material, { shadow = false, outline = null } = {}) => {
    const m = new Mesh(geometry, material);
    m.castShadow = shadow; // seules les pièces extérieures projettent une ombre
    if (outline) cel.outline(m, outline === true ? undefined : outline);
    rocket.add(m);
    return m;
  };

  // Corps + ogive : un seul objet (les deux tubes et l'ogive ne bougent jamais l'un par rapport à l'autre)
  const nosePts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    nosePts.push(new THREE.Vector2(R * (1 - t * t), NOSE.y0 + NOSE.len * t));
  }
  add(
    mergeGeometries([
      cylinder(R, BOTTOM, BAY.y0),
      cylinder(R, BAY.y1, NOSE.y0),
      new THREE.LatheGeometry(nosePts, SEGMENTS),
    ]),
    bodyMat,
    { shadow: true, outline: true },
  );

  // Baie électronique : à part, car elle devient transparente pendant le zoom
  add(cylinder(R, BAY.y0, BAY.y1), bayMat, { shadow: true, outline: bayOutline });

  // Bagues d'encre aux jonctions de la baie et de l'ogive : un seul objet
  add(
    mergeGeometries([NOSE.y0, BAY.y1, BAY.y0].map((y) => cylinder(R + 0.006, y - 0.018, y + 0.018, true))),
    inkMat,
  );

  // 4 ailerons trapézoïdaux : un seul objet
  const finShape = new THREE.Shape();
  finShape.moveTo(0, BOTTOM + 1.45);
  finShape.lineTo(0.85, BOTTOM + 0.55);
  finShape.lineTo(0.85, BOTTOM - 0.1);
  finShape.lineTo(0, BOTTOM);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.05, bevelEnabled: false }).translate(R - 0.02, 0, -0.025);
  add(
    mergeGeometries([0, 1, 2, 3].map((k) => finGeo.clone().rotateY((k * Math.PI) / 2))),
    inkMat,
    { shadow: true, outline: true },
  );

  // 4 aérofreins, entre les ailerons (animés : objets séparés). Charnière sur le bord haut :
  // le bas s'écarte du corps. Pas de contour : ce sont des plaques fines, la coque inversée
  // les noircirait vues de dedans.
  const h = BRAKES.y1 - BRAKES.y0;
  const plateGeo = new THREE.CylinderGeometry(R + 0.012, R + 0.012, h, 8, 1, true, Math.PI / 2 - BRAKES.width / 2, BRAKES.width)
    .translate(-(R + 0.012), -h / 2, 0); // charnière à l'origine
  const hinges = [0, 1, 2, 3].map((k) => {
    const around = new THREE.Group();
    around.rotation.y = Math.PI / 4 + (k * Math.PI) / 2;
    const hinge = new THREE.Group();
    hinge.position.set(R + 0.012, BRAKES.y1, 0);
    const plate = new Mesh(plateGeo, accentMat);
    plate.castShadow = true;
    hinge.add(plate);
    around.add(hinge);
    rocket.add(around);
    return hinge;
  });

  // Carte électronique dans la baie, face aux z positifs (vers la caméra au repos) :
  // la carte, les puces (un seul objet) et le connecteur des servos.
  const pcbY = (BAY.y0 + BAY.y1) / 2;
  const chip = (w, hh, d, x, y) => new THREE.BoxGeometry(w, hh, d).translate(x, pcbY + y, 0.0175 + d / 2);
  add(new THREE.BoxGeometry(0.66, 1.05, 0.035).translate(0, pcbY, 0), cel.material(COLORS.pcb), { outline: true });
  add(
    mergeGeometries([
      chip(0.22, 0.22, 0.04, 0, 0.12), // microcontrôleur
      chip(0.12, 0.08, 0.03, -0.2, 0.36), // drivers
      chip(0.12, 0.08, 0.03, 0.2, 0.36),
    ]),
    inkMat,
  );
  add(chip(0.42, 0.07, 0.07, 0, -0.4), accentMat, { outline: true }); // connecteur des servos

  return { rocket, hinges, bayMat, bayOutline, pcbY };
}

// Mise en scène
const TILT = { screen: -0.62, depth: 0.32 }; // diagonale à l'écran + pointe vers le visiteur
const PARALLAX = { x: 0.22, y: 0.12 }; // amplitude (rad) du suivi de la souris
const ZOOM_DISTANCE = 4.2; // distance caméra–carte au gros plan (petit = la fusée déborde plus)
const WALL_SHADOW = false; // ombre de la fusée sur le mur du fond (true pour la remettre)

const rocketModel = {
  radius: 5.9, // demi-longueur + marge (la fusée est en diagonale : les coins restent libres)
  wallShadow: WALL_SHADOW,
  state: { spin: 0, open: 0, zoom: 0 }, // rotation, ouverture des aérofreins, zoom sur la carte

  setup({ THREE, cel, scene }) {
    const parts = buildRocket(THREE, cel);
    // `tilt` incline la fusée (diagonale + profondeur), `parts.rocket` tourne sur son axe
    const tilt = new THREE.Group();
    tilt.rotation.set(TILT.depth, 0, TILT.screen);
    tilt.add(parts.rocket);
    scene.add(tilt);
    return { ...parts, tilt, target: new THREE.Vector3(), bayWorld: new THREE.Vector3() };
  },

  timeline(tl, state) {
    const TAU = Math.PI * 2;
    tl.fromTo(state, { spin: 0 }, { spin: TAU, duration: 4.5, ease: 'sine.inOut' }, 0)
      .fromTo(state, { open: 0 }, { open: 1, duration: 1.2, ease: 'power2.inOut' }, 1)
      // Plongée sur la carte (la baie devient transparente) — la carte fait face à la caméra
      .to(state, { zoom: 1, duration: 1.6, ease: 'power2.inOut' }, 4.3)
      .to(state, { zoom: 0, duration: 1.6, ease: 'power2.inOut' }, 8.2)
      .to(state, { open: 0, duration: 1.2, ease: 'power2.inOut' }, 8.6);
  },

  still(state) {
    state.open = 1; // image fixe : aérofreins ouverts
  },

  frame({ data, state, t, pointer, camera, far }) {
    const { rocket, hinges, bayMat, bayOutline, tilt, target, bayWorld, pcbY } = data;
    rocket.rotation.y = state.spin;
    hinges.forEach((h) => (h.rotation.z = state.open * BRAKES.maxAngle));
    bayMat.opacity = 1 - 0.88 * state.zoom;
    bayMat.depthWrite = state.zoom < 0.01;
    bayOutline.opacity = 1 - state.zoom; // le contour de la baie disparaît complètement
    bayOutline.depthWrite = bayMat.depthWrite;
    tilt.position.y = Math.sin(t * 0.0012) * 0.08; // léger flottement
    // Suivi de la souris (atténué pendant le gros plan)
    const follow = 1 - state.zoom;
    tilt.rotation.y = pointer.x * PARALLAX.x * follow;
    tilt.rotation.x = TILT.depth + pointer.y * PARALLAX.y * follow;
    tilt.updateMatrixWorld();

    // Caméra : du plan large (centre de la fusée) au gros plan sur la baie
    bayWorld.set(0, pcbY, 0).applyMatrix4(tilt.matrixWorld);
    const z = state.zoom;
    target.set(0, 0, 0).lerp(bayWorld, z);
    camera.position.set(target.x, target.y, far + (ZOOM_DISTANCE - far) * z);
    camera.lookAt(target);
    // L'ombre n'existe que sur le mur : elle s'efface quand la fusée sort vers le visiteur
    // (sans ombre : 0 = la carte d'ombre n'est même pas calculée)
    return { shadow: WALL_SHADOW ? 1 - state.zoom : 0, zoom: state.zoom };
  },
};

/**
 * @param {HTMLElement} container  zone où la fusée est cadrée
 * @param {{ shadowBleed?: number, shadowFade?: number }} options  voir model-viewer.js
 */
export const createRocketViewer = (container, options) => createModelViewer(container, rocketModel, options);
