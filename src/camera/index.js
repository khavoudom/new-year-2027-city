// The camera: it slowly circles the plaza (view.js). Drag sideways to look around,
// drag up or down to raise or lower it, scroll or pinch to bring it nearer or
// farther, tap the sky to launch a firework. The Camera panel and the keyboard
// move it too, and the chosen height and distance are remembered.
import { $, calm } from '../config.js';
import { createCameraView } from './view.js';
import { fitLens } from './lens.js';
import { DEFAULT_SETTINGS, forgetSettings, loadSettings, saveSettings } from './storage.js';
import { createCameraPanel } from './panel.js';
import { listenForKeys } from './keys.js';
import { listenForTaps } from './taps.js';

const SPIN_SPEED = 0.05;

const clamp01 = (value) => Math.min(1, Math.max(0, value));

export function createCameraControls(canvas, camera, fireworks, buildings) {
  const view = createCameraView(camera, buildings);
  // start looking across the plaza with the tower a little to one side
  let yaw = 0.6;
  const settings = loadSettings();
  let auto = !calm;
  let drag = null;
  let standBack = 1;

  const fit = () => {
    standBack = fitLens(camera, camera.aspect);
  };
  addEventListener('resize', fit);
  fit();

  const changed = () => saveSettings(settings);
  const panel = createCameraPanel({
    settings,
    onChange: changed,
    onReset: () => {
      Object.assign(settings, DEFAULT_SETTINGS);
      forgetSettings();
    },
  });
  const nudge = (name, amount) => {
    settings[name] = clamp01(settings[name] + amount);
    panel.show();
    changed();
  };
  listenForKeys(nudge);

  canvas.addEventListener('pointerdown', (e) => {
    drag = {
      x: e.clientX,
      y: e.clientY,
      yaw,
      height: settings.height,
      moved: false,
    };
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
    yaw = drag.yaw - dx * 0.005;
    settings.height = clamp01(drag.height + dy * 0.002);
    panel.show();
  });

  canvas.addEventListener('pointerup', () => {
    if (drag && drag.moved) changed();
  });
  listenForTaps(canvas, camera, fireworks.launch, () => {
    const tapped = drag && !drag.moved;
    drag = null;
    return tapped;
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      nudge('distance', e.deltaY * 0.0008);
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
      if (pinch) nudge('distance', -(d - pinch) * 0.002);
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
  $('fw').addEventListener('click', fireworks.finale);

  function update(dt) {
    if (auto && !drag) yaw += dt * SPIN_SPEED;
    view.place(
      {
        yaw,
        height: settings.height,
        distance: settings.distance,
        standBack,
      },
      dt,
    );
  }

  return {
    update,
  };
}
