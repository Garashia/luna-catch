// Fit Mazat's Chibi rig to a short collector figure. Work in metres after
// posing. Leave the print, eyes, fringe, headwear and hair roots together.
export function changeChibi(model) {
  for (const part of model.children) {
    const material = [part.material].flat()[0];
    const hair = /_HAIR|_Hair|ears|Mazat/i.test(material.name);
    const { position, normal } = part.geometry.attributes;
    for (let i = 0; i < position.count; ++i) {
      const x = position.getX(i),
        y = position.getY(i),
        z = position.getZ(i);
      const t = Math.min(1, Math.max(0, (y - 0.879) / 0.029));
      const weight = hair ? 1 : t * t * (3 - 2 * t);
      const width = 0.76 + weight * 0.47;
      const height = y >= 0.903 ? 1.17 : hair ? 0.71 : 0.47;
      position.setXYZ(i, x * width, (y - 0.903) * height, z * width);
      normal.setXYZ(i, normal.getX(i) / width, normal.getY(i) / height, normal.getZ(i) / width);
    }
    normal.needsUpdate = position.needsUpdate = true;
    part.geometry.normalizeNormals();
    part.geometry.computeBoundingBox();
    part.geometry.computeBoundingSphere();
  }
}
