// The Camera panel: sliders and buttons for the camera's side, height and distance,
// and Reset view. It starts folded up on small screens, and folds up when the window
// is made small.
import { $ } from '../config.js';

const STEP = 0.05;
// a side step is smaller, because the side slider covers a full circle
const SIDE_STEP = 0.025;
const SMALL_SCREEN = '(max-width: 699px), (max-height: 499px)';

export function createCameraPanel({ settings, onChange, onNudge, onReset }) {
  const panel = $('camera-panel');
  if (!panel) return { show() {} };
  const side = $('cam-side');
  const height = $('cam-height');
  const distance = $('cam-distance');

  const show = () => {
    side.value = Math.round(settings.side * 100);
    height.value = Math.round(settings.height * 100);
    distance.value = Math.round(settings.distance * 100);
  };

  side.addEventListener('input', () => {
    settings.side = side.value / 100;
    onChange();
  });
  height.addEventListener('input', () => {
    settings.height = height.value / 100;
    onChange();
  });
  distance.addEventListener('input', () => {
    settings.distance = distance.value / 100;
    onChange();
  });
  $('cam-left').addEventListener('click', () => onNudge('side', -SIDE_STEP));
  $('cam-right').addEventListener('click', () => onNudge('side', SIDE_STEP));
  $('cam-up').addEventListener('click', () => onNudge('height', STEP));
  $('cam-down').addEventListener('click', () => onNudge('height', -STEP));
  $('cam-near').addEventListener('click', () => onNudge('distance', -STEP));
  $('cam-far').addEventListener('click', () => onNudge('distance', STEP));
  $('cam-reset').addEventListener('click', () => {
    onReset();
    show();
  });

  const small = matchMedia(SMALL_SCREEN);
  const fold = () => {
    if (small.matches) panel.open = false;
  };
  small.addEventListener('change', fold);
  fold();
  show();
  return { show };
}
