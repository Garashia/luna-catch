import * as T from 'three';

// Match the soft vinyl finish of the other prizes. Keep the editor's ink and
// alpha modes, omit the live MToon contour pass and animated texture offsets.
export function figurePaint(material) {
  const a = Array.isArray(material) ? material[0] : material;
  if (!a.isMToonMaterial) return a;
  const face = /Face_|FaceBrow|FaceEyeline|_Eye|FaceMouth/.test(a.name);
  return new T.MeshStandardMaterial({
    name: a.name,
    map: a.map,
    color: a.color.clone().multiplyScalar(face ? 0.25 : 0.56),
    vertexColors: a.vertexColors && !a.ignoreVertexColor,
    opacity: a.opacity,
    transparent: a.transparent,
    alphaTest: a.alphaTest,
    depthWrite: a.depthWrite,
    side: a.side,
    emissive: a.color,
    emissiveMap: a.map,
    emissiveIntensity: face ? 0.66 : 0.12,
    roughness: face ? 0.9 : 0.74,
    envMapIntensity: 0.25,
  });
}
