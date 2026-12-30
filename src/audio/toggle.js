// The Sound on/off button. Sound starts off; the choice is remembered on this device.
// If sound was on last time, it starts again at the visitor's first tap or click,
// because browsers only allow audio after one.
const STORAGE_KEY = 'ny2027-sound';

function remembered() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on';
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

  const turn = (on) => {
    const working = engine.setEnabled(on);
    show(working);
    remember(on);
    if (on && !working) button.textContent = '🔇 No sound here';
  };

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    turn(!engine.enabled);
  });

  show(false);
  if (remembered() && typeof window !== 'undefined' && window.addEventListener) {
    const startOnFirstTap = (event) => {
      window.removeEventListener('pointerdown', startOnFirstTap);
      window.removeEventListener('keydown', startOnFirstTap);
      if (event.target === button) return;
      turn(true);
    };
    window.addEventListener('pointerdown', startOnFirstTap);
    window.addEventListener('keydown', startOnFirstTap);
  }
}
