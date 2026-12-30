// Collects building parts and merges all parts that share a material into one mesh.
// The whole city then draws with a few dozen draw calls instead of thousands, which
// keeps it smooth on phones.

export class GeometryBatch {
  constructor() {
    this.parts = new Map();
  }

  // Adds a copy of geometry, moved by matrix, to the pile for this material.
  add(geometry, material, matrix) {
    const copy = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    copy.applyMatrix4(matrix);
    if (!this.parts.has(material)) this.parts.set(material, []);
    this.parts.get(material).push(copy);
  }

  // Merges each pile into one mesh and adds the meshes to the scene.
  build(scene) {
    for (const [material, geometries] of this.parts) {
      let count = 0;
      for (const geometry of geometries) count += geometry.attributes.position.count;
      const position = new Float32Array(count * 3);
      const normal = new Float32Array(count * 3);
      const uv = new Float32Array(count * 2);
      let offset = 0;
      for (const geometry of geometries) {
        const n = geometry.attributes.position.count;
        position.set(geometry.attributes.position.array, offset * 3);
        normal.set(geometry.attributes.normal.array, offset * 3);
        if (geometry.attributes.uv) uv.set(geometry.attributes.uv.array, offset * 2);
        offset += n;
        geometry.dispose();
      }
      const merged = new THREE.BufferGeometry();
      merged.setAttribute('position', new THREE.BufferAttribute(position, 3));
      merged.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
      merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      merged.computeBoundingSphere();
      scene.add(new THREE.Mesh(merged, material));
    }
    this.parts.clear();
  }
}
