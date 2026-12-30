// Coloured searchlights sweeping the sky. Each one is a lamp on a pedestal on the
// ground; the beam comes out of the lamp's lens, starts narrow and bright, and
// widens and fades as it goes up.

// How the parts sit on top of each other (world units).
const PEDESTAL_HEIGHT = 1;
const DRUM_HEIGHT = 1.1;
const BEAM_LENGTH = 160;

// Vertical fade for the beam: bright at the lens, see-through near the top.
// On the cylinder, the top of the canvas maps to the top of the beam.
function makeBeamFade() {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, '#000');
  gradient.addColorStop(0.55, '#333');
  gradient.addColorStop(0.9, '#bbb');
  gradient.addColorStop(1, '#fff');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 4, 256);
  return new THREE.CanvasTexture(canvas);
}

// Soft round glow drawn at each lens.
function makeGlow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.3, 'rgba(255,255,255,.6)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

export function createSearchlights(scene) {
  const beams = [];

  // Shared shapes. The beam is a cone: small radius at the lens, wide at the far end.
  const beamGeo = new THREE.CylinderGeometry(8, 0.5, BEAM_LENGTH, 16, 1, true);
  beamGeo.translate(0, BEAM_LENGTH / 2 + DRUM_HEIGHT, 0);
  const pedestalGeo = new THREE.BoxGeometry(1.8, PEDESTAL_HEIGHT, 1.8);
  pedestalGeo.translate(0, PEDESTAL_HEIGHT / 2, 0);
  const drumGeo = new THREE.CylinderGeometry(0.75, 0.9, DRUM_HEIGHT, 16);
  drumGeo.translate(0, DRUM_HEIGHT / 2, 0);
  const lensGeo = new THREE.CircleGeometry(0.68, 20);
  lensGeo.rotateX(-Math.PI / 2);
  lensGeo.translate(0, DRUM_HEIGHT + 0.01, 0);

  const pedestalMat = new THREE.MeshStandardMaterial({
    color: 0x1c1f28,
    metalness: 0.4,
    roughness: 0.6,
  });
  const drumMat = new THREE.MeshStandardMaterial({
    color: 0x3a3f4c,
    metalness: 0.8,
    roughness: 0.3,
  });
  const beamFade = makeBeamFade();
  const glowTex = makeGlow();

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
    const color = new THREE.Color().setHSL(i / beamSpots.length, 0.8, 0.7);

    // pedestal stays still on the ground
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.set(x, 0, z);
    scene.add(pedestal);

    // the lamp head and its beam tilt together around the top of the pedestal,
    // so the beam always comes out of the lens
    const head = new THREE.Group();
    head.position.set(x, PEDESTAL_HEIGHT, z);
    head.add(new THREE.Mesh(drumGeo, drumMat));
    head.add(
      new THREE.Mesh(
        lensGeo,
        new THREE.MeshBasicMaterial({ color: color.clone().lerp(new THREE.Color(0xffffff), 0.6) }),
      ),
    );

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    glow.position.y = DRUM_HEIGHT + 0.2;
    glow.scale.setScalar(3.2);
    head.add(glow);

    const beamMat = new THREE.MeshBasicMaterial({
      color,
      alphaMap: beamFade,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    });
    head.add(new THREE.Mesh(beamGeo, beamMat));

    scene.add(head);
    beams.push({ head, phase: i * 1.3 });
  });

  return function sweepBeams(t) {
    beams.forEach(({ head, phase }) => {
      head.rotation.z = Math.sin(t * 0.4 + phase) * 0.45;
      head.rotation.x = Math.cos(t * 0.33 + phase) * 0.35;
    });
  };
}
