// The Glacier skip: reads the house, then picks a draw, guard,
// freeze, or take-out the way a club skip would call it.
import { HOUSE } from './sheet-config.js';
import { countingStones, distanceToButton, shotRock } from './end-scoring.js';

function jitter(amount) {
  return (Math.random() * 2 - 1) * amount;
}

// Returns { shot, aimY, weight, curl } for the AI's delivery.
// Aim is offset against the curl so the stone bends onto its target.
export function chooseAiShot(state) {
  const stones = state.stones;
  const shot = shotRock(stones);
  const mine = countingStones(stones).filter((s) => s.team === 'glacier');
  const theirs = countingStones(stones).filter((s) => s.team === 'garuda');
  const stonesLeft = state.thrown.glacier;
  const lateEnd = stonesLeft >= 6;
  const curl = Math.random() < 0.5 ? -1 : 1;
  const curlOffset = -curl * 34;

  // Take out their shot rock when it sits open in the house.
  if (shot && shot.team === 'garuda' && distanceToButton(shot) < 120) {
    return {
      shot: 'takeout', label: 'TAKE-OUT',
      aimY: shot.y + curlOffset * 0.55 + jitter(7),
      weight: 84 + jitter(4), curl,
    };
  }
  // Freeze onto their counter when the house is crowded.
  if (theirs.length >= 2 && mine.length === 0 && lateEnd) {
    const target = theirs[0];
    return {
      shot: 'freeze', label: 'FREEZE',
      aimY: target.y + curlOffset + jitter(6),
      weight: 58 + jitter(2.5), curl,
    };
  }
  // Guard a lead late, or guard our own shot rock.
  if ((mine.length > 0 && shot && shot.team === 'glacier' && lateEnd) ||
      (state.score.glacier > state.score.garuda && state.end >= 5 && stonesLeft === 3)) {
    return {
      shot: 'guard', label: 'GUARD',
      aimY: HOUSE.y + jitter(46) + curlOffset,
      weight: 39 + jitter(2.5), curl,
    };
  }
  // Default: draw to the four-foot, favouring the side away from trouble.
  const side = theirs.length && theirs[0].y < HOUSE.y ? 44 : -44;
  return {
    shot: 'draw', label: 'DRAW',
    aimY: HOUSE.y + side * 0.55 + curlOffset + jitter(9),
    weight: 56 + jitter(2.6), curl,
  };
}
