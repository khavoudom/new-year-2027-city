// The Sound on/off button. Sound is on by default: it starts when the page loads if
// the browser allows it, and otherwise at the visitor's first tap, click, drag,
// scroll or key press. Turning it off with the button is remembered on this device.
const STORAGE_KEY = 'ny2027-sound';
const FIRST_TOUCH_EVENTS = ['pointerdown', 'touchstart', 'keydown', 'wheel'];

function turnedOffBefore() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'off';
  } catch (error) {
    return false;
  }
}

function remember(on) {
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch (error) {
    // storage can be blocked; the button still works for this visit
  }
}

export function createSoundToggle(button, engine) {
  if (!button) return;
  const show = (on) => {
    button.textContent = on ? '🔊 Sound on' : '🔇 Sound off';
    if (button.setAttribute) button.setAttribute('aria-pressed', on ? 'true' : 'false');
  };

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    const on = !engine.enabled;
    const working = engine.setEnabled(on);
    remember(on);
    show(working);
    if (on && !working) button.textContent = '🔇 No sound here';
  });

  if (turnedOffBefore()) {
    show(false);
    return;
  }

  // try to start right away; browsers that block it will wait for the first touch
  show(engine.setEnabled(true));
  if (typeof window === 'undefined' || !window.addEventListener) return;
  const startOnFirstTouch = (event) => {
    FIRST_TOUCH_EVENTS.forEach((name) => window.removeEventListener(name, startOnFirstTouch, true));
    // a tap on the button itself is handled by the button
    if (event.target === button) return;
    if (engine.enabled) engine.setEnabled(true);
  };
  FIRST_TOUCH_EVENTS.forEach((name) => window.addEventListener(name, startOnFirstTouch, true));
}
