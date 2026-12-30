// Keyboard: W / S or the up and down arrows move the camera up and down,
// Q / E or - / + bring it nearer or farther.
const KEYS = {
  w: ['height', 1],
  arrowup: ['height', 1],
  s: ['height', -1],
  arrowdown: ['height', -1],
  q: ['distance', -1],
  '-': ['distance', -1],
  e: ['distance', 1],
  '+': ['distance', 1],
  '=': ['distance', 1],
};

export function listenForKeys(nudge) {
  addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // let sliders, buttons and text boxes use their own keys
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const action = KEYS[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    nudge(action[0], action[1] * 0.04);
  });
}
