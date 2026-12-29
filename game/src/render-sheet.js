// Top-down sheet rendering: pebbled ice, house rings, stones with
// handles, the glossy brush trail, sweepers, and the aiming ghost line.
import { HACK, HOUSE, SHEET, STONE_RADIUS, TEAMS } from './sheet-config.js';

function pebbleNoise(i) {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

export function drawSheet(ctx) {
  const grad = ctx.createLinearGradient(0, SHEET.top, 0, SHEET.bottom);
  grad.addColorStop(0, '#eef8fd');
  grad.addColorStop(0.5, '#d9eef9');
  grad.addColorStop(1, '#c8e4f4');
  ctx.fillStyle = '#0a2f5c';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = grad;
  roundRect(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 26);
  ctx.fill();
  // Pebbled ice texture.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 520; i++) {
    const x = SHEET.left + 14 + pebbleNoise(i) * (SHEET.right - SHEET.left - 28);
    const y = SHEET.top + 12 + pebbleNoise(i + 900) * (SHEET.bottom - SHEET.top - 24);
    ctx.fillRect(x, y, 2.4, 1.6);
  }
  // Sheet lines: centre, hog lines, tee and back lines.
  ctx.strokeStyle = 'rgba(21,101,192,0.5)';
  ctx.lineWidth = 2;
  line(ctx, SHEET.left + 20, SHEET.centreY, SHEET.right - 20, SHEET.centreY);
  ctx.strokeStyle = 'rgba(215,38,61,0.65)';
  ctx.lineWidth = 5;
  line(ctx, 330, SHEET.top + 14, 330, SHEET.bottom - 14);
  line(ctx, 852, SHEET.top + 14, 852, SHEET.bottom - 14);
  ctx.strokeStyle = 'rgba(10,47,92,0.55)';
  ctx.lineWidth = 2;
  line(ctx, HOUSE.x, SHEET.top + 14, HOUSE.x, SHEET.bottom - 14);
  line(ctx, HOUSE.x + HOUSE.radius + 26, SHEET.top + 14, HOUSE.x + HOUSE.radius + 26, SHEET.bottom - 14);
  drawHouse(ctx);
  drawHack(ctx);
  // Wooden side boards with the rink name.
  ctx.fillStyle = '#f4c95d';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,47,92,0.55)';
  ctx.fillText('G A R U D A   H O U S E   C U R L I N G   C L U B', 640, SHEET.top + 30);
}

function drawHouse(ctx) {
  const rings = [
    [HOUSE.radius, '#1565c0'], [112, '#ffffff'], [74, '#d7263d'], [36, '#ffffff'],
  ];
  for (const [radius, colour] of rings) {
    ctx.beginPath();
    ctx.arc(HOUSE.x, HOUSE.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,47,92,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(HOUSE.x, HOUSE.y, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#0a2f5c';
  ctx.fill();
}

function drawHack(ctx) {
  ctx.fillStyle = '#37474f';
  roundRect(ctx, HACK.x - 30, HACK.y - 34, 16, 68, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(10,47,92,0.75)';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HACK', HACK.x - 22, HACK.y + 56);
}

export function drawStone(ctx, stone, highlight) {
  const team = TEAMS[stone.team];
  ctx.save();
  ctx.translate(stone.x, stone.y);
  ctx.beginPath();
  ctx.ellipse(3, 5, STONE_RADIUS, STONE_RADIUS * 0.92, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10,47,92,0.28)';
  ctx.fill();
  const body = ctx.createRadialGradient(-6, -7, 3, 0, 0, STONE_RADIUS + 2);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.55, '#cfd8dc');
  body.addColorStop(1, '#78909c');
  ctx.beginPath();
  ctx.arc(0, 0, STONE_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = '#455a64';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, STONE_RADIUS - 4.5, 0, Math.PI * 2);
  ctx.strokeStyle = team.stone;
  ctx.lineWidth = 5;
  ctx.stroke();
  // Handle, rotated by the stone's spin so curl is visible.
  ctx.rotate(stone.angle);
  ctx.fillStyle = team.dark;
  roundRect(ctx, -3.2, -11, 6.4, 22, 3);
  ctx.fill();
  ctx.fillStyle = team.stone;
  roundRect(ctx, -3.2, -11, 6.4, 9, 3);
  ctx.fill();
  ctx.restore();
  if (highlight) {
    ctx.beginPath();
    ctx.arc(stone.x, stone.y, STONE_RADIUS + 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#f4c95d';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// The swept path stays on the ice as a glossy ribbon that fades slowly.
export function drawBrushTrail(ctx, trail) {
  if (trail.length < 2) return;
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1];
    const b = trail[i];
    const alpha = Math.max(0, 0.5 - (trail.length - i) * 0.004);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = 30;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 9);
    ctx.lineTo(b.x, b.y - 9);
    ctx.strokeStyle = `rgba(244,201,93,${alpha * 0.8})`;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(a.x, a.y + 9);
    ctx.lineTo(b.x, b.y + 9);
    ctx.stroke();
  }
}

export function drawSweepers(ctx, stone, time) {
  const wag = Math.sin(time * 22) * 13;
  for (const side of [-1, 1]) {
    const bx = stone.x + 34;
    const by = stone.y + side * 26 + wag * side;
    ctx.strokeStyle = '#6d4c41';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    line(ctx, bx + 44, by + side * 34, bx, by);
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(0.5 * side + wag * 0.01);
    ctx.fillStyle = '#f4c95d';
    roundRect(ctx, -7, -24, 14, 48, 5);
    ctx.fill();
    ctx.fillStyle = '#d7263d';
    roundRect(ctx, -7, -24, 14, 10, 5);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#0a2f5c';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SWEEP!', stone.x + 40, stone.y - 62);
}

export function drawAimGhost(ctx, preview, curl) {
  ctx.fillStyle = 'rgba(10,47,92,0.75)';
  for (const point of preview.points) {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!preview.out) {
    ctx.beginPath();
    ctx.arc(preview.restX, preview.restY, STONE_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(215,38,61,0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (curl !== 0) {
    ctx.fillStyle = '#0a2f5c';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(curl < 0 ? 'IN-TURN ↩ curls up' : 'OUT-TURN ↪ curls down', 210, 150);
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
