// Scoreboard in the sport's own spirit, plus the shot-calling panel:
// shot buttons, an honest weight meter, curl and hammer indicators.
import { ENDS_IN_MATCH, STONES_PER_TEAM, TEAMS, WEIGHT_MARKS } from './sheet-config.js';
import { roundRect } from './render-sheet.js';

export const SHOT_BUTTONS = WEIGHT_MARKS.map((mark, i) => ({
  ...mark, x: 84 + i * 158, y: 640, w: 144, h: 44,
}));

export function drawScoreboard(ctx, state) {
  ctx.fillStyle = '#07182b';
  ctx.fillRect(0, 0, 1280, 86);
  ctx.fillStyle = '#f4c95d';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('GARUDA HOUSE', 28, 40);
  ctx.fillStyle = '#cfe8f7';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('6 ends · 16 stones an end · draws, guards, freezes, take-outs', 28, 66);

  drawTeamPlate(ctx, 430, 'garuda', state);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${state.score.garuda} — ${state.score.glacier}`, 640, 52);
  drawTeamPlate(ctx, 720, 'glacier', state);

  ctx.fillStyle = '#f4c95d';
  roundRect(ctx, 1010, 14, 242, 58, 10);
  ctx.fill();
  ctx.fillStyle = '#07182b';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`END ${state.end} / ${ENDS_IN_MATCH}`, 1131, 39);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`HAMMER: ${TEAMS[state.hammer].name}`, 1131, 62);
}

function drawTeamPlate(ctx, x, teamId, state) {
  const team = TEAMS[teamId];
  ctx.fillStyle = team.stone;
  roundRect(ctx, x, 14, 130, 58, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(team.name, x + 65, 38);
  // Stones remaining this end, as pips.
  const left = STONES_PER_TEAM - state.thrown[teamId];
  for (let i = 0; i < STONES_PER_TEAM; i++) {
    ctx.beginPath();
    ctx.arc(x + 22 + i * 13, 58, 4.6, 0, Math.PI * 2);
    ctx.fillStyle = i < left ? '#ffffff' : 'rgba(255,255,255,0.28)';
    ctx.fill();
  }
  if (state.hammer === teamId) {
    ctx.fillStyle = '#f4c95d';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('⚒', x + 118, 36);
  }
}

export function drawControlPanel(ctx, state) {
  ctx.fillStyle = '#0a2f5c';
  ctx.fillRect(0, 624, 1280, 96);
  for (const button of SHOT_BUTTONS) {
    const active = state.shot === button.key;
    ctx.fillStyle = active ? '#f4c95d' : '#123f73';
    roundRect(ctx, button.x, button.y, button.w, button.h, 9);
    ctx.fill();
    ctx.fillStyle = active ? '#07182b' : '#eaf6fd';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(button.label, button.x + button.w / 2, button.y + 28);
  }
  drawWeightMeter(ctx, state);
  ctx.fillStyle = '#cfe8f7';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message, 84, 706);
  ctx.textAlign = 'right';
  ctx.fillText('Mouse aim · W/S weight · A/D curl · Space deliver · hold mouse sweep · M mute', 1216, 706);
}

function drawWeightMeter(ctx, state) {
  const x = 760;
  const y = 648;
  const w = 430;
  ctx.fillStyle = '#07182b';
  roundRect(ctx, x, y, w, 26, 8);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#4fc3f7');
  grad.addColorStop(0.55, '#81c784');
  grad.addColorStop(0.85, '#ffb74d');
  grad.addColorStop(1, '#e53935');
  ctx.fillStyle = grad;
  roundRect(ctx, x + 3, y + 3, (w - 6) * state.weight / 100, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  for (const mark of WEIGHT_MARKS) {
    const mx = x + w * mark.weight / 100;
    ctx.fillRect(mx - 1, y - 5, 2, 8);
    // DRAW and FREEZE marks sit close together: stagger their labels.
    ctx.fillText(mark.label, mx, mark.key === 'freeze' ? y + 44 : y - 9);
  }
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`WEIGHT ${Math.round(state.weight)}`, x + w / 2, y + 19);
}

export function drawEndSummary(ctx, state) {
  ctx.fillStyle = 'rgba(7,24,43,0.72)';
  ctx.fillRect(0, 86, 1280, 538);
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, 340, 150, 600, 400, 18);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#07182b';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(state.phase === 'matchEnd' ? 'MATCH RESULT' : `END ${state.end} COMPLETE`, 640, 205);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(state.message, 640, 242);
  // Per-end score table, clubhouse style.
  const startX = 470;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('', startX, 292);
  for (let e = 0; e < ENDS_IN_MATCH; e++) {
    ctx.fillText(String(e + 1), startX + 60 + e * 52, 292);
  }
  ctx.fillText('TOT', startX + 60 + ENDS_IN_MATCH * 52, 292);
  for (const [row, teamId] of ['garuda', 'glacier'].entries()) {
    const y = 332 + row * 44;
    ctx.fillStyle = TEAMS[teamId].stone;
    ctx.textAlign = 'right';
    ctx.fillText(TEAMS[teamId].name, startX + 34, y);
    ctx.fillStyle = '#07182b';
    ctx.textAlign = 'center';
    for (let e = 0; e < ENDS_IN_MATCH; e++) {
      const value = state.endScores[e] ? state.endScores[e][teamId] : '·';
      ctx.fillText(String(value), startX + 60 + e * 52, y);
    }
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(String(state.score[teamId]), startX + 60 + ENDS_IN_MATCH * 52, y);
    ctx.font = 'bold 17px Georgia, serif';
  }
  ctx.fillStyle = '#0a2f5c';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(
    state.phase === 'matchEnd'
      ? 'Press R for a rematch — hammer to the loser, as it should be.'
      : `Hammer next end: ${TEAMS[state.hammer].name} · press Space for end ${state.end + 1}`,
    640, 492,
  );
}
