// Cel-shading commun à tous les modèles 3D du site.
//
// - Éclairage en aplats : MeshToonMaterial + une rampe de tons partagée (paliers nets).
// - Contours encre façon BD : « coque inversée » (la pièce est redessinée en faces arrière,
//   couleur encre) dont les sommets sont poussés le long des normales **à l'écran** :
//   l'épaisseur reste la même en pixels, quel que soit le zoom ou la taille du modèle.
//
// Performance :
// - une seule rampe de tons ; matériaux mis en cache par couleur (aucun doublon) ;
// - un seul programme de contour pour tout le site (même clé de cache de shader),
//   l'épaisseur et la résolution sont des uniforms partagés.
//
// Utilisation (THREE = module three-lite.js chargé dynamiquement) :
//   const cel = createCelShading(THREE);
//   const mesh = new THREE.Mesh(geo, cel.material(0xf6efe4));
//   cel.outline(mesh);                  // ajoute le contour (enfant du mesh)
//   cel.setResolution(width, height);   // taille du canvas en pixels CSS, à chaque resize

const TONES = [120, 195, 255]; // rampe d'éclairage : ombre, mi-ton, lumière (0–255)
const INK = 0x375534; // couleur des contours (= --text, encre du site)
const OUTLINE_PX = 2.5; // épaisseur des contours, en pixels CSS

export function createCelShading(THREE, { tones = TONES, ink = INK, outlinePx = OUTLINE_PX } = {}) {
  // Rampe de tons en paliers nets (filtrage « plus proche » : pas de dégradé entre les tons)
  const gradientMap = new THREE.DataTexture(new Uint8Array(tones), tones.length, 1, THREE.RedFormat);
  gradientMap.minFilter = gradientMap.magFilter = THREE.NearestFilter;
  gradientMap.generateMipmaps = false;
  gradientMap.needsUpdate = true;

  // Uniforms partagés par tous les contours
  const shared = {
    uOutlinePx: { value: outlinePx },
    uResolution: { value: new THREE.Vector2(1, 1) },
  };

  const materials = new Map();
  /** Matériau cel-shading (mis en cache : même couleur + mêmes options = même matériau) */
  function material(color, options = {}) {
    const key = `${color}|${JSON.stringify(options)}`;
    if (!materials.has(key)) materials.set(key, new THREE.MeshToonMaterial({ color, gradientMap, ...options }));
    return materials.get(key);
  }

  /** Matériau de contour. Partagé par défaut ; `options` (ex. transparent) crée une variante. */
  function outlineMaterial(options = {}) {
    const m = new THREE.MeshBasicMaterial({ color: ink, side: THREE.BackSide, ...options });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, shared);
      shader.vertexShader = shader.vertexShader
        .replace('void main() {', 'uniform float uOutlinePx;\nuniform vec2 uResolution;\nvoid main() {')
        .replace(
          '#include <project_vertex>',
          `vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 );
          gl_Position = projectionMatrix * mvPosition;
          // Normale projetée à l'écran : on décale le sommet d'un nombre fixe de pixels
          vec2 dir = ( projectionMatrix * vec4( normalize( normalMatrix * normal ), 0.0 ) ).xy;
          float len = length( dir );
          if ( len > 1e-5 ) gl_Position.xy += dir / len * uOutlinePx * 2.0 / uResolution * gl_Position.w;`,
        );
    };
    m.customProgramCacheKey = () => 'cel-outline'; // un seul programme pour tous les contours
    return m;
  }
  const defaultOutline = outlineMaterial();

  return {
    gradientMap,
    material,
    outlineMaterial,
    /** Ajoute le contour encre à un mesh (même géométrie, enfant du mesh) */
    outline(mesh, mat = defaultOutline) {
      const o = new THREE.Mesh(mesh.geometry, mat);
      o.raycast = () => {}; // jamais ciblé par un raycast
      mesh.add(o);
      return o;
    },
    /** À appeler à chaque redimensionnement : taille du canvas en pixels CSS
     *  (la densité d'écran s'annule dans le calcul : inutile de la passer) */
    setResolution(width, height) {
      shared.uResolution.value.set(width, height);
    },
  };
}
