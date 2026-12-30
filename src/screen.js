// The shape of the screen. A phone held upright shows the page turned sideways, so the
// city is always wide; style.css does the turning (with the same media query), and these
// helpers give the size and the touch positions as the page sees them.
const SIDEWAYS = matchMedia(
  '(orientation: portrait) and (pointer: coarse) and (max-width: 699px)',
);

export function screenSize() {
  if (!SIDEWAYS.matches) return { width: innerWidth, height: innerHeight };
  // the size of the page before it is turned
  return { width: document.body.offsetWidth, height: document.body.offsetHeight };
}

// Where a mouse or touch event is on the page.
export function pointOnScreen({ clientX, clientY }) {
  if (!SIDEWAYS.matches) return { x: clientX, y: clientY };
  return { x: clientY, y: innerWidth - clientX };
}
