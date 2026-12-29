// Garuda House: a complete curling match against the Glacier skip.
// Six ends, eight stones a side, hammer to the team that did not score.
import {
  ENDS_IN_MATCH, HACK, STONES_PER_TEAM, TEAMS, WEIGHT_MARKS,
  otherTeam, weightToSpeed,
} from './sheet-config.js';
import {
  anyStoneMoving, launchStone, makeStone, previewPath, stepStones,
} from './stone-physics.js';
import { describeEnd, scoreEnd, shotRock } from './end-scoring.js';
import { chooseAiShot } from './ai-skip.js';
import {
  drawAimGhost, drawBrushTrail, drawSheet, drawStone, drawSweepers,
} from './render-sheet.js';
import { SHOT_BUTTONS, drawControlPanel, drawEndSummary, drawScoreboard } from './render-hud.js';
import { playDeliveryRumble, playStoneClick, toggleMute } from './rink-audio.js';
import {
  aimPosition, coverPosition, scorePosition, takeoutPosition,
} from './demo-positions.js';

const canvas = document.getElementById('curling-canvas');
const ctx = canvas.getContext('2d');

const state = {
  phase: 'aim', // aim | sliding | aiWait | endSummary | matchEnd
  end: 1,
  score: { garuda: 0, glacier: 0 },
  endScores: [],
  hammer: 'garuda',
  thrown: { garuda: 0, glacier: 0 },
  stones: [],
  activeStone: null,
  shot: 'draw',
  weight: 56,
  curl: -1,
  aimY: 402,
  sweeping: false,
  sweepBend: 0,
  brushTrail: [],
  message: 'End 1: you have the hammer. Call the shot, set the weight, deliver.',
  aiTimer: 0,
  demo: false,
};

function currentTeam() {
  // The hammer team throws last, so the other team leads the end.
  const lead = otherTeam(state.hammer);
  const total = state.thrown.garuda + state.thrown.glacier;
  return total % 2 === 0 ? lead : state.hammer;
}

function startEnd() {
  state.stones = [];
  state.thrown = { garuda: 0, glacier: 0 };
  state.brushTrail = [];
  state.activeStone = null;
  state.phase = currentTeam() === 'garuda' ? 'aim' : 'aiWait';
  state.aiTimer = 1.1;
  state.message = `End ${state.end}: ${TEAMS[state.hammer].name} has the hammer.`;
}

function deliver(team, aimY, weight, curl, label) {
  const stone = makeStone(team, HACK.x, HACK.y);
  launchStone(stone, aimY, weightToSpeed(weight), curl);
  state.stones.push(stone);
  state.activeStone = stone;
  state.thrown[team]++;
  state.brushTrail = [];
  state.phase = 'sliding';
  state.message = `${TEAMS[team].name} plays the ${label.toLowerCase()}…`;
  playDeliveryRumble();
}

function deliverPlayerShot() {
  if (state.phase !== 'aim') return;
  const mark = WEIGHT_MARKS.find((m) => m.key === state.shot);
  deliver('garuda', state.aimY, state.weight, state.curl, mark.label);
}

function finishStone() {
  state.sweeping = false;
  const total = state.thrown.garuda + state.thrown.glacier;
  if (total >= STONES_PER_TEAM * 2) {
    finishEnd();
    return;
  }
  const next = currentTeam();
  const shot = shotRock(state.stones);
  state.message = shot
    ? `${TEAMS[shot.team].name} holds shot rock. ${TEAMS[next].name} to throw.`
    : `House is empty. ${TEAMS[next].name} to throw.`;
  if (next === 'garuda') {
    state.phase = 'aim';
  } else {
    state.phase = 'aiWait';
    state.aiTimer = 1.0;
  }
}

function finishEnd() {
  const result = scoreEnd(state.stones, state.hammer);
  if (result.scorer) state.score[result.scorer] += result.points;
  const row = { garuda: 0, glacier: 0 };
  if (result.scorer) row[result.scorer] = result.points;
  state.endScores[state.end - 1] = row;
  state.message = describeEnd(result, state.end);
  state.hammer = result.nextHammer;
  state.phase = state.end >= ENDS_IN_MATCH ? 'matchEnd' : 'endSummary';
  if (state.phase === 'matchEnd') {
    const winner = state.score.garuda === state.score.glacier
      ? 'A tied match — honours even on the sheet.'
      : `${TEAMS[state.score.garuda > state.score.glacier ? 'garuda' : 'glacier'].name} wins the match!`;
    state.message = `${state.message} ${winner}`;
  }
}

function nextEnd() {
  state.end++;
  startEnd();
}

function resetMatch() {
  state.end = 1;
  state.score = { garuda: 0, glacier: 0 };
  state.endScores = [];
  state.hammer = 'garuda';
  state.demo = false;
  startEnd();
  state.message = 'New match. You have the hammer in end 1 — make it count.';
}

function update(dt) {
  if (state.demo) return;
  if (state.phase === 'aiWait') {
    state.aiTimer -= dt;
    if (state.aiTimer <= 0) {
      const choice = chooseAiShot(state);
      state.shot = choice.shot;
      state.weight = choice.weight;
      deliver('glacier', choice.aimY, choice.weight, choice.curl, choice.label);
    }
    return;
  }
  if (state.phase !== 'sliding') return;
  const events = [];
  const sweepingNow = state.sweeping && state.activeStone && state.activeStone.team === 'garuda';
  stepStones(state.stones, dt, sweepingNow, state.sweepBend, events);
  for (const event of events) {
    if (event.type === 'hit') playStoneClick(event.power);
  }
  if (sweepingNow && state.activeStone.live) {
    state.brushTrail.push({ x: state.activeStone.x + 30, y: state.activeStone.y });
    if (state.brushTrail.length > 220) state.brushTrail.shift();
  }
  if (!anyStoneMoving(state.stones)) finishStone();
}

function render(time) {
  drawSheet(ctx);
  drawBrushTrail(ctx, state.brushTrail);
  const shot = shotRock(state.stones);
  for (const stone of state.stones) {
    if (stone.live) drawStone(ctx, stone, stone === shot);
  }
  if (state.phase === 'aim') {
    const preview = previewPath(state.aimY, weightToSpeed(state.weight), state.curl);
    drawAimGhost(ctx, preview, state.curl);
    const ready = makeStone('garuda', HACK.x, HACK.y);
    ready.angle = state.curl * 0.6;
    drawStone(ctx, ready, false);
  }
  if (state.sweeping && state.activeStone && state.activeStone.live) {
    drawSweepers(ctx, state.activeStone, time);
  }
  drawScoreboard(ctx, state);
  drawControlPanel(ctx, state);
  if (state.phase === 'endSummary' || state.phase === 'matchEnd') {
    drawEndSummary(ctx, state);
  }
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  render(now / 1000);
  requestAnimationFrame(frame);
}

// ---- Input: mouse aims and sweeps, keys call the shot. ----
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * 1280 / rect.width,
    y: (event.clientY - rect.top) * 720 / rect.height,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const point = canvasPoint(event);
  if (state.phase === 'aim') {
    state.aimY = Math.max(150, Math.min(566, point.y));
  }
  if (state.phase === 'sliding' && state.activeStone) {
    state.sweepBend = point.y < state.activeStone.y ? -1 : 1;
  }
});

canvas.addEventListener('mousedown', (event) => {
  const point = canvasPoint(event);
  const button = SHOT_BUTTONS.find(
    (b) => point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h,
  );
  if (button && state.phase === 'aim') {
    state.shot = button.key;
    state.weight = button.weight;
    return;
  }
  if (state.phase === 'sliding') state.sweeping = true;
});

window.addEventListener('mouseup', () => { state.sweeping = false; });

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') {
    state.message = toggleMute() ? 'Sound off.' : 'Sound on.';
    return;
  }
  if (key === 'r' && state.phase === 'matchEnd') { resetMatch(); return; }
  if (key === ' ') {
    event.preventDefault();
    if (state.phase === 'aim') deliverPlayerShot();
    else if (state.phase === 'endSummary') nextEnd();
    return;
  }
  if (state.phase === 'sliding' && (key === 'shift' || key === 's')) {
    state.sweeping = true;
    return;
  }
  if (state.phase !== 'aim') return;
  if (key === 'w') state.weight = Math.min(100, state.weight + 1.5);
  if (key === 's') state.weight = Math.max(5, state.weight - 1.5);
  if (key === 'a') state.curl = -1;
  if (key === 'd') state.curl = 1;
  if (key === 'q') state.curl = 0;
  const byNumber = ['guard', 'draw', 'freeze', 'takeout'][Number(key) - 1];
  if (byNumber) {
    const mark = WEIGHT_MARKS.find((m) => m.key === byNumber);
    state.shot = mark.key;
    state.weight = mark.weight;
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key === 'Shift' || event.key.toLowerCase() === 's') state.sweeping = false;
});

// Screenshot positions: ?shot=cover|aim|takeout|score freezes a real
// mid-game state so the entry screenshots are honest renders.
const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam) {
  state.demo = true;
  if (shotParam === 'cover') coverPosition(state);
  else if (shotParam === 'aim') aimPosition(state);
  else if (shotParam === 'takeout') takeoutPosition(state);
  else if (shotParam === 'score') scorePosition(state);
} else {
  startEnd();
}
requestAnimationFrame(frame);
