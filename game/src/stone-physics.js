// Stone motion: ice friction, curl that grows as the stone slows,
// sweeping that carries the stone farther and bends its line, and
// elastic stone-on-stone collisions for take-outs and raises.
import { SHEET, STONE_RADIUS } from './sheet-config.js';

const ICE_FRICTION = 74;       // px/s^2, tuned so DRAW weight stops on the tee
const SWEPT_FRICTION = 50;     // swept ice is faster ice
const REST_SPEED = 4;

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, angle: 0, live: true, thrown: false };
}

export function launchStone(stone, aimY, speed, curl) {
  const dx = 900;
  const dy = aimY - stone.y;
  const len = Math.hypot(dx, dy);
  stone.vx = (dx / len) * speed;
  stone.vy = (dy / len) * speed;
  stone.spin = curl; // -1 in-turn, +1 out-turn, 0 straight
  stone.thrown = true;
}

export function stepStones(stones, dt, sweeping, sweepBend, events) {
  for (const stone of stones) {
    if (!stone.live) continue;
    const speed = Math.hypot(stone.vx, stone.vy);
    if (speed <= 0) continue;
    // Curl: lateral acceleration, stronger late in the slide.
    const curlAccel = stone.spin * (3 + 1050 / Math.max(speed, 60));
    const px = -stone.vy / speed;
    const py = stone.vx / speed;
    stone.vx += px * curlAccel * dt;
    stone.vy += py * curlAccel * dt;
    // Sweeping bends the line toward the side the brush works.
    if (sweeping && stone.thrown && stone.vx > 40) {
      stone.vy += sweepBend * 46 * dt;
    }
    const friction = sweeping && stone.thrown ? SWEPT_FRICTION : ICE_FRICTION;
    const next = Math.max(0, speed - friction * dt);
    if (next <= REST_SPEED && speed < 26) {
      stone.vx = 0; stone.vy = 0;
    } else {
      stone.vx *= next / speed;
      stone.vy *= next / speed;
    }
    stone.x += stone.vx * dt;
    stone.y += stone.vy * dt;
    stone.angle += stone.spin * dt * 1.6 + speed * dt * 0.004;
    // Out of the sheet: through the back, or off either side.
    if (stone.x > SHEET.right + 10 || stone.y < SHEET.top + 6 || stone.y > SHEET.bottom - 6) {
      stone.live = false;
      stone.vx = 0; stone.vy = 0;
      if (events) events.push({ type: 'out', stone });
    }
  }
  collideStones(stones, events);
}

function collideStones(stones, events) {
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i];
      const b = stones[j];
      if (!a.live || !b.live) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = STONE_RADIUS * 2;
      if (dist === 0 || dist >= minDist) continue;
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = (minDist - dist) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      const rvx = b.vx - a.vx;
      const rvy = b.vy - a.vy;
      const along = rvx * nx + rvy * ny;
      if (along >= 0) continue;
      const restitution = 0.93;
      const impulse = -(1 + restitution) * along / 2;
      a.vx -= impulse * nx; a.vy -= impulse * ny;
      b.vx += impulse * nx; b.vy += impulse * ny;
      a.spin *= 0.4; b.spin *= 0.4;
      if (events) events.push({ type: 'hit', power: Math.abs(along), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
  }
}

export function anyStoneMoving(stones) {
  return stones.some((s) => s.live && Math.hypot(s.vx, s.vy) > 0.5);
}

// Ghost line for aiming: the same physics with no collisions, so the
// preview the player reads is the shot the ice will actually give.
export function previewPath(aimY, speed, curl) {
  const ghost = makeStone('garuda', 178, 358);
  launchStone(ghost, aimY, speed, curl);
  const points = [];
  for (let step = 0; step < 900; step++) {
    stepStones([ghost], 1 / 60, false, 0, null);
    if (step % 9 === 0) points.push({ x: ghost.x, y: ghost.y });
    if (!ghost.live || Math.hypot(ghost.vx, ghost.vy) === 0) break;
  }
  return { points, restX: ghost.x, restY: ghost.y, out: !ghost.live };
}
