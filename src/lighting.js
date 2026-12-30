// Night lighting (sky and moon) and the stars.
export function createSkyAndLights(scene) {
  // real night: almost no light from the sky, so only lit places are bright
  scene.add(new THREE.HemisphereLight(0x4a5c9a, 0x14121c, 0.42));
  const moon = new THREE.DirectionalLight(0x9fb2ff, 0.25);
  moon.position.set(-80, 120, -60);
  scene.add(moon);

  // stars
  {
    const geometry = new THREE.BufferGeometry(),
      n = 1500,
      positions = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = Math.random() * Math.PI * 2,
        u = Math.random() * 0.9 + 0.08,
        r = 600;
      positions[i * 3] = r * Math.cos(t) * Math.cos(u * 1.5);
      positions[i * 3 + 1] = r * Math.sin(u * 1.5);
      positions[i * 3 + 2] = r * Math.sin(t) * Math.cos(u * 1.5);
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    scene.add(
      new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
          color: 0xffffff,
          size: 1.6,
          sizeAttenuation: false,
          fog: false,
        }),
      ),
    );
  }
}
