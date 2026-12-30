// Picture scenes for screens and posters: Angkor Wat, Preah Vihear,
// a celebrating crowd, the pyramids, the Moon landing and the Great Wall.
import { AW, AH } from './adContent.js';

function sky(ctx, top, bot) {
  const gradient = ctx.createLinearGradient(0, 0, 0, AH);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bot);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, AW, AH);
}
function artTower(ctx, cx, base, w, h, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, base);
  for (let k = 0; k <= 5; k++) {
    const yy = base - (h * k) / 5,
      ww = (w / 2) * (1 - k / 6.5);
    ctx.lineTo(cx - ww, yy);
    ctx.lineTo(cx - ww * 0.86, yy - h / 12);
  }
  ctx.lineTo(cx, base - h - h * 0.18);
  for (let k = 5; k >= 0; k--) {
    const yy = base - (h * k) / 5,
      ww = (w / 2) * (1 - k / 6.5);
    ctx.lineTo(cx + ww * 0.86, yy - h / 12);
    ctx.lineTo(cx + ww, yy);
  }
  ctx.closePath();
  ctx.fill();
}
function person(ctx, px, py, s, arms) {
  ctx.beginPath();
  ctx.arc(px, py - s * 1.9, s * 0.32, 0, 7);
  ctx.fill();
  ctx.fillRect(px - s * 0.3, py - s * 1.6, s * 0.6, s * 0.9);
  ctx.fillRect(px - s * 0.28, py - s * 0.7, s * 0.2, s * 0.7);
  ctx.fillRect(px + s * 0.08, py - s * 0.7, s * 0.2, s * 0.7);
  ctx.save();
  ctx.translate(px, py - s * 1.5);
  ctx.lineWidth = s * 0.18;
  ctx.strokeStyle = ctx.fillStyle;
  ctx.beginPath();
  ctx.moveTo(-s * 0.25, 0);
  ctx.lineTo(-s * 0.6, -s * 0.6 * arms);
  ctx.moveTo(s * 0.25, 0);
  ctx.lineTo(s * 0.6, -s * 0.6 * arms);
  ctx.stroke();
  ctx.restore();
}
export function drawArt(ctx, ad, time) {
  if (ad.art === 'angkor') {
    sky(ctx, '#ff9a5a', '#5a2a6a');
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(400, 90, 26, 0, 7);
    ctx.fill();
    const c = '#2a1636';
    artTower(ctx, 256, 170, 58, 95, c);
    artTower(ctx, 186, 172, 44, 66, c);
    artTower(ctx, 326, 172, 44, 66, c);
    artTower(ctx, 130, 176, 34, 46, c);
    artTower(ctx, 382, 176, 34, 46, c);
    ctx.fillStyle = c;
    ctx.fillRect(60, 168, 392, 14);
    ctx.fillStyle = 'rgba(255,170,110,.35)';
    ctx.fillRect(0, 182, AW, AH - 182);
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.scale(1, -1);
    ctx.translate(0, -364);
    artTower(ctx, 256, 170, 58, 95, c);
    artTower(ctx, 186, 172, 44, 66, c);
    artTower(ctx, 326, 172, 44, 66, c);
    ctx.restore();
  } else if (ad.art === 'preah') {
    sky(ctx, '#7fb6ff', '#ffd9a8');
    ctx.fillStyle = '#4a5a3a';
    ctx.beginPath();
    ctx.moveTo(0, AH);
    ctx.lineTo(0, 150);
    ctx.lineTo(200, 120);
    ctx.lineTo(380, 105);
    ctx.lineTo(470, 120);
    ctx.lineTo(AW, 200);
    ctx.lineTo(AW, AH);
    ctx.fill();
    ctx.fillStyle = '#8a6a4a';
    for (let k = 0; k < 5; k++) {
      const gx = 150 + k * 55,
        gy = 122 - k * 4;
      ctx.fillRect(gx, gy - 22, 34, 22);
      ctx.beginPath();
      ctx.moveTo(gx - 4, gy - 22);
      ctx.lineTo(gx + 17, gy - 40);
      ctx.lineTo(gx + 38, gy - 22);
      ctx.fill();
    }
    ctx.fillStyle = '#6a4a32';
    ctx.fillRect(140, 120, 280, 6);
  } else if (ad.art === 'party') {
    sky(ctx, '#0b1440', '#2a1050');
    for (let i = 0; i < 4; i++) {
      const fx = 80 + i * 120,
        fy = 60 + (i % 2) * 20,
        r = 24 + 10 * Math.sin(time * 2 + i);
      ctx.strokeStyle = ['#ffc94a', '#ff5fa2', '#7fd8ff', '#7dffb2'][i];
      ctx.lineWidth = 2;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(fx + Math.cos(a) * r * 0.3, fy + Math.sin(a) * r * 0.3);
        ctx.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#120820';
    for (let i = 0; i < 14; i++)
      person(ctx, 20 + i * 36, AH - 4, 16 + (i % 3) * 3, 1 + Math.sin(time * 4 + i) * 0.5);
  } else if (ad.art === 'pyramid') {
    sky(ctx, '#ffb85a', '#ffe3a0');
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.arc(420, 70, 30, 0, 7);
    ctx.fill();
    [
      [150, 190, 120],
      [300, 190, 150],
      [420, 190, 80],
    ].forEach(([cx, b, h]) => {
      ctx.fillStyle = '#c28a3a';
      ctx.beginPath();
      ctx.moveTo(cx - h, b);
      ctx.lineTo(cx, b - h);
      ctx.lineTo(cx + h, b);
      ctx.fill();
      ctx.fillStyle = '#a06e2a';
      ctx.beginPath();
      ctx.moveTo(cx, b - h);
      ctx.lineTo(cx + h, b);
      ctx.lineTo(cx + h * 0.25, b);
      ctx.fill();
    });
    ctx.fillStyle = '#d9a850';
    ctx.fillRect(0, 190, AW, AH - 190);
  } else if (ad.art === 'moon') {
    sky(ctx, '#05060f', '#14182e');
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = '#fff';
      ctx.fillRect((i * 131) % AW, (i * 71) % 150, 2, 2);
    }
    ctx.fillStyle = '#3a7bd5';
    ctx.beginPath();
    ctx.arc(420, 60, 26, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#4caf50';
    ctx.beginPath();
    ctx.arc(412, 55, 10, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#9a9aa2';
    ctx.beginPath();
    ctx.ellipse(256, 230, 300, 70, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#eee';
    person(ctx, 200, 190, 22, 0.3);
    ctx.fillStyle = '#ccc';
    ctx.fillRect(250, 120, 3, 70);
    ctx.fillStyle = '#d9472b';
    ctx.fillRect(253, 120, 34, 20);
  } else if (ad.art === 'wall') {
    sky(ctx, '#9fd0ff', '#e8f4ff');
    ctx.fillStyle = '#5a7a4a';
    ctx.beginPath();
    ctx.moveTo(0, AH);
    ctx.lineTo(0, 140);
    ctx.lineTo(90, 90);
    ctx.lineTo(190, 150);
    ctx.lineTo(300, 80);
    ctx.lineTo(410, 140);
    ctx.lineTo(AW, 100);
    ctx.lineTo(AW, AH);
    ctx.fill();
    ctx.strokeStyle = '#b99a6a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.lineTo(90, 100);
    ctx.lineTo(190, 160);
    ctx.lineTo(300, 90);
    ctx.lineTo(410, 150);
    ctx.lineTo(AW, 110);
    ctx.stroke();
    ctx.fillStyle = '#a8875a';
    [
      [90, 100],
      [300, 90],
      [AW - 20, 112],
    ].forEach(([wx, wy]) => ctx.fillRect(wx - 9, wy - 24, 18, 24));
  }
  // caption band
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  ctx.fillRect(0, AH - 58, AW, 58);
  ctx.textAlign = 'left';
  ctx.fillStyle = ad.a;
  ctx.font = '900 30px "Big Shoulders Display",Impact,sans-serif';
  ctx.fillText(ad.t, 16, AH - 26);
  ctx.fillStyle = '#fff';
  ctx.font = '600 17px "DM Sans",sans-serif';
  ctx.fillText(ad.s, 16, AH - 7);
}
