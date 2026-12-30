// The countdown to midnight on January 1, 2027 (local time), the
// "Play the last 10 seconds" demo, and the celebration at zero.
import { $ } from './config.js';

// sounds (optional) plays the countdown beeps and the cheer at midnight.
export function createCountdown({ drawScreen, finale, randLaunch, sounds = null }) {
  const TARGET = new Date(2027, 0, 1, 0, 0, 0).getTime();
  let demoEnd = 0,
    celebrated = false;
  const pad = (n) => String(n).padStart(2, '0');
  function remaining() {
    return demoEnd ? demoEnd - Date.now() : TARGET - Date.now();
  }
  let lastSec = null;
  function tick() {
    const msLeft = remaining();
    if (msLeft <= 0) {
      if (!celebrated) {
        celebrated = true;
        $('big').style.opacity = 0;
        $('happy').style.display = 'block';
        $('clock').style.display = 'none';
        $('title').textContent = 'Welcome, 2027';
        drawScreen('2027', 'Happy New Year!');
        if (sounds) sounds.midnight();
        finale();
        setTimeout(finale, 3500);
        if (demoEnd)
          setTimeout(() => {
            demoEnd = 0;
            celebrated = false;
            $('happy').style.display = 'none';
            $('clock').style.display = '';
            $('title').textContent = 'Countdown to 2027';
            lastSec = null;
          }, 12000);
      }
      return;
    }
    const secondsLeft = Math.ceil(msLeft / 1000);
    $('d').textContent = Math.floor(secondsLeft / 86400);
    $('h').textContent = pad(Math.floor(secondsLeft / 3600) % 24);
    $('m').textContent = pad(Math.floor(secondsLeft / 60) % 60);
    $('s').textContent = pad(secondsLeft % 60);
    if (secondsLeft !== lastSec) {
      lastSec = secondsLeft;
      if (secondsLeft <= 10) {
        $('big').textContent = secondsLeft;
        $('big').style.opacity = 1;
        drawScreen(String(secondsLeft), 'Get ready!');
        if (sounds) sounds.beep(secondsLeft);
        randLaunch(false);
      } else {
        $('big').style.opacity = 0;
        drawScreen(
          Math.floor(secondsLeft / 3600) +
            ':' +
            pad(Math.floor(secondsLeft / 60) % 60) +
            ':' +
            pad(secondsLeft % 60),
          'until 2027',
        );
      }
    }
  }
  $('demo').addEventListener('click', () => {
    demoEnd = Date.now() + 10000;
    celebrated = false;
    lastSec = null;
    $('happy').style.display = 'none';
    $('clock').style.display = '';
  });
  // Alt+T (Option+T on a Mac) shows or hides the demo button. It goes by the key's place
  // on the keyboard, because Option+T types a different letter on a Mac.
  addEventListener('keydown', (event) => {
    if (!event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (event.code !== 'KeyT') return;
    event.preventDefault();
    $('demo').hidden = !$('demo').hidden;
  });
  document.fonts &&
    document.fonts.ready.then(() => {
      lastSec = null;
    });
  setInterval(tick, 200);
  tick();
  return {
    remaining,
    isCelebrated: () => celebrated,
  };
}
