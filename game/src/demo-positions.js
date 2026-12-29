// Deterministic mid-game positions used for the entry screenshots.
// Each is a real game state the renderer draws, never a mock-up.
import { makeStone } from './stone-physics.js';

function placed(team, x, y, angle) {
  const stone = makeStone(team, x, y);
  stone.thrown = true;
  stone.angle = angle;
  return stone;
}

export function coverPosition(state) {
  state.end = 6;
  state.score = { garuda: 5, glacier: 4 };
  state.hammer = 'garuda';
  state.thrown = { garuda: 7, glacier: 8 };
  state.phase = 'sliding';
  state.shot = 'draw';
  state.weight = 56;
  state.message = 'Last stone of the match — Garuda draws for the win, sweepers on it!';
  state.stones = [
    placed('glacier', 992, 330, 0.7),
    placed('garuda', 1036, 392, 2.1),
    placed('glacier', 1064, 322, 1.2),
    placed('garuda', 958, 402, 0.3),
    placed('glacier', 1018, 428, 2.8),
    placed('garuda', 884, 318, 1.7),   // guard
    placed('glacier', 872, 404, 0.9),  // guard
    placed('garuda', 1108, 382, 2.4),
  ];
  const hero = placed('garuda', 742, 386, 0.4);
  hero.vx = 150; hero.vy = -16; hero.spin = -1;
  state.stones.push(hero);
  state.activeStone = hero;
  state.sweeping = true;
  state.sweepBend = -1;
  state.brushTrail = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    state.brushTrail.push({
      x: 330 + t * 400,
      y: 430 - Math.sin(t * 2.4) * 34 - t * 30,
    });
  }
}

export function aimPosition(state) {
  state.end = 3;
  state.score = { garuda: 2, glacier: 2 };
  state.hammer = 'glacier';
  state.thrown = { garuda: 4, glacier: 4 };
  state.phase = 'aim';
  state.shot = 'draw';
  state.weight = 56;
  state.curl = -1;
  state.aimY = 402;
  state.message = 'Draw around the guard: in-turn curl bends it onto the button.';
  state.stones = [
    placed('glacier', 1006, 352, 1.1),
    placed('garuda', 1048, 398, 0.5),
    placed('glacier', 884, 356, 2.2),
    placed('garuda', 966, 300, 1.9),
    placed('glacier', 1078, 330, 0.2),
  ];
}

export function takeoutPosition(state) {
  state.end = 5;
  state.score = { garuda: 4, glacier: 3 };
  state.hammer = 'garuda';
  state.thrown = { garuda: 6, glacier: 6 };
  state.phase = 'sliding';
  state.shot = 'takeout';
  state.weight = 86;
  state.message = 'Take-out weight! Garuda removes the Glacier shot rock.';
  state.stones = [
    placed('glacier', 998, 356, 0.8),
    placed('glacier', 1044, 404, 2.0),
    placed('garuda', 962, 306, 1.4),
    placed('garuda', 1086, 352, 0.6),
  ];
  const hero = placed('garuda', 806, 362, 0.1);
  hero.vx = 330; hero.vy = -4; hero.spin = 0;
  state.stones.push(hero);
  state.activeStone = hero;
  state.brushTrail = [];
  for (let i = 0; i <= 14; i++) {
    state.brushTrail.push({ x: 470 + i * 24, y: 366 - i * 0.4 });
  }
}

export function scorePosition(state) {
  state.end = 4;
  state.score = { garuda: 5, glacier: 2 };
  state.hammer = 'glacier';
  state.thrown = { garuda: 8, glacier: 8 };
  state.phase = 'endSummary';
  state.shot = 'draw';
  state.weight = 56;
  state.message = 'Garuda scores 2 in end 4.';
  state.endScores = [
    { garuda: 1, glacier: 0 },
    { garuda: 0, glacier: 2 },
    { garuda: 2, glacier: 0 },
    { garuda: 2, glacier: 0 },
  ];
  state.stones = [
    placed('garuda', 996, 348, 0.9),
    placed('garuda', 1032, 386, 2.3),
    placed('glacier', 1058, 330, 1.5),
    placed('glacier', 940, 410, 0.4),
  ];
}
