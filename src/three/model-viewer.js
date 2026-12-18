// Moteur commun des modèles 3D du site (fusée, ADR, robot, borne Collector…).
//
// Un modèle ne décrit que ce qui lui est propre (voir rocket-3d.js, adr-3d.js) :
//   {
//     radius,                       // rayon de la sphère qui doit tenir dans la zone (cadrage)
//     state: { … },                 // valeurs animées par la timeline
//     wallShadow: true,             // ombre portée sur le mur derrière le modèle (défaut : true)
//     shadows: true,                // false = aucune ombre (ni mur, ni sol) : rendu plus léger
//     setup({ THREE, cel, scene, camera }) → data   // construit le modèle, renvoie ses objets
//     timeline(tl, state)           // ajoute les animations (boucle infinie) à la timeline GSAP
//     still(state)                  // pose fixe si le visiteur réduit les animations
//     frame({ data, state, t, pointer, spin, camera, far }) → { shadow?, zoom?, idle?, anchors? }  // à chaque image
//   }
// La caméra est placée par défaut en plan large (0, 0, far) visant l'origine ; `frame` peut
// la déplacer. `shadow` (0..1) règle l'ombre sur le mur (0 = ni dessinée, ni calculée).
// `zoom` (0..1) indique un gros plan en cours : le moteur prévient la page via `onZoom`.
// `idle: true` = rien n'a bougé depuis l'image précédente : le moteur ne redessine pas.
// `anchors` : points du modèle projetés à l'écran ({ nom: { x, y } } en coordonnées -1..1 du canvas),
// transmis à la page via l'option `onFrame` (ex. traits qui relient un texte à une pièce).
//
// Ce que le moteur gère pour tous les modèles :
// - Three.js (three-lite.js) chargé à l'approche, quand le navigateur est inactif ; shaders
//   compilés en tâche de fond ;
// - canvas qui couvre toute la scène (.scene-stage), modèle cadré sur sa zone (décalage de vue) :
//   le modèle peut sortir de sa zone et passer devant la salle ;
// - cel-shading (cel-shading.js), lumière du « musée » alignée sur le projecteur ;
// - rendu uniquement pendant l'affichage, sur l'horloge GSAP, plafonné à 60 images/s, et
//   seulement si quelque chose a bougé (le modèle peut signaler `idle`) ;
// - résolution plafonnée (1,5× ordinateur, 1× mobile), redimensionnement seulement si besoin ;
// - suivi de la souris (valeur lissée -1..1 transmise au modèle) ;
// - option `rotatable` : on fait tourner le modèle en le glissant à gauche / à droite (avec un
//   peu d'élan au lâcher) ; l'angle est transmis au modèle (`spin`, en radians).

import { gsap } from 'gsap';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = matchMedia('(max-width: 800px), (pointer: coarse)').matches;
const MAX_DPR = isMobile ? 1 : 1.5; // au-delà, le coût GPU grimpe sans gain visible
const FRAME = 1 / 60; // s : un rendu toutes les 1/60 s en moyenne, quelle que soit la fréquence de l'écran
const WALL_Z = -2.2; // profondeur du mur qui reçoit l'ombre (derrière le modèle)
const SHADOW_OPACITY = 0.2;
const SPIN_PER_PX = 0.012; // rotation (rad) par pixel glissé
const SPIN_FRICTION = 0.92; // élan après le lâcher (par image)

// Les gros travaux 3D (chargement de Three.js, construction, compilation, photo) prennent
// chacun 50 à 100 ms : faits pendant un scroll, ils figent plusieurs images. On attend donc que
// la page soit immobile depuis QUIET ms (fin de la glisse de Lenis comprise), puis un moment
// où le navigateur est inactif.
const QUIET = 250; // ms sans défilement
let lastScroll = -Infinity;
addEventListener('scroll', () => (lastScroll = performance.now()), { passive: true });
const browserIdle = () =>
  new Promise((resolve) => (window.requestIdleCallback ? requestIdleCallback(resolve) : setTimeout(resolve, 200)));
async function whenIdle() {
  for (;;) {
    await browserIdle();
    const wait = lastScroll + QUIET - performance.now();
    if (wait <= 0) return;
    await new Promise((resolve) => setTimeout(resolve, wait)); // on scrolle encore : on réessaie après
  }
}

/**
 * @param {HTMLElement} container  zone où le modèle est cadré (fond de la boîte, ou case du panneau)
 * @param {object} model           description du modèle (voir en-tête)
 * @param {{ shadowBleed?: number, shadowFade?: number, onZoom?: (zoomed: boolean) => void, rotatable?: boolean, onFrame?: (out: object) => void }} options
 *   shadowBleed : taille du mur d'ombre par rapport à la zone (1 = s'arrête à ses bords) ;
 *   shadowFade  : part du bord où l'ombre s'estompe (0 = coupe nette) ;
 *   onZoom      : appelé quand le modèle entre en gros plan ou en sort (pas à chaque image) ;
 *   rotatable   : glisser la zone fait tourner le modèle (le modèle lit `spin` dans frame) ;
 *   onFrame     : appelé après chaque `frame` du modèle avec ce qu'il renvoie (ex. `anchors`).
 * L'objet renvoyé expose `state` (valeurs lues par le modèle, modifiables par la page).
 */
export function createModelViewer(
  container,
  model,
  { shadowBleed = 1, shadowFade = 0.05, onZoom, onFrame, rotatable = false, immediateVisible = false } = {},
) {
  const stage = container.closest('.scene-stage') ?? container; // hors d'une salle : le canvas couvre la zone
  const state = { ...model.state };
  let ready = null; // promesse de construction
  let ctx = null; // { renderer, scene, camera, … }
  let tl = null;
  let active = false;
  let nextFrame = 0; // instant (s) du prochain rendu
  let zoomed = false; // gros plan en cours (signalé à la page via onZoom)
  let dirty = true; // image à redessiner même si le modèle n'a pas bougé (taille, cadrage)
  const shadows = model.shadows !== false; // le modèle utilise des ombres (mur ou son propre sol)

  // Souris : position visée (-1..1) et position lissée
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let stageRect = null; // mémorisé dans resize() : pas de lecture de mise en page par mouvement
  stage.addEventListener('pointermove', (e) => {
    if (!active || !stageRect) return;
    pointer.x = ((e.clientX - stageRect.left) / stageRect.width) * 2 - 1;
    pointer.y = ((e.clientY - stageRect.top) / stageRect.height) * 2 - 1;
  }, { passive: true });
  stage.addEventListener('pointerleave', () => (pointer.x = pointer.y = 0));

  // Rotation au glisser (souris ou doigt ; le défilement vertical au doigt reste possible)
  const drag = { on: false, x: 0, spin: 0, vel: 0 };
  if (rotatable) {
    stage.classList.add('is-rotatable');
    stage.style.touchAction = 'pan-y';
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      drag.on = true;
      drag.x = e.clientX;
      drag.vel = 0;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-dragging');
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag.on) return;
      const d = (e.clientX - drag.x) * SPIN_PER_PX;
      drag.x = e.clientX;
      drag.spin += d;
      drag.vel = d;
      if (reduceMotion && active && ctx) render(); // pas de boucle de rendu dans ce mode
    });
    const release = () => {
      drag.on = false;
      stage.classList.remove('is-dragging');
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
  }

  function load(immediate = false) {
    ready ??= (async () => {
      if (!immediate) await whenIdle();
      const [THREE, { createCelShading }] = await Promise.all([
        import('./three-lite.js'),
        import('./cel-shading.js'),
      ]);
      if (!immediate) await whenIdle(); // construction de la scène dans un autre créneau libre
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(devicePixelRatio, MAX_DPR));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = shadows; // sans ombres : shaders plus légers
      renderer.shadowMap.type = THREE.PCFShadowMap; // permet une ombre floue (shadow.radius)
      renderer.shadowMap.autoUpdate = false; // recalculée à la main, seulement si utile
      renderer.domElement.className = immediateVisible ? 'panel-model-canvas is-visible' : 'panel-model-canvas';
      stage.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      // Lumière du « musée » : ambiance douce, spot du plafond (porte l'ombre, placé comme le
      // projecteur du mur) et contre-jour qui détache la silhouette.
      // (intensités modérées : en cel-shading, trop de lumière sature tout dans le ton clair)
      scene.add(new THREE.HemisphereLight(0xfbfff2, 0x9fb096, 0.9));
      const key = new THREE.DirectionalLight(0xfffaf2, 2.3);
      key.position.set(1, 12, 6);
      key.castShadow = shadows;
      key.shadow.mapSize.set(512, 512); // ombre floue : 512 px suffisent
      key.shadow.radius = 2;
      key.shadow.bias = -0.0005;
      Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xffffff, 0.9);
      rim.position.set(-6, 2, -4);
      scene.add(rim);

      // Mur invisible qui ne garde que l'ombre du modèle, dimensionné sur sa zone (resize) :
      // l'ombre reste sur le mur où se trouve le modèle. Bords fondus (shadowFade).
      let wall = null;
      let shadowMat = null;
      if (shadows && model.wallShadow !== false) {
        shadowMat = new THREE.ShadowMaterial({ color: 0x26391f, opacity: SHADOW_OPACITY });
        shadowMat.onBeforeCompile = (shader) => {
          shader.vertexShader = shader.vertexShader
            .replace('void main() {', 'varying vec2 vEdge;\nvoid main() {')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge = position.xy;');
          shader.fragmentShader = shader.fragmentShader
            .replace('void main() {', 'varying vec2 vEdge;\nvoid main() {')
            .replace(
              '#include <tonemapping_fragment>',
              `gl_FragColor.a *= smoothstep(0.5, ${(0.5 - shadowFade / 2).toFixed(3)}, max(abs(vEdge.x), abs(vEdge.y)));
              #include <tonemapping_fragment>`,
            );
        };
        wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
        wall.position.z = WALL_Z;
        wall.receiveShadow = true;
        scene.add(wall);
      }

      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      const cel = createCelShading(THREE);
      const data = model.setup({ THREE, cel, scene, camera });

      ctx = { renderer, scene, camera, cel, wall, shadowMat, data, size: { W: 0, H: 0, dpr: 0 }, far: 20 };
      const ro = new ResizeObserver(resize);
      ro.observe(stage);
      ro.observe(container);
      resize();
      if (reduceMotion) model.still?.(state);
      else if (model.timeline) {
        tl = gsap.timeline({ repeat: -1, paused: true });
        model.timeline(tl, state);
      }
      // Compile les shaders en tâche de fond et rend la 1re image tout de suite
      apply(0);
      await renderer.compileAsync(scene, camera);
      if (immediateVisible) {
        dirty = true;
        render(0);
      }
    })();
    return ready;
  }

  // Le canvas couvre toute la scène ; le modèle est cadré sur sa zone (décalage de vue)
  // et la caméra recule assez pour qu'il y tienne entier.
  // (La zone bouge avec le scroll : on recalcule aussi à chaque affichage.)
  function resize() {
    if (!ctx) return;
    const { renderer, camera } = ctx;
    const s = stage.getBoundingClientRect();
    const a = container.getBoundingClientRect();
    stageRect = s;
    const W = Math.round(s.width) || 1;
    const H = Math.round(s.height) || 1;
    const w = a.width || W;
    const h = a.height || H;
    // Redimensionner réalloue le tampon d'image : seulement si la taille a vraiment changé
    const dpr = Math.min(devicePixelRatio, MAX_DPR);
    if (W !== ctx.size.W || H !== ctx.size.H || dpr !== ctx.size.dpr) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);
      ctx.cel.setResolution(W, H); // épaisseur des contours en pixels
      ctx.size = { W, H, dpr };
    }
    camera.aspect = w / h;
    // Vue « pleine » = la zone ; on rend une fenêtre plus grande (la scène) autour d'elle
    camera.setViewOffset(w, h, s.left - a.left, s.top - a.top, W, H);
    const vFov = (camera.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    ctx.far = model.radius / Math.sin(Math.min(vFov, hFov) / 2);
    camera.updateProjectionMatrix();
    camera.position.set(0, 0, ctx.far);
    camera.lookAt(0, 0, 0);
    dirty = true;
    if (ctx.wall) {
      // Mur d'ombre = la zone vue en plan large, à la profondeur du mur (× shadowBleed)
      const wallH = 2 * Math.tan(vFov / 2) * (ctx.far - WALL_Z) * shadowBleed;
      ctx.wall.scale.set(wallH * camera.aspect, wallH, 1);
    }
  }

  function apply(t) {
    const { camera, renderer, wall, shadowMat } = ctx;
    pointer.sx += (pointer.x - pointer.sx) * 0.06;
    pointer.sy += (pointer.y - pointer.sy) * 0.06;
    if (drag.on) drag.vel *= 0.5; // doigt immobile : pas d'élan au lâcher
    else if (Math.abs(drag.vel) > 1e-4) {
      drag.spin += drag.vel; // élan après le lâcher
      drag.vel *= SPIN_FRICTION;
    }
    const out = model.frame?.({ data: ctx.data, state, t, pointer: { x: pointer.sx, y: pointer.sy }, spin: drag.spin, camera, far: ctx.far }) ?? {};
    onFrame?.(out);
    const shadow = shadows ? (out.shadow ?? 1) : 0; // 0 = aucune carte d'ombre à calculer
    if (wall) {
      // Ombre invisible = ni mur dessiné, ni carte d'ombre recalculée
      shadowMat.opacity = SHADOW_OPACITY * shadow;
      wall.visible = shadow > 0.02;
    }
    renderer.shadowMap.needsUpdate = shadow > 0.02;
    // Gros plan : on ne prévient la page qu'au passage du seuil
    const z = (out.zoom ?? 0) > 0.08;
    if (z !== zoomed) {
      zoomed = z;
      onZoom?.(z);
    }
    return out.idle && !drag.on;
  }

  function render(t = 0) {
    if (apply(t) && !dirty) return; // image inchangée : on garde la précédente
    dirty = false;
    ctx.renderer.render(ctx.scene, ctx.camera);
  }

  // Appelée par l'horloge GSAP (après la mise à jour de la timeline) ; `time` en secondes.
  // Plafond par cumul : sur un écran 144 Hz, on alterne des écarts de 2 et 3 images
  // (60 images/s en moyenne) au lieu de toujours en sauter 2 (48 images/s).
  function tick(time) {
    if (time < nextFrame) return;
    nextFrame = Math.max(nextFrame + FRAME, time - FRAME); // ne rattrape pas un retard accumulé
    render(time * 1000);
  }

  return {
    /** Valeurs lues par le modèle à chaque image (la page peut les modifier ou les animer) */
    state,

    /** Redessine tout de suite (utile quand rien ne s'anime, ex. animations réduites) */
    refresh() {
      if (!active || !ctx) return;
      dirty = true;
      render();
    },

    /** Charge Three.js et construit la scène à l'avance (sans l'afficher) */
    preload: ({ immediate = false } = {}) => load(immediate),

    /**
     * « Photo » du modèle dans sa pose de départ, recadrée sur sa zone : une image plate qu'on
     * peut faire défiler à la place de la 3D (aucun rendu pendant le scroll).
     * Dessine dans `target` (un <canvas> 2D, créé si absent) et le renvoie ; null si le modèle
     * est affiché en ce moment (la photo dérangerait son animation).
     */
    async snapshot(target = document.createElement('canvas')) {
      await load();
      await whenIdle();
      if (active) return null;
      resize();
      // Pose de départ, celle que l'on retrouve quand la 3D prend le relais
      if (tl) tl.progress(0).pause();
      else if (reduceMotion) model.still?.(state);
      dirty = true;
      render(0);
      // Recadrage sur la zone ; lu juste après le rendu (le tampon WebGL est encore intact)
      const { renderer } = ctx;
      const dpr = ctx.size.dpr;
      const s = stage.getBoundingClientRect();
      const a = container.getBoundingClientRect();
      const w = Math.max(1, Math.round(a.width * dpr));
      const h = Math.max(1, Math.round(a.height * dpr));
      if (target.width !== w || target.height !== h) Object.assign(target, { width: w, height: h });
      const g = target.getContext('2d');
      g.clearRect(0, 0, w, h);
      g.drawImage(renderer.domElement, (a.left - s.left) * dpr, (a.top - s.top) * dpr, w, h, 0, 0, w, h);
      return target;
    },

    async show() {
      if (active) return;
      active = true;
      await load(true);
      if (!active) return; // caché entre-temps
      resize(); // la zone a pu bouger depuis le dernier affichage
      ctx.renderer.domElement.classList.add('is-visible');
      if (tl) tl.play();
      if (reduceMotion) render();
      else gsap.ticker.add(tick);
    },

    /** Masque immédiatement et arrête le rendu (aucun coût pendant le défilement) */
    hide() {
      if (!active) return;
      active = false;
      ctx?.renderer.domElement.classList.remove('is-visible');
      gsap.ticker.remove(tick);
      tl?.pause();
      if (zoomed) {
        zoomed = false;
        onZoom?.(false);
      }
    },
  };
}
