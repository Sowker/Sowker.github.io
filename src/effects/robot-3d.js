// Robot autonome (kit Adeept PiCar-B2) : le modèle et son animation
// (le reste est dans src/three/model-viewer.js).
//
// Le diorama met en avant la vision et les déplacements guidés par les capteurs :
// - le robot suit une ligne noire (ses 3 capteurs infrarouges s'allument quand ils la lisent),
//   roues qui tournent, roues avant qui braquent ;
// - le champ de vision de la caméra est visible devant lui ;
// - un obstacle sur la ligne : le robot émet des ondes ultrasons, le contourne, puis reprend la ligne ;
// - un panneau fléché au bord du parcours : le robot tourne la tête pour le lire, la flèche s'allume ;
// - régulièrement, la caméra se rapproche du robot.
// Le trajet dépend du temps (boucle continue) ; la timeline ne pilote que le rapprochement.

import { createModelViewer } from '../three/model-viewer.js';

const COLORS = {
  plate: 0xece3d6, // plateau
  body: 0x2a2624, // châssis noir (un peu éclairci pour que les aplats se voient)
  tire: 0x1c1917,
  rim: 0x2b7bd6, // jantes bleues du kit
  silver: 0xcdc9c2, // capteur à ultrasons
  line: 0x16110e, // ligne à suivre
  accent: 0xe2431f, // capteurs actifs, vision, ondes, flèche lue
  obstacle: 0xd8cbb6,
  sign: 0xf6efe4,
};

const PLATE_R = 4.3;
const TRACK_R = 2.6; // rayon de la ligne noire
const SPEED = 0.00034; // vitesse angulaire du robot sur la ligne (rad/ms)
const OBSTACLE_ANGLE = 0; // position de l'obstacle sur la ligne (rad)
const SIGN_ANGLE = Math.PI; // position du panneau fléché (rad)
const DETOUR = { width: 0.42, size: 0.85 }; // contournement de l'obstacle (étendue en rad, écart)
const TILT = 0.55;
const ROBOT_SCALE = 1.4; // taille du robot sur le plateau
const SIGN_SCALE = 1.35; // taille du panneau fléché
const PARALLAX = { x: 0.25, y: 0.1 };

// Écart angulaire ramené dans [-π, π]
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// Trajet : la ligne (cercle), avec un détour vers l'extérieur autour de l'obstacle
const offset = (theta) => DETOUR.size * Math.exp(-((wrap(theta - OBSTACLE_ANGLE) / DETOUR.width) ** 2));
const pathPoint = (theta, out) => {
  const r = TRACK_R + offset(theta);
  return out.set(r * Math.cos(theta), 0, r * Math.sin(theta));
};

function buildRobot(THREE, cel) {
  const { Mesh, Group, mergeGeometries } = THREE;
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const toon = (c, o) => cel.material(c, o);
  const off = new THREE.MeshBasicMaterial({ color: COLORS.body });
  const on = new THREE.MeshBasicMaterial({ color: COLORS.accent });

  const robot = new Group(); // avant du robot = +z
  // Pièces noires fixes fusionnées : châssis, boîtier arrière (Raspberry Pi + batteries), pince avant
  const bodyGeo = mergeGeometries([
    box(0.9, 0.08, 1.45).translate(0, 0.36, 0), // châssis
    box(0.78, 0.5, 0.62).translate(0, 0.65, -0.36), // boîtier arrière
    box(0.5, 0.06, 0.2).translate(0, 0.3, 0.8), // support de la pince
    box(0.07, 0.07, 0.42).rotateY(0.25).translate(-0.17, 0.27, 1.02), // mâchoires
    box(0.07, 0.07, 0.42).rotateY(-0.25).translate(0.17, 0.27, 1.02),
    box(0.06, 0.32, 0.06).translate(0, 0.5, 0.55), // mât de la tête
  ]);
  const body = new Mesh(bodyGeo, toon(COLORS.body));
  body.castShadow = true;
  cel.outline(body);
  robot.add(body);

  // Roues : pneu + jante, l'axe de rotation suit x
  const tireGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.24, 20).rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.26, 16).rotateZ(Math.PI / 2);
  const tireMat = toon(COLORS.tire);
  const rimMat = toon(COLORS.rim);
  const wheels = [];
  const steer = [];
  [[-0.6, 0.48], [0.6, 0.48], [-0.6, -0.48], [0.6, -0.48]].forEach(([x, z], i) => {
    const mount = new Group(); // pivot de braquage (roues avant)
    mount.position.set(x, 0.3, z);
    const wheel = new Group();
    const tire = new Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    cel.outline(tire);
    wheel.add(tire, new Mesh(rimGeo, rimMat));
    mount.add(wheel);
    robot.add(mount);
    wheels.push(wheel);
    if (i < 2) steer.push(mount);
  });

  // Capteurs infrarouges sous l'avant : s'allument quand ils lisent la ligne
  const ir = [-0.16, 0, 0.16].map((x) => {
    const s = new Mesh(box(0.1, 0.04, 0.08), off);
    s.position.set(x, 0.3, 0.72);
    robot.add(s);
    return s;
  });

  // Tête orientable : plaque, capteur à ultrasons (2 « yeux »), caméra, champ de vision
  const head = new Group();
  head.position.set(0, 0.72, 0.58);
  const plate = new Mesh(box(0.56, 0.46, 0.05), toon(COLORS.body));
  plate.castShadow = true;
  cel.outline(plate);
  head.add(plate);
  const eyeGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.12, 16).rotateX(Math.PI / 2);
  [-0.14, 0.14].forEach((x) => {
    const eye = new Mesh(eyeGeo, toon(COLORS.silver));
    eye.position.set(x, 0.08, 0.07);
    cel.outline(eye);
    head.add(eye);
  });
  const cam = new Mesh(box(0.12, 0.1, 0.06), toon(COLORS.tire));
  cam.position.set(0, -0.1, 0.05);
  head.add(cam);
  // Champ de vision : pyramide translucide, sommet sur la caméra, ouverte vers l'avant et le sol
  const coneGeo = new THREE.CylinderGeometry(0.01, 1.0, 2.0, 4, 1, true)
    .rotateY(Math.PI / 4)
    .translate(0, -1.0, 0)
    .rotateX(-Math.PI / 2 + 0.5);
  const cone = new Mesh(coneGeo, new THREE.MeshBasicMaterial({ color: COLORS.accent, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
  cone.position.set(0, -0.1, 0.08);
  head.add(cone);
  // Ondes ultrasons : anneaux qui partent des yeux vers l'avant
  const pingMat = new THREE.MeshBasicMaterial({ color: COLORS.accent, transparent: true, depthWrite: false });
  const pings = [0, 1, 2].map(() => {
    const p = new Mesh(new THREE.TorusGeometry(0.16, 0.014, 4, 28), pingMat.clone());
    head.add(p);
    return p;
  });
  robot.add(head);

  return { robot, wheels, steer, ir, head, pings, off, on };
}

function buildTrack(THREE, cel) {
  const { Mesh, Group } = THREE;
  const world = new Group();
  const plate = new Mesh(new THREE.CylinderGeometry(PLATE_R, PLATE_R, 0.15, 48), cel.material(COLORS.plate));
  plate.position.y = -0.075;
  plate.receiveShadow = true;
  cel.outline(plate);
  world.add(plate);

  // Ligne noire à suivre (anneau aplati)
  const line = new Mesh(new THREE.TorusGeometry(TRACK_R, 0.08, 3, 96).rotateX(Math.PI / 2).scale(1, 0.05, 1), new THREE.MeshBasicMaterial({ color: COLORS.line }));
  line.position.y = 0.004;
  world.add(line);

  // Obstacle posé sur la ligne
  const obstacle = new Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), cel.material(COLORS.obstacle));
  obstacle.position.set(TRACK_R * Math.cos(OBSTACLE_ANGLE), 0.275, TRACK_R * Math.sin(OBSTACLE_ANGLE));
  obstacle.rotation.y = 0.4;
  obstacle.castShadow = true;
  cel.outline(obstacle);
  world.add(obstacle);

  // Panneau fléché au bord du parcours, tourné vers la ligne
  const sign = new Group();
  const r = TRACK_R + 0.95;
  sign.position.set(r * Math.cos(SIGN_ANGLE), 0, r * Math.sin(SIGN_ANGLE));
  sign.rotation.y = Math.atan2(-Math.cos(SIGN_ANGLE), -Math.sin(SIGN_ANGLE)); // face (+z) vers le centre
  sign.scale.setScalar(SIGN_SCALE);
  const post = new Mesh(new THREE.BoxGeometry(0.06, 0.8, 0.06).translate(0, 0.4, 0), cel.material(COLORS.body));
  const panel = new Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.05).translate(0, 0.95, 0), cel.material(COLORS.sign));
  [post, panel].forEach((m) => {
    m.castShadow = true;
    cel.outline(m);
    sign.add(m);
  });
  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(-0.24, 0);
  arrowShape.lineTo(-0.04, 0.16);
  arrowShape.lineTo(-0.04, 0.06);
  arrowShape.lineTo(0.22, 0.06);
  arrowShape.lineTo(0.22, -0.06);
  arrowShape.lineTo(-0.04, -0.06);
  arrowShape.lineTo(-0.04, -0.16);
  arrowShape.closePath();
  const arrowOff = new THREE.MeshBasicMaterial({ color: COLORS.line });
  const arrowOn = new THREE.MeshBasicMaterial({ color: COLORS.accent });
  const arrow = new Mesh(new THREE.ExtrudeGeometry(arrowShape, { depth: 0.02, bevelEnabled: false }), arrowOff);
  arrow.position.set(0, 0.95, 0.03);
  sign.add(arrow);
  world.add(sign);

  return { world, arrow, arrowOff, arrowOn };
}

const robotModel = {
  radius: 4.6, // plus petit = diorama plus grand dans sa zone
  wallShadow: false, // le diorama a son propre sol
  state: { focus: 0 }, // rapprochement de la caméra sur le robot

  setup({ THREE, cel, scene }) {
    const root = new THREE.Group();
    root.position.y = -0.6;
    const track = buildTrack(THREE, cel);
    const parts = buildRobot(THREE, cel);
    parts.robot.scale.setScalar(ROBOT_SCALE);
    track.world.add(parts.robot);
    root.add(track.world);
    scene.add(root);
    return {
      root,
      ...track,
      ...parts,
      v: { p: new THREE.Vector3(), q: new THREE.Vector3(), w: new THREE.Vector3(), look: new THREE.Vector3() },
    };
  },

  timeline(tl, state) {
    // Plus de rapprochement de la caméra (focus reste à 0 : plan large fixe) ; boucle de 11 s
    tl.set({}, {}, 11);
  },

  frame({ data, state, t, pointer, camera, far }) {
    const { root, world, robot, wheels, steer, ir, head, pings, off, on, arrow, arrowOff, arrowOn, v } = data;
    root.rotation.x = TILT + pointer.y * PARALLAX.y;
    world.rotation.y = pointer.x * PARALLAX.x;

    // Position et cap sur le trajet
    const theta = t * SPEED;
    pathPoint(theta, v.p);
    pathPoint(theta + 0.01, v.q);
    robot.position.copy(v.p);
    robot.rotation.y = Math.atan2(v.q.x - v.p.x, v.q.z - v.p.z);
    // Braquage : variation du cap juste devant le robot
    pathPoint(theta + 0.12, v.w);
    const ahead = Math.atan2(v.w.x - v.q.x, v.w.z - v.q.z);
    const turn = wrap(ahead - robot.rotation.y);
    steer.forEach((m) => (m.rotation.y = Math.max(-0.5, Math.min(0.5, turn * 3))));
    // Roues : rotation proportionnelle à la distance parcourue
    const roll = (theta * TRACK_R) / 0.3;
    wheels.forEach((w) => (w.rotation.x = roll));

    // Capteurs infrarouges : allumés tant que le robot est sur la ligne
    const onLine = offset(theta) < 0.12;
    ir.forEach((s) => (s.material = onLine ? on : off));

    // Ultrasons : ondes en approchant de l'obstacle
    const toObstacle = wrap(OBSTACLE_ANGLE - theta); // > 0 : obstacle devant
    const sensing = toObstacle > 0.05 && toObstacle < 0.9;
    pings.forEach((p, i) => {
      const f = (t * 0.0012 + i / 3) % 1;
      p.position.set(0, 0.08, 0.12 + f * 1.1);
      p.scale.setScalar(1 + f * 1.6);
      p.material.opacity = sensing ? (1 - f) * 0.9 : 0;
      p.visible = sensing;
    });

    // Panneau fléché : la tête se tourne vers lui en passant, la flèche s'allume (lue)
    const toSign = wrap(SIGN_ANGLE - theta);
    const look = Math.exp(-((toSign / 0.35) ** 2)); // 0..1 autour du panneau
    // (le robot tourne dans le sens antihoraire : l'extérieur de la piste est à sa droite)
    head.rotation.y = look * 0.9 + Math.sin(t * 0.002) * 0.08 * (1 - look);
    arrow.material = look > 0.6 ? arrowOn : arrowOff;

    // Caméra : plan large (focus > 0 rapprocherait la caméra du robot ; désactivé dans timeline)
    root.updateMatrixWorld();
    robot.getWorldPosition(v.look);
    v.look.multiplyScalar(0.85 * state.focus);
    camera.position.set(v.look.x, v.look.y + 0.4 * state.focus, far + (far * 0.5 - far) * state.focus);
    camera.lookAt(v.look);
    return { zoom: state.focus };
  },
};

/**
 * @param {HTMLElement} container  zone où le diorama est cadré
 * @param {{ shadowBleed?: number, shadowFade?: number }} options  voir model-viewer.js
 */
export const createRobotViewer = (container, options) => createModelViewer(container, robotModel, options);
