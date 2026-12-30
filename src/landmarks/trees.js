// Round trees used in the garden and on Wat Phnom's hill.
let crownGeometry = null;

export function roundTree(b, materials, x, groundY, z, size = 1) {
  if (!crownGeometry) crownGeometry = new THREE.SphereGeometry(1, 8, 6);
  b.cylinder(0.15 * size, 0.22 * size, 1.6 * size, x, groundY, z, materials.trunk, 6);
  b.mesh(crownGeometry, materials.leaves, x, groundY + 2.4 * size, z, 0, [
    1.4 * size,
    1.2 * size,
    1.4 * size,
  ]);
}
