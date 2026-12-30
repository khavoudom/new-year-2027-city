// The Sound on/off button. The page tries to play sound when it opens. If the browser
// allows that, sound simply plays. If the browser blocks it, sound is off, the button
// says so, and a click on the button turns it on. Turning sound off with the button is
// remembered on this device.
const STORAGE_KEY = 'ny2027-sound';
// How long the browser gets to start the sound before it counts as blocked, in
// milliseconds, once the page is drawing.
const PATIENCE = 1000;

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
    button.textContent = on ? '🔊 Sound on' : '🔇 Turn on sound';
    if (button.setAttribute) button.setAttribute('aria-pressed', on ? 'true' : 'false');
  };

  let check = null;

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    clearTimeout(check);
    // sound that is still held back counts as off, so a click turns it on
    const on = !engine.ready;
    const working = engine.setEnabled(on);
    remember(on);
    show(working);
    if (on && !working) button.textContent = '🔇 No sound here';
  });

  if (turnedOffBefore()) {
    show(false);
    return;
  }

  // try to play right away; the button says "on" only if the sound really started
  show(false);
  if (!engine.setEnabled(true)) return;
  requestAnimationFrame(() => {
    check = setTimeout(() => {
      if (!engine.ready) engine.setEnabled(false);
      show(engine.ready);
    }, PATIENCE);
  });
}
