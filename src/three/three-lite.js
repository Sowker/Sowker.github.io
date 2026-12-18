// Uniquement les morceaux de Three.js utilisés par les modèles 3D du site.
// Importer ce fichier (dynamiquement) plutôt que tout `three` permet au build de retirer
// le reste de la bibliothèque. Un nouveau modèle a besoin d'une classe en plus ? L'ajouter ici.
export {
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CanvasTexture,
  CylinderGeometry,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  LatheGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  RedFormat,
  Scene,
  ShadowMaterial,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';

// Fusion de géométries : plusieurs pièces fixes = un seul objet à dessiner
export { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
