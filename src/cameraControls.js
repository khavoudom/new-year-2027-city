// Camera that slowly orbits the city. Drag to look around, scroll or pinch to zoom,
// tap the sky to launch a firework.
import { $, calm } from './config.js';

export function createCameraControls(canvas, camera, fireworks) {
  const { launch, finale } = fireworks;
  let yaw = 0.5,
    pitch = 0.32,
    dist = 150,
    auto = !calm,
    drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = {
      x: e.clientX,
      y: e.clientY,
      yaw,
      pitch,
      moved: false,
    };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
    yaw = drag.yaw - dx * 0.005;
    pitch = Math.min(1.2, Math.max(0.05, drag.pitch + dy * 0.004));
  });
  const ray = new THREE.Raycaster(),
    mouse = new THREE.Vector2();
  canvas.addEventListener('pointerup', (e) => {
    if (drag && !drag.moved) {
      mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      const d = ray.ray.direction,
        o = ray.ray.origin,
        t = (90 - o.y) / d.y;
      let p;
      if (t > 0 && isFinite(t)) p = o.clone().addScaledVector(d, t);
      else p = new THREE.Vector3((Math.random() - 0.5) * 100, 90, -30);
      launch(
        Math.max(-150, Math.min(150, p.x)),
        Math.max(-150, Math.min(150, p.z)),
        Math.max(50, Math.min(130, p.y)),
      );
    }
    drag = null;
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      dist = Math.min(320, Math.max(50, dist + e.deltaY * 0.15));
    },
    {
      passive: false,
    },
  );
  let pinch = 0;
  canvas.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length === 2) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
        if (pinch) dist = Math.min(320, Math.max(50, dist - (d - pinch) * 0.4));
        pinch = d;
      }
    },
    {
      passive: true,
    },
  );
  canvas.addEventListener('touchend', () => (pinch = 0));
  $('spin').addEventListener('click', () => {
    auto = !auto;
    $('spin').textContent = auto ? 'Stop camera' : 'Spin camera';
  });
  $('spin').textContent = auto ? 'Stop camera' : 'Spin camera';
  $('fw').addEventListener('click', finale);
  function update(dt) {
    if (auto && !drag) yaw += dt * 0.05;
    camera.position.set(
      Math.sin(yaw) * dist * Math.cos(pitch),
      8 + Math.sin(pitch) * dist,
      Math.cos(yaw) * dist * Math.cos(pitch),
    );
    camera.lookAt(0, 30, -10);
  }
  return {
    update,
  };
}
