// Small 2D canvas drawing helpers shared by the ad artwork.
// Path of a rectangle with rounded corners.
export function roundRect(ctx, a, b, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(a + r, b);
  ctx.arcTo(a + w, b, a + w, b + h, r);
  ctx.arcTo(a + w, b + h, a, b + h, r);
  ctx.arcTo(a, b + h, a, b, r);
  ctx.arcTo(a, b, a + w, b, r);
  ctx.closePath();
}

// Writes text over several lines so it fits maxWidth.
export function wrapText(ctx, text, a, b, maxWidth, lineHeight) {
  let line = '';
  text.split(' ').forEach((wd) => {
    const tl = line ? line + ' ' + wd : wd;
    if (ctx.measureText(tl).width > maxWidth && line) {
      ctx.fillText(line, a, b);
      b += lineHeight;
      line = wd;
    } else line = tl;
  });
  ctx.fillText(line, a, b);
}

// Radial gradient that makes a round shape look lit from the top left.
export function shadedFill(ctx, c1, c2, a, b, r) {
  const gradient = ctx.createRadialGradient(a - r * 0.35, b - r * 0.35, r * 0.1, a, b, r);
  gradient.addColorStop(0, c1);
  gradient.addColorStop(1, c2);
  return gradient;
}
