// Materials for the Phnom Penh landmarks. Walls and gold have a little glow of
// their own, as if lit by floodlights at night.

function floodlit(color, glow, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: glow,
    emissiveIntensity: 0.6,
    roughness: 0.7,
    ...extra,
  });
}

export function createLandmarkMaterials() {
  return {
    whiteWall: floodlit(0xf4efe2, 0x4a463a),
    gold: floodlit(0xd9a520, 0x5a3a08, { metalness: 0.6, roughness: 0.35 }),
    roofOrange: floodlit(0xe09a1a, 0x4a2a00),
    roofYellow: floodlit(0xf0b830, 0x4a3400),
    greenTrim: floodlit(0x2f8a4a, 0x0a2a14),
    platform: floodlit(0xd6cfba, 0x2a2820),
    platformTop: floodlit(0xe8e2d0, 0x2a2820),
    sandstone: floodlit(0xc98a5a, 0x3a1e08),
    sandstoneLight: floodlit(0xd4955f, 0x3a1e08),
    sandstoneDark: floodlit(0xb07a4e, 0x2a1406),
    stonePath: new THREE.MeshStandardMaterial({ color: 0xcfc6ae, roughness: 0.9 }),
    lawn: new THREE.MeshStandardMaterial({ color: 0x2f6a3a, roughness: 1 }),
    hill: new THREE.MeshStandardMaterial({ color: 0x2a5a34, roughness: 1 }),
    leaves: new THREE.MeshStandardMaterial({ color: 0x24502c, roughness: 1 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x5a3a2a, roughness: 1 }),
    water: new THREE.MeshStandardMaterial({
      color: 0x2a7ab8,
      emissive: 0x1a5a90,
      emissiveIntensity: 0.8,
      roughness: 0.15,
      metalness: 0.3,
    }),
    bench: new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.9 }),
    flowerBed: new THREE.MeshStandardMaterial({ color: 0x1f4a26, roughness: 1 }),
  };
}
