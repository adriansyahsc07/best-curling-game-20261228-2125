// End scoring, shot-rock reading, and hammer rotation.
import { HOUSE, STONE_RADIUS, otherTeam } from './sheet-config.js';

export function distanceToButton(stone) {
  return Math.hypot(stone.x - HOUSE.x, stone.y - HOUSE.y);
}

export function countingStones(stones) {
  return stones
    .filter((s) => s.live && distanceToButton(s) <= HOUSE.radius + STONE_RADIUS)
    .sort((a, b) => distanceToButton(a) - distanceToButton(b));
}

export function shotRock(stones) {
  const counting = countingStones(stones);
  return counting.length ? counting[0] : null;
}

// One point for every stone of the closest team that beats the
// opponent's best. A blank end keeps the hammer where it was.
export function scoreEnd(stones, hammerTeam) {
  const counting = countingStones(stones);
  if (!counting.length) {
    return { scorer: null, points: 0, nextHammer: hammerTeam, blank: true };
  }
  const scorer = counting[0].team;
  const bestOther = counting.find((s) => s.team !== scorer);
  const limit = bestOther ? distanceToButton(bestOther) : Infinity;
  const points = counting.filter(
    (s) => s.team === scorer && distanceToButton(s) < limit,
  ).length;
  return { scorer, points, nextHammer: otherTeam(scorer), blank: false };
}

export function describeEnd(result, endNumber) {
  if (result.blank) return `End ${endNumber} blanked — hammer stays.`;
  const name = result.scorer === 'garuda' ? 'Garuda' : 'Glacier';
  return `${name} scores ${result.points} in end ${endNumber}.`;
}
