// The camera: it sways gently in front of the tower (view.js). Drag sideways to look around,
// drag up or down to raise or lower it, scroll or pinch to bring it nearer or
// farther, tap the sky to launch a firework. The Camera panel and the keyboard
// move it too, and the chosen height and distance are remembered.
import { $, calm } from '../config.js';
import { pointOnScreen, screenSize } from '../screen.js';
import { createCameraView } from './view.js';
import { fitLens } from './lens.js';
import { DEFAULT_SETTINGS, forgetSettings, loadSettings, saveSettings } from './storage.js';
import { createCameraPanel } from './panel.js';
import { listenForKeys } from './keys.js';
import { listenForTaps } from './taps.js';

// how fast it sways, and how long it holds still after a setting is changed (seconds)
const SWAY_SPEED = 0.16;
const HOLD = 1.5;

const clamp01 = (value) => Math.min(1, Math.max(0, value));
// the side setting goes all the way around, so it carries on past either end
const wrap01 = (value) => ((value % 1) + 1) % 1;

export function createCameraControls(canvas, camera, fireworks, buildings) {
  const view = createCameraView(camera, buildings);
  const settings = loadSettings();
  // the side setting is the middle of the sway: 0.5 faces the tower
  let phase = 0;
  let yaw = 0;
  let swaying = 1;
  let hold = 0;
  let auto = !calm;
  let drag = null;
  let lens = null;
  let clockWidth = 0;

  const fit = () => {
    // the clock is as wide as its boxes, from the first to the last
    const { firstElementChild: first, lastElementChild: last } = $('clock');
    // (while it is hidden at midnight, keep the width it had)
    if (last.offsetWidth) clockWidth = last.offsetLeft + last.offsetWidth - first.offsetLeft;
    const { width, height } = screenSize();
    lens = fitLens(camera, width, height, clockWidth);
  };
  addEventListener('resize', fit);
  fit();

  const changed = () => {
    hold = HOLD;
    saveSettings(settings);
  };
  const nudge = (name, amount) => {
    const value = settings[name] + amount;
    settings[name] = name === 'side' ? wrap01(value) : clamp01(value);
    panel.show();
    changed();
  };
  const panel = createCameraPanel({
    settings,
    onChange: changed,
    onNudge: nudge,
    onReset: () => {
      Object.assign(settings, DEFAULT_SETTINGS);
      phase = 0;
      forgetSettings();
    },
  });
  listenForKeys(nudge);

  // fingers (or the mouse) on the city; two fingers pinch, so they don't drag
  const pointers = new Set();
  const lift = (e) => pointers.delete(e.pointerId);
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', (e) => {
    lift(e);
    drag = null;
  });
  canvas.addEventListener('pointerdown', (e) => {
    pointers.add(e.pointerId);
    if (pointers.size > 1) {
      drag = null;
      return;
    }
    drag = {
      ...pointOnScreen(e),
      yaw,
      height: settings.height,
      moved: false,
    };
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const point = pointOnScreen(e);
    const dx = point.x - drag.x;
    const dy = point.y - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
    // carry on swaying from wherever it is dragged to
    settings.side = wrap01((drag.yaw - dx * 0.005) / (Math.PI * 2) + 0.5);
    phase = 0;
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
    spinButton.textContent = auto ? 'Stop camera' : 'Move camera';
  };
  spinButton.addEventListener('click', () => {
    auto = !auto;
    showSpin();
  });
  showSpin();
  $('fw').addEventListener('click', fireworks.finale);

  function update(dt) {
    hold = Math.max(0, hold - dt);
    // ease in and out of the sway
    const moving = auto && !drag && !hold ? 1 : 0;
    swaying += (moving - swaying) * Math.min(1, dt * 5);
    phase += dt * SWAY_SPEED * swaying;
    yaw = view.place(
      {
        yaw: (settings.side - 0.5) * Math.PI * 2,
        sway: Math.sin(phase),
        height: settings.height,
        distance: settings.distance,
        standBack: lens.standBack,
        turn: lens.turn,
      },
      dt,
    );
  }

  return {
    update,
  };
}
