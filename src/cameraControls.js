// Camera input: the camera slowly circles the city (cameraView.js). Drag to look
// around, scroll or pinch to zoom, tap the sky to launch a firework.
import { $, calm } from './config.js';
import { VIEW, createCameraView, fitLens } from './cameraView.js';

const SPIN_SPEED = 0.05;

export function createCameraControls(canvas, camera, fireworks, buildings) {
  const { launch, finale } = fireworks;
  const view = createCameraView(camera, buildings);
  const state = {
    // start facing the plaza with the river and bridges in view
    yaw: 2.5,
    elevation: VIEW.elevation,
    distance: VIEW.distance,
  };
  let auto = !calm;
  let drag = null;
  let standBack = 1;

  const zoomTo = (distance) => {
    state.distance = Math.min(VIEW.maxDistance, Math.max(VIEW.minDistance, distance));
  };

  const fit = () => {
    standBack = fitLens(camera, camera.aspect);
  };
  addEventListener('resize', fit);
  fit();

  canvas.addEventListener('pointerdown', (e) => {
    drag = {
      x: e.clientX,
      y: e.clientY,
      yaw: state.yaw,
      elevation: state.elevation,
      moved: false,
    };
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
    state.yaw = drag.yaw - dx * 0.005;
    state.elevation = Math.min(
      VIEW.maxElevation,
      Math.max(VIEW.minElevation, drag.elevation + dy * 0.004),
    );
  });

  // a tap without dragging launches a firework where the sky was tapped
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  canvas.addEventListener('pointerup', (e) => {
    if (drag && !drag.moved) {
      mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      const direction = ray.ray.direction;
      const origin = ray.ray.origin;
      const t = (90 - origin.y) / direction.y;
      let p;
      if (t > 0 && isFinite(t)) p = origin.clone().addScaledVector(direction, t);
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
      zoomTo(state.distance + e.deltaY * 0.2);
    },
    {
      passive: false,
    },
  );

  let pinch = 0;
  canvas.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length !== 2) return;
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      if (pinch) zoomTo(state.distance - (d - pinch) * 0.5);
      pinch = d;
    },
    {
      passive: true,
    },
  );
  canvas.addEventListener('touchend', () => (pinch = 0));

  const spinButton = $('spin');
  const showSpin = () => {
    spinButton.textContent = auto ? 'Stop camera' : 'Spin camera';
  };
  spinButton.addEventListener('click', () => {
    auto = !auto;
    showSpin();
  });
  showSpin();
  $('fw').addEventListener('click', finale);

  function update(dt) {
    if (auto && !drag) state.yaw += dt * SPIN_SPEED;
    view.place(
      {
        yaw: state.yaw,
        elevation: state.elevation,
        distance: state.distance * standBack,
      },
      dt,
    );
  }

  return {
    update,
  };
}
