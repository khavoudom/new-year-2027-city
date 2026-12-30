// Confetti that falls in front of the camera during the New Year show, so it fills the
// picture wherever the camera is. Left out for people who asked for less motion.
import { calm, low } from './config.js';

const COUNT = calm ? 0 : low ? 110 : 240;
const COLOURS = [0xffc94a, 0xff5fa2, 0x7fd8ff, 0xb48cff, 0x7dffb2, 0xff6b3d, 0xffffff];
// pieces fall between these distances from the camera
const NEAR = 9;
const FAR = 26;
// just outside the picture; 1 is its edge
const OUTSIDE = 1.1;

const between = (from, to) => from + Math.random() * (to - from);

export function createConfetti(scene, camera) {
  const mesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.2, 0.32),
    new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide,
      fog: false,
      transparent: true,
      depthTest: false,
    }),
    Math.max(1, COUNT),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;
  mesh.visible = false;
  // it moves with the camera
  camera.add(mesh);
  scene.add(camera);

  // across and height are places in the picture, from -1 to 1
  const pieces = [];
  const colour = new THREE.Color();
  for (let i = 0; i < COUNT; i++) {
    pieces.push({
      depth: between(NEAR, FAR),
      fall: between(0.28, 0.5),
      sway: between(0.02, 0.06),
      spin: between(2, 6),
      phase: between(0, Math.PI * 2),
      across: 0,
      height: -2,
    });
    mesh.setColorAt(i, colour.setHex(COLOURS[i % COLOURS.length]));
  }

  let ends = 0;
  // Lets confetti fall for this many seconds; 0 clears it away.
  function start(seconds) {
    ends = performance.now() + seconds * 1000;
    pieces.forEach((piece) => {
      piece.across = between(-OUTSIDE, OUTSIDE);
      // begin at different heights above the picture, so they don't arrive all at once
      piece.height = seconds ? between(OUTSIDE, OUTSIDE + 2) : -2;
    });
    mesh.visible = seconds > 0 && COUNT > 0;
  }

  const dummy = new THREE.Object3D();
  function update(t, dt) {
    if (!mesh.visible) return;
    const more = performance.now() < ends;
    const halfHeight = Math.tan((camera.fov * Math.PI) / 360);
    let falling = false;
    pieces.forEach((piece, i) => {
      piece.height -= piece.fall * dt;
      if (piece.height < -OUTSIDE && more) {
        piece.height = OUTSIDE;
        piece.across = between(-OUTSIDE, OUTSIDE);
      }
      if (piece.height > -OUTSIDE) falling = true;
      const turn = t * piece.spin + piece.phase;
      const across = piece.across + Math.sin(turn * 0.5) * piece.sway;
      dummy.position.set(
        across * halfHeight * camera.aspect * piece.depth,
        piece.height * halfHeight * piece.depth,
        -piece.depth,
      );
      dummy.rotation.set(turn, turn * 0.6, piece.phase);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.visible = falling;
  }

  return { start, update };
}
