// The countdown to midnight on January 1, 2027 (local time), the
// "Play the last 10 seconds" demo, and the celebration at zero.
import { $ } from './config.js';

// How long the big celebration goes on after midnight, and when the whole crowd cheers
// again during it, in seconds.
const CELEBRATION = 30;
const CHEERS = [7, 14, 21, 28];
// The demo goes back to the countdown a little later, once the last rockets have faded.
const DEMO_END = CELEBRATION + 4;

// sounds (optional) plays the countdown beeps and the cheer at midnight.
export function createCountdown({ drawScreen, startShow, randLaunch, sounds = null }) {
  const TARGET = new Date(2027, 0, 1, 0, 0, 0).getTime();
  let demoEnd = 0,
    celebrated = false;
  const pad = (n) => String(n).padStart(2, '0');
  function remaining() {
    return demoEnd ? demoEnd - Date.now() : TARGET - Date.now();
  }
  let lastSec = null;
  // what is still to come in a celebration; starting the demo again cancels it
  let timers = [];
  const later = (seconds, action) => timers.push(setTimeout(action, seconds * 1000));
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
        startShow(CELEBRATION);
        if (sounds) CHEERS.forEach((seconds) => later(seconds, () => sounds.cheer(1)));
        if (demoEnd)
          later(DEMO_END, () => {
            demoEnd = 0;
            celebrated = false;
            $('happy').style.display = 'none';
            $('clock').style.display = '';
            $('title').textContent = 'Countdown to 2027';
            lastSec = null;
          });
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
    timers.forEach(clearTimeout);
    timers = [];
    startShow(0);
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
