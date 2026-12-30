// Coloured searchlight beams sweeping the sky.
export function createSearchlights(scene) {
  // searchlights
  const beams = [];
  const beamGeo = new THREE.CylinderGeometry(0.4, 7, 160, 16, 1, true);
  beamGeo.translate(0, 80, 0);
  const beamSpots = [
    [-40, -40],
    [40, -40],
    [-60, 20],
    [60, 20],
    [0, 60],
    [-25, -100],
    [25, -100],
  ];
  beamSpots.forEach(([x, z], i) => {
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHSL(i / beamSpots.length, 0.8, 0.7),
      transparent: true,
      opacity: 0.09,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    });
    const mesh = new THREE.Mesh(beamGeo, material);
    mesh.position.set(x, 0, z);
    scene.add(mesh);
    beams.push({
      b: mesh,
      ph: i * 1.3,
    });
  });
  return function sweepBeams(t) {
    beams.forEach((o) => {
      o.b.rotation.z = Math.sin(t * 0.4 + o.ph) * 0.45;
      o.b.rotation.x = Math.cos(t * 0.33 + o.ph) * 0.35;
    });
  };
}
