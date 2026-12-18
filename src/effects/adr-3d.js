// ADR — détection et localisation de drones : le modèle et son animation
// (le reste est dans src/three/model-viewer.js).
//
// Ce que montre le diorama (fidèle au fonctionnement du projet, voir docs/projets.md) :
// - un plateau quadrillé (comme la visualisation 3D du serveur d'ADR) ;
// - 3 modules au sol, en triangle : boîtier gris imprimé en 3D (Raspberry Pi), caméra,
//   antenne GPS et centrale inertielle ;
// - au centre, l'ordinateur central qui reçoit les directions et triangule ;
// - un drone quadrirotor qui vole en boucle.
// Boucle d'animation : les caméras balaient le ciel → elles repèrent le drone (voyants rouges),
// chaque module tire un rayon vers lui, les 3 rayons convergent, une mire se referme sur le drone
// et la caméra se rapproche ; des paquets de données (TCP) filent des modules vers l'ordinateur
// central. Puis le verrouillage se relâche et le cycle recommence. Le plateau tourne lentement.

import { createModelViewer } from '../three/model-viewer.js';

// Couleurs du site (base.css) + gris du boîtier imprimé en 3D
const COLORS = {
  plate: 0xece3d6, // plateau (crème un peu plus soutenu que le mur)
  ink: 0x16110e,
  accent: 0xe2431f, // rouge du logo ADR → rayons, mire, voyants, paquets
  caseDark: 0x8e8983, // boîtier des modules
  caseLight: 0xa7a29b,
  gps: 0xe3d2ad, // antenne GPS (céramique)
  screen: 0x2a2522,
};

const PLATE_R = 4.6; // rayon du plateau
const MODULE_R = 3.2; // distance des modules au centre
const MODULE_ANGLES = [-90, 30, 150]; // en degrés : triangle équilatéral
const FLIGHT = { rx: 1.7, rz: 1.15, y: 3.1, speed: 0.0009 }; // trajectoire du drone (en 8)
const ORBIT_SPEED = 0.00011; // rotation lente du plateau (rad/ms)
const TILT = 0.52; // inclinaison du plateau vers le visiteur
const PARALLAX = { x: 0.25, y: 0.1 };

function buildScene(THREE, cel) {
  const { Mesh, Group, mergeGeometries } = THREE;
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const toon = (c, o) => cel.material(c, o);
  const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  // Voyants et écran : deux matériaux partagés, éteint / allumé (on bascule de l'un à l'autre)
  const off = basic(COLORS.ink);
  const on = basic(COLORS.accent);

  const root = new Group(); // inclinaison + rotation lente
  const world = new Group(); // le diorama, posé sur y = 0
  root.add(world);

  // ── Plateau + grille ──
  const plate = new Mesh(new THREE.CylinderGeometry(PLATE_R, PLATE_R, 0.15, 48), toon(COLORS.plate));
  plate.position.y = -0.075;
  plate.receiveShadow = true;
  cel.outline(plate);
  world.add(plate);

  const grid = [];
  const STEP = 0.6;
  const GR = PLATE_R - 0.25;
  for (let c = -Math.floor(GR / STEP) * STEP; c <= GR; c += STEP) {
    const half = Math.sqrt(GR * GR - c * c);
    grid.push(c, 0.005, -half, c, 0.005, half, -half, 0.005, c, half, 0.005, c);
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(grid, 3));
  world.add(new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: COLORS.ink, transparent: true, opacity: 0.16 })));

  // ── Ordinateur central (portable) au centre ──
  const laptop = new Group();
  const lapBase = new Mesh(box(0.9, 0.06, 0.62), toon(COLORS.caseDark));
  lapBase.position.y = 0.03;
  const lapScreen = new Mesh(box(0.9, 0.58, 0.04), toon(COLORS.screen));
  lapScreen.position.set(0, 0.32, -0.3);
  lapScreen.rotation.x = -0.25;
  [lapBase, lapScreen].forEach((m) => {
    m.castShadow = true;
    cel.outline(m);
    laptop.add(m);
  });
  const screenGlow = new Mesh(new THREE.PlaneGeometry(0.78, 0.46), off);
  screenGlow.position.set(0, 0.32, -0.275);
  screenGlow.rotation.x = -0.25;
  laptop.add(screenGlow);
  laptop.rotation.y = Math.PI; // écran tourné vers l'avant au repos
  world.add(laptop);

  // ── Modules ──
  // Boîtier (base + couvercle) fusionné en un seul objet, partagé par les 3 modules
  const caseGeo = mergeGeometries([box(1.2, 0.3, 0.8).translate(0, 0.15, 0), box(1.0, 0.22, 0.66).translate(0, 0.41, -0.02)]);
  const gpsGeo = box(0.32, 0.05, 0.32).translate(0.28, 0.545, -0.1);
  const imuGeo = box(0.18, 0.04, 0.14).translate(-0.33, 0.54, -0.12);
  const camGeo = box(0.24, 0.22, 0.2);
  const lensGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.08, 16).rotateX(Math.PI / 2).translate(0, 0, 0.13);

  const modules = MODULE_ANGLES.map((deg, i) => {
    const a = (deg * Math.PI) / 180;
    const m = new Group();
    m.position.set(MODULE_R * Math.cos(a), 0, MODULE_R * Math.sin(a));
    m.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); // face (+z) tournée vers le centre
    const body = new Mesh(caseGeo, toon(COLORS.caseDark));
    body.castShadow = true;
    cel.outline(body);
    m.add(body);
    m.add(new Mesh(gpsGeo, toon(COLORS.gps)));
    m.add(new Mesh(imuGeo, toon(COLORS.ink)));
    // Caméra orientable (pivot sur le dessus, à l'avant), objectif vers le ciel
    const pivot = new Group();
    pivot.position.set(0, 0.64, 0.2);
    const cam = new Mesh(camGeo, toon(COLORS.ink));
    cam.castShadow = true;
    cel.outline(cam);
    pivot.add(cam);
    pivot.add(new Mesh(lensGeo, toon(COLORS.caseLight)));
    const led = new Mesh(box(0.07, 0.07, 0.07), off);
    led.position.set(0.09, 0.08, 0.1);
    pivot.add(led);
    const lensTip = new Group(); // point de départ du rayon (bout de l'objectif)
    lensTip.position.set(0, 0, 0.18);
    pivot.add(lensTip);
    m.add(pivot);
    world.add(m);

    // Liaison TCP vers l'ordinateur central : pointillés au sol
    const dash = [];
    const from = new THREE.Vector3(m.position.x * 0.82, 0.01, m.position.z * 0.82);
    const to = new THREE.Vector3(0, 0.01, 0);
    const len = from.distanceTo(to) - 0.6;
    for (let d = 0; d < len; d += 0.3) {
      const p0 = from.clone().lerp(to, d / from.distanceTo(to));
      const p1 = from.clone().lerp(to, Math.min(d + 0.16, len) / from.distanceTo(to));
      dash.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
    }
    const dashGeo = new THREE.BufferGeometry();
    dashGeo.setAttribute('position', new THREE.Float32BufferAttribute(dash, 3));
    world.add(new THREE.LineSegments(dashGeo, new THREE.LineBasicMaterial({ color: COLORS.ink, transparent: true, opacity: 0.45 })));
    // Paquet de données qui file le long de la liaison
    const packet = new Mesh(box(0.13, 0.13, 0.13), basic(COLORS.accent));
    packet.position.y = 0.09;
    world.add(packet);

    return { group: m, pivot, led, lensTip, packet, from, to, len, phase: i / 3 };
  });

  // ── Drone quadrirotor ──
  const drone = new Group();
  const frame = mergeGeometries([
    box(0.42, 0.12, 0.42),
    box(1.15, 0.05, 0.08).rotateY(Math.PI / 4),
    box(1.15, 0.05, 0.08).rotateY(-Math.PI / 4),
  ]);
  const droneBody = new Mesh(frame, toon(COLORS.ink));
  droneBody.castShadow = true;
  cel.outline(droneBody);
  drone.add(droneBody);
  const rotors = [];
  const bladeGeo = box(0.5, 0.012, 0.06);
  const discGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.005, 24);
  const discMat = basic(COLORS.plate, { transparent: true, opacity: 0.35, depthWrite: false });
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    const x = Math.cos(a) * 0.4;
    const z = Math.sin(a) * 0.4;
    const motor = new Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 12), toon(COLORS.caseDark));
    motor.position.set(x, 0.05, z);
    drone.add(motor);
    const blade = new Mesh(bladeGeo, toon(COLORS.ink));
    blade.position.set(x, 0.11, z);
    drone.add(blade);
    const disc = new Mesh(discGeo, discMat); // flou de rotation
    disc.position.set(x, 0.11, z);
    drone.add(disc);
    rotors.push(blade);
  }
  world.add(drone);

  return { root, world, screenGlow, modules, drone, rotors, off, on };
}

const adrModel = {
  radius: 5.1, // plus petit = diorama plus grand dans sa zone
  wallShadow: false, // le diorama a son propre sol : pas d'ombre sur le mur du fond
  state: { lock: 0, focus: 0 }, // verrouillage sur le drone, rapprochement de la caméra

  setup({ THREE, cel, scene }) {
    const data = buildScene(THREE, cel);
    data.root.position.y = -1.4; // centre d'intérêt entre le sol et le drone
    scene.add(data.root);
    // Rayons (module → drone) et mire : dans la scène, calculés en coordonnées monde
    const rayGeo = new THREE.CylinderGeometry(0.028, 0.028, 1, 6).translate(0, 0.5, 0);
    const rayMat = new THREE.MeshBasicMaterial({ color: COLORS.accent, transparent: true, opacity: 0.85 });
    data.rays = data.modules.map(() => {
      const r = new THREE.Mesh(rayGeo, rayMat);
      scene.add(r);
      return r;
    });
    data.rayMat = rayMat;
    const reticleMat = new THREE.MeshBasicMaterial({ color: COLORS.accent, transparent: true, depthTest: false });
    const reticle = new THREE.Group();
    reticle.add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 6, 48), reticleMat));
    for (let k = 0; k < 4; k++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.02), reticleMat);
      const a = (k * Math.PI) / 2;
      tick.position.set(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0);
      tick.rotation.z = a + Math.PI / 2;
      reticle.add(tick);
    }
    reticle.renderOrder = 10;
    scene.add(reticle);
    Object.assign(data, {
      reticle,
      reticleMat,
      v: { lens: new THREE.Vector3(), drone: new THREE.Vector3(), dir: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), look: new THREE.Vector3() },
    });
    return data;
  },

  timeline(tl, state) {
    // 0–1,2 s : balayage ; verrouillage ; maintien ; relâchement (boucle de 9 s).
    // Plus de rapprochement de la caméra : focus reste à 0 (plan large fixe).
    tl.fromTo(state, { lock: 0 }, { lock: 1, duration: 0.9, ease: 'power2.out' }, 1.2)
      .to(state, { lock: 0, duration: 0.6, ease: 'power2.in' }, 8)
      .set({}, {}, 9);
  },

  still(state) {
    state.lock = 1; // image fixe : drone verrouillé
  },

  frame({ data, state, t, pointer, camera, far }) {
    const { root, world, drone, rotors, modules, rays, reticle, reticleMat, rayMat, screenGlow, off, on, v } = data;
    const lock = state.lock;

    // Plateau : inclinaison, rotation lente, suivi de la souris
    root.rotation.x = TILT + pointer.y * PARALLAX.y;
    world.rotation.y = t * ORBIT_SPEED + pointer.x * PARALLAX.x;

    // Drone : vol en 8, inclinaison dans le sens du déplacement, hélices
    const w = t * FLIGHT.speed;
    drone.position.set(FLIGHT.rx * Math.sin(w), FLIGHT.y + 0.3 * Math.sin(w * 1.3), FLIGHT.rz * Math.sin(2 * w));
    drone.rotation.z = -Math.cos(w) * 0.22;
    drone.rotation.x = Math.cos(2 * w) * 0.18;
    rotors.forEach((r, k) => (r.rotation.y = t * 0.06 * (k % 2 ? 1 : -1)));

    // Caméras des modules : balaient le ciel, puis se figent pointées vers le haut une fois verrouillées
    modules.forEach((m, i) => {
      m.pivot.rotation.y = Math.sin(t * 0.0016 + i * 2) * 0.5 * (1 - lock);
      m.pivot.rotation.x = -0.95 + Math.sin(t * 0.0011 + i) * 0.15 * (1 - lock);
      m.led.material = lock > 0.5 ? on : off;
      // Paquet de données vers l'ordinateur central (seulement une fois verrouillé)
      const f = (t * 0.0007 + m.phase) % 1;
      m.packet.position.lerpVectors(m.from, m.to, (f * m.len) / m.from.distanceTo(m.to));
      m.packet.position.y = 0.09;
      m.packet.visible = lock > 0.6;
    });
    screenGlow.material = lock > 0.6 ? on : off; // l'écran s'allume : position triangulée
    root.updateMatrixWorld();

    // Rayons : de chaque objectif jusqu'au drone, qui s'allongent au verrouillage
    drone.getWorldPosition(v.drone);
    modules.forEach((m, i) => {
      m.lensTip.getWorldPosition(v.lens);
      v.dir.subVectors(v.drone, v.lens);
      const len = v.dir.length();
      const ray = rays[i];
      ray.position.copy(v.lens);
      ray.quaternion.setFromUnitVectors(v.up, v.dir.normalize());
      ray.scale.set(1, Math.max(0.001, len * lock), 1);
      ray.visible = lock > 0.01;
    });
    rayMat.opacity = 0.85 * Math.min(1, lock * 1.5);

    // Caméra : plan large (focus > 0 rapprocherait la caméra du drone ; désactivé dans timeline)
    const fz = state.focus;
    v.look.copy(v.drone).multiplyScalar(0.55 * fz);
    camera.position.set(v.look.x, v.look.y, far + (far * 0.6 - far) * fz);
    camera.lookAt(v.look);

    // Mire : face à la caméra, se referme sur le drone en verrouillant
    reticle.position.copy(v.drone);
    reticle.quaternion.copy(camera.quaternion);
    reticle.rotateZ(t * 0.0012);
    reticle.scale.setScalar(1 + (1 - lock) * 1.6);
    reticleMat.opacity = lock;
    reticle.visible = lock > 0.01;
    return { zoom: state.focus };
  },
};

/**
 * @param {HTMLElement} container  zone où le diorama est cadré
 * @param {{ shadowBleed?: number, shadowFade?: number }} options  voir model-viewer.js
 */
export const createAdrViewer = (container, options) => createModelViewer(container, adrModel, options);
