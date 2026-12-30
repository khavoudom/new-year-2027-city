// The Camera panel: sliders and buttons for the camera's height and distance,
// and Reset view. It starts folded up on small screens.
import { $ } from '../config.js';

const STEP = 0.05;
const SMALL_SCREEN = 700;

export function createCameraPanel({ settings, onChange, onReset }) {
  const panel = $('camera-panel');
  if (!panel) return { show() {} };
  const height = $('cam-height');
  const distance = $('cam-distance');

  const show = () => {
    height.value = Math.round(settings.height * 100);
    distance.value = Math.round(settings.distance * 100);
  };

  const nudge = (name, amount) => {
    settings[name] = Math.min(1, Math.max(0, settings[name] + amount));
    show();
    onChange();
  };

  height.addEventListener('input', () => {
    settings.height = height.value / 100;
    onChange();
  });
  distance.addEventListener('input', () => {
    settings.distance = distance.value / 100;
    onChange();
  });
  $('cam-up').addEventListener('click', () => nudge('height', STEP));
  $('cam-down').addEventListener('click', () => nudge('height', -STEP));
  $('cam-near').addEventListener('click', () => nudge('distance', -STEP));
  $('cam-far').addEventListener('click', () => nudge('distance', STEP));
  $('cam-reset').addEventListener('click', () => {
    onReset();
    show();
  });

  if (innerWidth < SMALL_SCREEN) panel.open = false;
  show();
  return { show, nudge };
}
