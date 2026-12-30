// Product drawings for the ads: cups, noodle soup, ice cream, tickets and more.
import { roundRect, shadedFill } from './canvasHelpers.js';

export function drawProduct(ctx, icon, time) {
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath();
  ctx.ellipse(0, 78, 70, 12, 0, 0, 7);
  ctx.fill();
  if (icon === 'cup') {
    ctx.fillStyle = shadedFill(ctx, '#fff', '#c9c2b8', 0, 0, 90);
    ctx.beginPath();
    ctx.moveTo(-50, -50);
    ctx.lineTo(50, -50);
    ctx.lineTo(38, 72);
    ctx.lineTo(-38, 72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a4a22';
    ctx.fillRect(-48, -20, 96, 26);
    ctx.fillStyle = '#fff';
    ctx.font = '700 14px "DM Sans",sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT', 0, -2);
    ctx.fillStyle = '#e8e2d8';
    roundRect(ctx, -56, -66, 112, 18, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.6)';
    ctx.lineWidth = 3;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 18, -74);
      ctx.bezierCurveTo(
        k * 18 + 10,
        -90,
        k * 18 - 10,
        -100,
        k * 18 + 4,
        -118 + Math.sin(time * 3 + k) * 4,
      );
      ctx.stroke();
    }
  } else if (icon === 'bowl') {
    ctx.fillStyle = shadedFill(ctx, '#ff8a5a', '#a8321a', 0, 30, 90);
    ctx.beginPath();
    ctx.arc(0, 10, 72, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3d28a';
    ctx.beginPath();
    ctx.ellipse(0, 10, 72, 16, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#e8b85a';
    ctx.lineWidth = 3;
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc(-30 + k * 12, 10, 10, 0, Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = '#6a8a3a';
    ctx.beginPath();
    ctx.arc(20, 4, 7, 0, 7);
    ctx.arc(-24, 6, 6, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(30, -60);
    ctx.lineTo(-10, 8);
    ctx.moveTo(46, -56);
    ctx.lineTo(2, 8);
    ctx.stroke();
  } else if (icon === 'cone') {
    ctx.fillStyle = '#d9a050';
    ctx.beginPath();
    ctx.moveTo(-34, -6);
    ctx.lineTo(34, -6);
    ctx.lineTo(0, 80);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b07a32';
    ctx.lineWidth = 2;
    for (let k = -3; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 10 - 20, -6);
      ctx.lineTo(k * 10 + 20, 70);
      ctx.stroke();
    }
    ctx.fillStyle = shadedFill(ctx, '#ffe0f0', '#ff7ab8', 0, -30, 40);
    ctx.beginPath();
    ctx.arc(0, -24, 34, 0, 7);
    ctx.fill();
    ctx.fillStyle = shadedFill(ctx, '#fff6d0', '#ffc94a', 0, -70, 34);
    ctx.beginPath();
    ctx.arc(0, -66, 28, 0, 7);
    ctx.fill();
    ['#ff5fa2', '#7fd8ff', '#7dffb2'].forEach((c, k) => {
      ctx.fillStyle = c;
      ctx.fillRect(-18 + k * 14, -72 + k * 8, 6, 3);
    });
  } else if (icon === 'ticket') {
    ctx.save();
    ctx.rotate(-0.18);
    ctx.fillStyle = shadedFill(ctx, '#ffe7a0', '#f2b632', 0, 0, 90);
    roundRect(ctx, -80, -40, 160, 80, 10);
    ctx.fill();
    ctx.fillStyle = '#3a0f5c';
    ctx.font = '900 26px "Big Shoulders Display",Impact,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ADMIT ONE', 0, -4);
    ctx.font = '700 14px "DM Sans",sans-serif';
    ctx.fillText('DEC 31 · 11 PM', 0, 20);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#3a0f5c';
    ctx.beginPath();
    ctx.moveTo(48, -40);
    ctx.lineTo(48, 40);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  } else if (icon === 'boat') {
    ctx.fillStyle = '#1f4f7a';
    ctx.fillRect(-90, 40, 180, 30);
    ctx.fillStyle = '#f4efe6';
    ctx.beginPath();
    ctx.moveTo(-80, 40);
    ctx.lineTo(90, 40);
    ctx.lineTo(70, 10);
    ctx.lineTo(-70, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe8c0';
    ctx.fillRect(-50, -20, 90, 30);
    ctx.fillStyle = '#3a2a22';
    ctx.fillRect(-56, -26, 102, 8);
    for (let k = 0; k < 9; k++) {
      ctx.fillStyle = ['#ffd34d', '#ff5fa2', '#7fd8ff'][k % 3];
      ctx.beginPath();
      ctx.arc(-80 + k * 20, 6 - Math.sin((k / 8) * Math.PI) * 16, 4, 0, 7);
      ctx.fill();
    }
  } else if (icon === 'train') {
    ctx.fillStyle = shadedFill(ctx, '#ffffff', '#9aa8b8', 0, 0, 110);
    roundRect(ctx, -90, -40, 180, 90, 24);
    ctx.fill();
    ctx.fillStyle = '#123a5a';
    for (let k = 0; k < 3; k++) (roundRect(ctx, -74 + k * 52, -26, 44, 34, 6), ctx.fill());
    ctx.fillStyle = '#2f6fb3';
    ctx.fillRect(-90, 20, 180, 10);
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath();
    ctx.arc(-70, 38, 6, 0, 7);
    ctx.arc(70, 38, 6, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.fillRect(-100, 58, 200, 6);
  } else if (icon === 'phone') {
    ctx.fillStyle = '#0d0d12';
    roundRect(ctx, -42, -82, 84, 164, 14);
    ctx.fill();
    const gradient = ctx.createLinearGradient(-36, -74, 36, 74);
    gradient.addColorStop(0, '#ff5fa2');
    gradient.addColorStop(0.5, '#6b3fa0');
    gradient.addColorStop(1, '#2f6fb3');
    ctx.fillStyle = gradient;
    roundRect(ctx, -36, -74, 72, 148, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '900 30px "Big Shoulders Display",Impact,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('2027', 0, 6);
    ctx.fillStyle = '#0d0d12';
    roundRect(ctx, -12, -70, 24, 6, 3);
    ctx.fill();
  } else if (icon === 'coco') {
    ctx.fillStyle = shadedFill(ctx, '#9adf6a', '#3f7a2a', 0, 10, 80);
    ctx.beginPath();
    ctx.arc(0, 16, 62, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#f4f0e0';
    ctx.beginPath();
    ctx.ellipse(0, -38, 30, 10, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#ff5fa2';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(6, -38);
    ctx.lineTo(30, -110);
    ctx.lineTo(46, -112);
    ctx.stroke();
  } else {
    ctx.fillStyle = shadedFill(ctx, '#ff7ab8', '#a8204a', 0, 0, 90);
    roundRect(ctx, -60, -40, 120, 110, 8);
    ctx.fill();
    ctx.fillStyle = '#ffc94a';
    ctx.fillRect(-8, -40, 16, 110);
    ctx.fillRect(-60, 6, 120, 16);
    ctx.strokeStyle = '#ffc94a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(-20, -52, 22, 14, -0.4, 0, 7);
    ctx.ellipse(20, -52, 22, 14, 0.4, 0, 7);
    ctx.stroke();
  }
}
