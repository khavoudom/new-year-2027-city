// The landmark tower with its golden spire, the glowing ball on top
// and the big countdown screen.
export function createTower(scene) {
  // landmark tower with clock face
  const towerMat = new THREE.MeshStandardMaterial({
    color: 0x2a2350,
    emissive: 0x3a1d66,
    emissiveIntensity: 0.6,
    roughness: 0.5,
  });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 4, 90, 8), towerMat);
  tower.position.set(0, 45, -30);
  scene.add(tower);
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(2.2, 18, 8),
    new THREE.MeshStandardMaterial({
      color: 0xffc94a,
      emissive: 0xffa020,
      emissiveIntensity: 0.8,
    }),
  );
  spire.position.set(0, 99, -30);
  scene.add(spire);
  const ballMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffd27a,
    emissiveIntensity: 1.2,
    metalness: 0.5,
    roughness: 0.2,
  });
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 1), ballMat);
  ball.position.set(0, 108, -30);
  scene.add(ball);
  // big screen on tower
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 512;
  screenCanvas.height = 256;
  const screenCtx = screenCanvas.getContext('2d');
  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 12),
    new THREE.MeshBasicMaterial({
      map: screenTexture,
    }),
  );
  screen.position.set(0, 40, -25.6);
  scene.add(screen);
  function drawScreen(text, subtitle) {
    screenCtx.fillStyle = '#120a2e';
    screenCtx.fillRect(0, 0, 512, 256);
    screenCtx.strokeStyle = '#ffc94a';
    screenCtx.lineWidth = 8;
    screenCtx.strokeRect(4, 4, 504, 248);
    screenCtx.fillStyle = '#ffc94a';
    screenCtx.textAlign = 'center';
    screenCtx.font = '900 110px "Big Shoulders Display",sans-serif';
    screenCtx.fillText(text, 256, 150);
    screenCtx.fillStyle = '#ffffff';
    screenCtx.font = '600 30px "DM Sans",sans-serif';
    screenCtx.fillText(subtitle, 256, 210);
    screenTexture.needsUpdate = true;
  }
  function spinBall(t, dt) {
    ball.rotation.y += dt * 0.8;
    ballMat.emissiveIntensity = 1 + Math.sin(t * 4) * 0.3;
  }
  return {
    drawScreen,
    spinBall,
  };
}
