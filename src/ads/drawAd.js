// Draws one ad onto a canvas. Digital screens are animated; printed posters are drawn once.
import { AW, AH } from './adContent.js';
import { drawArt } from './artScenes.js';
import { drawProduct } from './products.js';
import { roundRect, wrapText } from './canvasHelpers.js';

export function drawAd(ctx, ad, k, time, digital) {
  if (ad.art) {
    drawArt(ctx, ad, time);
    if (digital) {
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.25 * Math.sin(time * 5 + i)})`;
        ctx.beginPath();
        ctx.arc((i * 97 + time * 40) % AW, (i * 37) % (AH - 70), 2, 0, 7);
        ctx.fill();
      }
    }
    ctx.strokeStyle = digital ? '#000' : '#e8e2d0';
    ctx.lineWidth = digital ? 6 : 10;
    ctx.strokeRect(0, 0, AW, AH);
    return;
  }
  // background with soft studio light
  ctx.fillStyle = ad.b;
  ctx.fillRect(0, 0, AW, AH);
  const spotlight = ctx.createRadialGradient(130, AH * 0.45, 10, 130, AH * 0.45, 190);
  spotlight.addColorStop(0, ad.a + '66');
  spotlight.addColorStop(1, ad.a + '00');
  ctx.fillStyle = spotlight;
  ctx.fillRect(0, 0, AW, AH);
  if (digital) {
    for (let i = 0; i < 14; i++) {
      const px = (i * 97 + time * 50 * (1 + (i % 3))) % AW,
        py = (i * 53 + Math.sin(time * 2 + i) * 30 + AH) % AH;
      ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.2 * Math.sin(time * 5 + i)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + (i % 2), 0, 7);
      ctx.fill();
    }
  }
  // the product
  ctx.save();
  ctx.translate(130, AH * 0.52);
  const bob = digital ? Math.sin(time * 2) * 4 : 0;
  ctx.translate(0, bob);
  drawProduct(ctx, ad.ic, time);
  ctx.restore();
  // text block on the right
  ctx.textAlign = 'left';
  ctx.fillStyle = ad.a;
  ctx.font = '900 46px "Big Shoulders Display",Impact,sans-serif';
  ctx.save();
  ctx.translate(250, 78);
  let w = ctx.measureText(ad.t).width;
  if (w > AW - 266) ctx.scale((AW - 266) / w, 1);
  ctx.fillText(ad.t, 0, 0);
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = '500 19px "DM Sans",sans-serif';
  wrapText(ctx, ad.s, 250, 108, AW - 266, 22);
  // price tag
  const pulse = digital ? 1 + Math.sin(time * 3) * 0.05 : 1;
  ctx.save();
  ctx.translate(330, 192);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = ad.a;
  roundRect(ctx, -80, -30, 160, 60, 12);
  ctx.fill();
  ctx.fillStyle = ad.b;
  ctx.textAlign = 'center';
  ctx.font = '900 40px "Big Shoulders Display",Impact,sans-serif';
  ctx.fillText(ad.p, 0, 14);
  ctx.restore();
  if (digital) {
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.fillRect(0, AH - 24, AW, 24);
    ctx.fillStyle = ad.a;
    ctx.font = '700 15px "DM Sans",sans-serif';
    ctx.textAlign = 'left';
    const msg = '  HAPPY NEW YEAR 2027  •  OPEN LATE TONIGHT  •  ';
    const messageWidth = ctx.measureText(msg).width,
      scroll = -((time * 70) % messageWidth);
    for (let o = scroll; o < AW; o += messageWidth) ctx.fillText(msg, o, AH - 7);
  }
  // screen glass: faint highlight like a real panel
  const glare = ctx.createLinearGradient(0, 0, AW, AH);
  glare.addColorStop(0, 'rgba(255,255,255,.10)');
  glare.addColorStop(0.35, 'rgba(255,255,255,0)');
  ctx.fillStyle = glare;
  ctx.fillRect(0, 0, AW, AH);
  ctx.strokeStyle = digital ? '#000' : '#e8e2d0';
  ctx.lineWidth = digital ? 6 : 10;
  ctx.strokeRect(0, 0, AW, AH);
}
